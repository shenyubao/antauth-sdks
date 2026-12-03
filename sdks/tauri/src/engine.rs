use base64::{Engine as _,engine::general_purpose::URL_SAFE_NO_PAD};
use rand::RngCore;
use serde::{Deserialize,Serialize};
use serde_json::{Value,json};
use sha2::{Digest,Sha256};
use std::{path::PathBuf,sync::{Arc,atomic::{AtomicBool,Ordering}},time::{SystemTime,UNIX_EPOCH}};
use tokio::{net::TcpListener,io::{AsyncReadExt,AsyncWriteExt}};
use url::Url;
use crate::storage::SecureStore;

#[derive(Clone,Deserialize,Serialize)]
#[serde(rename_all="camelCase")]
pub struct Configuration {pub issuer:String,pub client_id:String,pub authorization_origin:String,pub redirect_uri:String,pub native_client_id:Option<String>,pub scope:Option<String>,#[serde(default)]pub apis:std::collections::HashMap<String,String>}
fn requested_scope(value:Option<&str>)->Result<String,String>{
 let mut scopes=Vec::new();for scope in value.unwrap_or("openid profile email offline_access").split_whitespace(){if !scope.bytes().all(|byte|byte==0x21||(0x23..=0x5b).contains(&byte)||(0x5d..=0x7e).contains(&byte)){return Err("configuration".into());}if !scopes.contains(&scope){scopes.push(scope);}}
 if !scopes.contains(&"openid"){return Err("configuration".into());}Ok(scopes.join(" "))
}
fn random()->String{let mut bytes=[0u8;48];rand::thread_rng().fill_bytes(&mut bytes);URL_SAFE_NO_PAD.encode(bytes)}
fn challenge(value:&str)->String{URL_SAFE_NO_PAD.encode(Sha256::digest(value.as_bytes()))}
fn now()->u64{SystemTime::now().duration_since(UNIX_EPOCH).unwrap_or_default().as_secs()}
fn endpoint(value:&str)->Result<Url,String>{let url=Url::parse(value).map_err(|_|"configuration")?;if url.username()!=""||url.password().is_some()||url.query().is_some()||url.fragment().is_some()||!(url.scheme()=="https"||url.scheme()=="http"&&matches!(url.host_str(),Some("127.0.0.1"|"localhost"|"::1"))){return Err("configuration".into());}Ok(url)}
async fn read_callback_http(stream:&mut tokio::net::TcpStream)->Result<(String,String),String>{
 let mut bytes=Vec::new();let mut buffer=[0u8;2048];
 let header_end=loop{let count=stream.read(&mut buffer).await.map_err(|_|"invalid_callback")?;if count==0{return Err("invalid_callback".into());}bytes.extend_from_slice(&buffer[..count]);if bytes.len()>32768{return Err("invalid_callback".into());}if let Some(index)=bytes.windows(4).position(|value|value==b"\r\n\r\n"){break index+4;}};
 let header=String::from_utf8(bytes[..header_end-4].to_vec()).map_err(|_|"invalid_callback")?;
 let lengths=header.split("\r\n").skip(1).filter_map(|line|line.split_once(':')).filter(|(name,_)|name.eq_ignore_ascii_case("content-length")).map(|(_,value)|value.trim().parse::<usize>()).collect::<Result<Vec<_>,_>>().map_err(|_|"invalid_callback")?;
 if lengths.len()>1{return Err("invalid_callback".into());}let length=lengths.first().copied().unwrap_or(0);if length>16384{return Err("invalid_callback".into());}
 while bytes.len()<header_end+length{let count=stream.read(&mut buffer).await.map_err(|_|"invalid_callback")?;if count==0{return Err("invalid_callback".into());}bytes.extend_from_slice(&buffer[..count]);if bytes.len()>32768{return Err("invalid_callback".into());}}
 let body=String::from_utf8(bytes[header_end..header_end+length].to_vec()).map_err(|_|"invalid_callback")?;Ok((header,body))
}

pub struct AuthEngine {
 pub config:Configuration,pub state:Value,pub cancel:Arc<AtomicBool>,
 http:reqwest::Client,store:SecureStore,metadata:Option<Value>,saved:Option<Value>,transaction:Option<Value>,transaction_token:String,
 verifier:String,state_value:String,nonce:String,redirect:String,listener:Option<TcpListener>,captcha:Value,captcha_action:String,pending_sms:Value,pub sms_registration_captcha:bool,
}
impl AuthEngine {
 pub fn new(mut config:Configuration,directory:PathBuf,cancel:Arc<AtomicBool>)->Result<Self,String>{
  config.scope=Some(requested_scope(config.scope.as_deref())?);
  endpoint(&config.issuer)?;let origin=endpoint(&config.authorization_origin)?;let redirect=endpoint(&config.redirect_uri)?;
  if origin.path()!="/"||redirect.scheme()!="http"||redirect.host_str()!=Some("127.0.0.1")||serde_json::to_string(&config).unwrap_or_default().contains("YOUR_")||config.issuer.contains("example.invalid")||config.client_id.is_empty(){return Err("configuration".into());}
  for value in config.apis.values(){let url=endpoint(value)?;if url.scheme()!="https"||url.path()!="/"{return Err("configuration".into());}}
  let namespace=format!("{:x}",Sha256::digest(format!("{}\0{}",config.issuer,config.client_id)));
  let store=SecureStore::new(directory,&namespace)?;
  Ok(Self{config,state:json!({"status":"signed_out","busy":false}),cancel,http:reqwest::Client::builder().redirect(reqwest::redirect::Policy::none()).timeout(std::time::Duration::from_secs(15)).build().map_err(|_|"configuration")?,store,metadata:None,saved:None,transaction:None,transaction_token:String::new(),verifier:String::new(),state_value:String::new(),nonce:String::new(),redirect:String::new(),listener:None,captcha:json!({}),captcha_action:String::new(),pending_sms:json!({}),sms_registration_captcha:false})
 }
 pub fn error(&mut self,code:&str){if self.state["step"]["type"]=="complete"{self.clear_transaction();self.state=json!({"status":"signed_out","busy":false});}self.state["error"]=json!({"code":code,"message":match code{"cancelled"=>"已取消当前认证。","revision_conflict"=>"认证状态已更新，请重新核对当前步骤。","reauthentication_required"=>"认证结果未确认，请重新登录。旧刷新凭据不会重试。","secure_storage_unavailable"=>"系统安全存储不可用，请解锁后重试。",_=>"操作未完成，请检查网络、输入和应用配置。"}});}
 async fn metadata(&mut self)->Result<Value,String>{
  if let Some(value)=&self.metadata{return Ok(value.clone());}
  let response=self.http.get(format!("{}/.well-known/openid-configuration",self.config.issuer)).send().await.map_err(|_|"network")?;
  let value:Value=response.error_for_status().map_err(|_|"discovery_mismatch")?.json().await.map_err(|_|"discovery_mismatch")?;
  if value["issuer"]!=self.config.issuer{return Err("discovery_mismatch".into());}
  for (name,suffix) in [("token_endpoint","token"),("userinfo_endpoint","userinfo"),("jwks_uri","jwks"),("revocation_endpoint","revoke")]{if value[name]!=format!("{}/{suffix}",self.config.issuer){return Err("discovery_mismatch".into());}}
  let auth=endpoint(value["authorization_endpoint"].as_str().ok_or("discovery_mismatch")?)?;
  if auth.origin()!=endpoint(&self.config.authorization_origin)?.origin()||auth.path()!=format!("{}/authorize",endpoint(&self.config.issuer)?.path()){return Err("discovery_mismatch".into());}
  self.metadata=Some(value.clone());Ok(value)
 }
 fn transaction_url(&self)->String{format!("{}/api/auth/native/v1/apps/{}/transactions",self.config.authorization_origin.trim_end_matches('/'),self.config.client_id)}
 async fn transaction_request(&self,path:&str,body:Option<Value>)->Result<Value,String>{
  let request=if let Some(value)=body{self.http.post(format!("{}{path}",self.transaction_url())).json(&value)}else{self.http.get(format!("{}{path}",self.transaction_url()))};
  let request=if self.transaction_token.is_empty(){request}else{request.bearer_auth(&self.transaction_token)};
  let response=request.send().await.map_err(|_|"network")?;
  if response.status().as_u16()==409{return Err("revision_conflict".into());}
  if response.status().as_u16()==429{return Err("rate_limited".into());}
  response.error_for_status().map_err(|_|"action_rejected")?.json().await.map_err(|_|"invalid_response".into())
 }
 fn accept(&mut self,mut value:Value){
  if let Some(token)=value["transaction_token"].as_str(){self.transaction_token=token.to_owned();}
  if let Some(object)=value.as_object_mut(){object.remove("transaction_token");object.remove("authorization_response");}
  let mut public_step=value["step"].clone();if let Some(result)=public_step["data"]["result"].as_object_mut(){result.remove("launch_url");result.remove("challenge_url");}
  let cancelled=value["step"]["type"]=="cancelled";self.state=json!({"status":if cancelled{"signed_out"}else{"authenticating"},"busy":false,"step":public_step});self.transaction=Some(value);if cancelled{self.clear_transaction();}
 }
 async fn listener(&mut self)->Result<(),String>{
  let mut redirect=endpoint(&self.config.redirect_uri)?;
  let listener=TcpListener::bind("127.0.0.1:0").await.map_err(|_|"loopback_unavailable")?;
  redirect.set_port(Some(listener.local_addr().map_err(|_|"loopback_unavailable")?.port())).map_err(|_|"configuration")?;self.redirect=redirect.to_string();self.listener=Some(listener);Ok(())
 }
 pub async fn start(&mut self,mode:&str)->Result<Value,String>{
  if self.saved.is_some(){return Err("session_present".into());}
  if self.transaction.is_some(){return Err("transaction_in_progress".into());}
  let metadata=self.metadata().await?;self.verifier=random();self.state_value=random();self.nonce=random();self.cancel.store(false,Ordering::SeqCst);self.listener().await?;
  if mode=="browser"{
   let mut url=endpoint(metadata["authorization_endpoint"].as_str().ok_or("discovery_mismatch")?)?;
   url.query_pairs_mut().extend_pairs([("client_id",self.config.client_id.as_str()),("redirect_uri",self.redirect.as_str()),("response_type","code"),("scope",self.config.scope.as_deref().unwrap()),("prompt","consent"),("state",self.state_value.as_str()),("nonce",self.nonce.as_str()),("code_challenge",challenge(&self.verifier).as_str()),("code_challenge_method","S256")]);
   self.state=json!({"status":"authenticating","busy":true});webbrowser::open(url.as_str()).map_err(|_|"browser_unavailable")?;
   let result=self.callback(false,false,None).await?;
   if result.get("error").is_some(){return Err("cancelled".into());}
   self.exchange(json!({"code":result["code"],"iss":result["iss"],"state":result["state"],"redirect_uri":self.redirect})).await?;
  }else{
   let mut body=json!({"client_id":self.config.client_id,"redirect_uri":self.redirect,"scope":self.config.scope,"prompt":"consent","state":self.state_value,"nonce":self.nonce,"code_challenge":challenge(&self.verifier),"code_challenge_method":"S256"});
   if let Some(id)=&self.config.native_client_id{body["native_client_id"]=json!(id);}
   let result=self.transaction_request("",Some(body)).await?;self.accept(result);
  }Ok(self.state.clone())
 }
 pub async fn action(&mut self,action:&str,mut input:Value)->Result<Value,String>{
  if action=="browser.start"{return Box::pin(self.handoff(input)).await;}
  let tx=self.transaction.as_ref().ok_or("transaction_unavailable")?;
  if !tx["step"]["allowed_actions"].as_array().is_some_and(|values|values.iter().any(|value|value==action)){return Err("action_unavailable".into());}
  let id=tx["transaction_id"].as_str().ok_or("invalid_response")?.to_owned();let revision=tx["revision"].clone();
  if action=="identity.choose"{input["choice_id"]=tx["step"]["data"]["context"]["account_link_pending"]["request_id"].clone();}
  if action=="email.consume"{
   let link=Url::parse(input["link"].as_str().ok_or("invalid_email_link")?).map_err(|_|"invalid_email_link")?;let purpose=input["purpose"].as_str().ok_or("invalid_email_link")?.to_owned();
   let pairs=url::form_urlencoded::parse(link.fragment().unwrap_or("").as_bytes()).collect::<Vec<_>>();let fields=pairs.iter().cloned().collect::<std::collections::HashMap<_,_>>();
   if link.origin()!=endpoint(&self.config.authorization_origin)?.origin()||link.path()!=format!("/auth/{}",self.config.client_id)||link.query().is_some()||!link.username().is_empty()||link.password().is_some()||pairs.len()!=fields.len()||fields.get("action").map(|v|v.as_ref())!=Some(purpose.as_str())||!matches!(purpose.as_str(),"verify"|"reset"){return Err("invalid_email_link".into());}
   let token=fields.get("token").filter(|value|!value.is_empty()&&value.len()<=200).ok_or("invalid_email_link")?;input["token"]=json!(token);input.as_object_mut().ok_or("invalid_input")?.remove("link");
  }
  let object=input.as_object_mut().ok_or("invalid_input")?;
  let uses_proof=matches!(action,"password.login"|"register.email"|"email.request"|"email.otp.request"|"sms.request"|"passkey.login.options")||action=="identity.choose"&&object.get("action")==Some(&json!("create"));
  if action=="sms.login"{
   if let Some(challenge)=self.pending_sms.get("challenge_id"){object.insert("challenge_id".into(),challenge.clone());}
   if !object.contains_key("verification_code"){if let Some(code)=self.pending_sms.get("verification_code"){object.insert("verification_code".into(),code.clone());}}
   self.pending_sms=json!({"challenge_id":object.get("challenge_id"),"verification_code":object.get("verification_code")});
   if self.sms_registration_captcha&&self.captcha_action=="register"{object.insert("registration_captcha_challenge_id".into(),self.captcha["captcha_challenge_id"].clone());object.insert("registration_captcha_token".into(),self.captcha["captcha_token"].clone());}
  }else if uses_proof{if let Some(proof)=self.captcha.as_object(){object.extend(proof.clone());}}
  if uses_proof||action=="sms.login"{self.captcha=json!({});self.captcha_action.clear();}
  let response=self.transaction_request(&format!("/{id}/actions"),Some(json!({"request_id":uuid::Uuid::new_v4().to_string(),"expected_revision":revision,"action":action,"input":input}))).await;
  let response=match response{Err(error) if error=="revision_conflict"=>{let latest=match self.transaction_request(&format!("/{id}"),None).await{Ok(value)=>value,Err(_)=>{self.clear_transaction();self.state=json!({"status":"signed_out","busy":false});return Err("reauthentication_required".into());}};if latest["step"]["type"]=="complete"{self.clear_transaction();self.state=json!({"status":"signed_out","busy":false});return Err("reauthentication_required".into());}self.accept(latest);return Err(error);},other=>other?};
  if action=="sms.request"&&response["step"]["data"]["result"]["challenge_id"].is_string(){self.pending_sms=json!({"challenge_id":response["step"]["data"]["result"]["challenge_id"]});}
  if action=="sms.login"{self.sms_registration_captcha=response["step"]["data"]["result"]["registration_captcha_required"].as_bool().unwrap_or(false);}
  if uses_proof||action=="sms.login"{self.captcha=json!({});self.captcha_action.clear();}let authorization=response.get("authorization_response").cloned();self.accept(response);
  if let Some(value)=authorization{self.exchange(value).await?;}Ok(self.state.clone())
 }
 async fn exchange(&mut self,response:Value)->Result<(),String>{
  if response["state"]!=self.state_value||response["iss"]!=self.config.issuer||response["redirect_uri"]!=self.redirect{return Err("invalid_response".into());}
  let metadata=self.metadata().await?;
  let result=self.http.post(metadata["token_endpoint"].as_str().ok_or("discovery_mismatch")?).form(&[("grant_type","authorization_code"),("client_id",&self.config.client_id),("redirect_uri",&self.redirect),("code_verifier",&self.verifier),("code",response["code"].as_str().ok_or("invalid_response")?)]).send().await.map_err(|_|"network")?;
  let tokens=result.error_for_status().map_err(|_|"token_exchange_failed")?.json().await.map_err(|_|"invalid_response")?;
  self.verify_and_save(tokens,Some(self.nonce.clone()),None).await?;self.clear_transaction();Ok(())
 }
 async fn verify_and_save(&mut self,tokens:Value,nonce:Option<String>,subject:Option<String>)->Result<(),String>{
  let metadata=self.metadata().await?;let token=tokens["id_token"].as_str().ok_or("invalid_identity")?;
  let header=jsonwebtoken::decode_header(token).map_err(|_|"invalid_identity")?;if header.alg!=jsonwebtoken::Algorithm::RS256{return Err("invalid_identity".into());}
  let jwks:Value=self.http.get(metadata["jwks_uri"].as_str().ok_or("discovery_mismatch")?).send().await.map_err(|_|"network")?.error_for_status().map_err(|_|"invalid_identity")?.json().await.map_err(|_|"invalid_identity")?;
  let key=jwks["keys"].as_array().ok_or("invalid_identity")?.iter().find(|key|key["kid"].as_str()==header.kid.as_deref()&&key["kty"]=="RSA"&&key["use"].as_str().is_none_or(|v|v=="sig")&&key["alg"].as_str().is_none_or(|v|v=="RS256")).ok_or("invalid_identity")?;
  let key=jsonwebtoken::DecodingKey::from_rsa_components(key["n"].as_str().ok_or("invalid_identity")?,key["e"].as_str().ok_or("invalid_identity")?).map_err(|_|"invalid_identity")?;
  let mut validation=jsonwebtoken::Validation::new(jsonwebtoken::Algorithm::RS256);validation.set_audience(&[&self.config.client_id]);validation.set_issuer(&[&self.config.issuer]);validation.set_required_spec_claims(&["iss","aud","exp","iat","sub","sid","at_hash"]);validation.leeway=30;
  let claims=jsonwebtoken::decode::<Value>(token,&key,&validation).map_err(|_|"invalid_identity")?.claims;
  let sub=claims["sub"].as_str().ok_or("invalid_identity")?;
  if sub.is_empty()||claims["sid"].as_str().filter(|value|!value.is_empty()).is_none()||claims["iat"].as_u64().is_none_or(|value|value>now()+30)||claims["aud"].as_array().is_some_and(|values|values.len()>1)&&claims["azp"]!=self.config.client_id{return Err("invalid_identity".into());}
  if nonce.as_ref().is_some_and(|expected|claims["nonce"].as_str()!=Some(expected))||subject.as_ref().is_some_and(|expected|sub!=expected)||claims["azp"].as_str().is_some_and(|value|value!=self.config.client_id){return Err("invalid_identity".into());}
  let access=tokens["access_token"].as_str().ok_or("invalid_identity")?;let hash=Sha256::digest(access.as_bytes());
  if claims["at_hash"]!=URL_SAFE_NO_PAD.encode(&hash[..16]){return Err("invalid_identity".into());}
  let user:Value=self.http.get(metadata["userinfo_endpoint"].as_str().ok_or("discovery_mismatch")?).bearer_auth(access).send().await.map_err(|_|"network")?.error_for_status().map_err(|_|"invalid_identity")?.json().await.map_err(|_|"invalid_identity")?;
  if user["sub"]!=sub{return Err("invalid_identity".into());}
  let saved=json!({"version":1,"issuer":self.config.issuer,"clientId":self.config.client_id,"tokens":tokens,"sub":sub,"user":user,"expiresAt":(now()+tokens["expires_in"].as_u64().unwrap_or(0))*1000,"phase":"ready"});
  if let Err(error)=self.store.write(&saved){let _=self.store.clear();self.saved=None;return Err(error);}self.saved=Some(saved);self.publish_session();Ok(())
 }
 fn publish_session(&mut self){let saved=self.saved.as_ref().unwrap();self.state=json!({"status":"authenticated","busy":false,"session":{"handle":format!("{:x}",Sha256::digest(format!("{}\0{}",self.config.issuer,self.config.client_id))),"sub":saved["sub"],"scope":saved["tokens"]["scope"].as_str().unwrap_or(""),"user":saved["user"],"expiresAt":saved["expiresAt"]}});}
 fn clear_transaction(&mut self){self.transaction=None;self.transaction_token.clear();self.verifier.clear();self.nonce.clear();self.state_value.clear();self.listener=None;self.captcha=json!({});self.captcha_action.clear();self.pending_sms=json!({});self.sms_registration_captcha=false;}
 pub async fn restore(&mut self)->Result<Value,String>{
  let Some(saved)=self.store.read()? else{return Ok(self.state.clone());};
  if saved["version"]!=1||saved["issuer"]!=self.config.issuer||saved["clientId"]!=self.config.client_id||saved["phase"]!="ready"{self.store.clear()?;return Err("reauthentication_required".into());}
  self.saved=Some(saved);if self.saved.as_ref().unwrap()["expiresAt"].as_u64().unwrap_or(0)<=(now()+30)*1000{self.refresh().await}else{self.publish_session();Ok(self.state.clone())}
 }
 pub async fn refresh(&mut self)->Result<Value,String>{
  let saved=self.saved.clone().ok_or("reauthentication_required")?;let Some(refresh)=saved["tokens"]["refresh_token"].as_str() else{if saved["expiresAt"].as_u64().unwrap_or(0)<=(now()+30)*1000{self.saved=None;self.store.clear()?;self.state=json!({"status":"signed_out","busy":false});}return Err("reauthentication_required".into());};
  let metadata=self.metadata().await?;let mut in_flight=saved.clone();in_flight["phase"]=json!("refreshing");self.store.write(&in_flight)?;
  let result=async{let response=self.http.post(metadata["token_endpoint"].as_str().ok_or("discovery_mismatch")?).form(&[("grant_type","refresh_token"),("client_id",&self.config.client_id),("refresh_token",refresh)]).send().await.map_err(|_|"network")?;let mut tokens:Value=response.error_for_status().map_err(|_|"refresh_rejected")?.json().await.map_err(|_|"invalid_response")?;if tokens["refresh_token"].as_str().is_none(){return Err("invalid_response".to_string());}if tokens.get("scope").is_none(){tokens["scope"]=saved["tokens"]["scope"].clone();}self.verify_and_save(tokens,None,saved["sub"].as_str().map(str::to_owned)).await}.await;
  if result.is_err(){self.saved=None;self.store.clear()?;self.state=json!({"status":"signed_out","busy":false});return Err("reauthentication_required".into());}Ok(self.state.clone())
 }
 pub async fn user_info(&mut self)->Result<Value,String>{
  if self.saved.as_ref().ok_or("reauthentication_required")?["expiresAt"].as_u64().unwrap_or(0)<=(now()+30)*1000{self.refresh().await?;}
  let metadata=self.metadata().await?;let saved=self.saved.as_ref().unwrap();let user:Value=self.http.get(metadata["userinfo_endpoint"].as_str().ok_or("discovery_mismatch")?).bearer_auth(saved["tokens"]["access_token"].as_str().ok_or("invalid_session")?).send().await.map_err(|_|"network")?.error_for_status().map_err(|_|"reauthentication_required")?.json().await.map_err(|_|"invalid_response")?;
  if user["sub"]!=saved["sub"]{return Err("invalid_identity".into());}self.saved.as_mut().unwrap()["user"]=user;self.store.write(self.saved.as_ref().unwrap())?;self.publish_session();Ok(self.state.clone())
 }
 pub async fn request(&mut self,api_name:&str,path:&str,options:Value)->Result<Value,String>{
  let origin=self.config.apis.get(api_name).ok_or("api_not_allowed")?.clone();
  if !path.starts_with('/')||path.starts_with("//")||path.contains('\\')||path.contains(['\r','\n']){return Err("api_not_allowed".into());}
  let url=endpoint(&origin)?.join(path).map_err(|_|"api_not_allowed")?;if url.origin()!=endpoint(&origin)?.origin(){return Err("api_not_allowed".into());}
  let method=options["method"].as_str().unwrap_or("GET");if !matches!(method,"GET"|"HEAD"|"POST"|"PUT"|"PATCH"|"DELETE"){return Err("invalid_input".into());}
  if self.saved.as_ref().ok_or("reauthentication_required")?["expiresAt"].as_u64().unwrap_or(0)<=(now()+30)*1000{self.refresh().await?;}
  let mut request=self.http.request(reqwest::Method::from_bytes(method.as_bytes()).map_err(|_|"invalid_input")?,url);
  if let Some(headers)=options["headers"].as_object(){for (key,value) in headers{if matches!(key.to_ascii_lowercase().as_str(),"authorization"|"cookie"|"host"|"origin"|"proxy-authorization"|"connection"|"content-length"){return Err("api_not_allowed".into());}request=request.header(key,value.as_str().ok_or("invalid_input")?);}}
  if let Some(body)=options.get("body"){if body.to_string().len()>100000{return Err("invalid_input".into());}request=request.json(body);}
  let saved=self.saved.as_ref().ok_or("reauthentication_required")?;request=request.bearer_auth(saved["tokens"]["access_token"].as_str().ok_or("invalid_session")?);
  let response=request.send().await.map_err(|_|"network")?;if response.status().is_redirection(){return Err("api_not_allowed".into());}let status=response.status().as_u16();if response.content_length().is_some_and(|len|len>1000000){return Err("invalid_response".into());}let text=response.text().await.map_err(|_|"invalid_response")?;if text.len()>1000000{return Err("invalid_response".into());}let data=if text.is_empty(){Value::Null}else{serde_json::from_str(&text).unwrap_or(json!(text))};Ok(json!({"status":status,"data":data}))
 }
 pub fn open_agreement(&self,id:&str)->Result<Value,String>{
  let terms=self.transaction.as_ref().and_then(|tx|tx["step"]["data"]["context"]["branding"]["terms"].as_array()).ok_or("action_unavailable")?;
  let term=terms.iter().find(|term|term["id"]==id).ok_or("action_unavailable")?;let value=term["translations"]["zh-CN"]["url"].as_str().filter(|value|!value.is_empty()).or(term["url"].as_str()).ok_or("invalid_link")?;
  let url=Url::parse(value).map_err(|_|"invalid_link")?;if url.scheme()!="https"||!url.username().is_empty()||url.password().is_some(){return Err("invalid_link".into());}webbrowser::open(url.as_str()).map_err(|_|"browser_unavailable")?;Ok(Value::Null)
 }
 pub async fn revoke(&mut self)->Result<Value,String>{
  let mut confirmed=false;if let Some(saved)=self.saved.clone(){if let Ok(metadata)=self.metadata().await{let token=saved["tokens"]["refresh_token"].as_str().or(saved["tokens"]["access_token"].as_str()).unwrap_or("");if let Ok(response)=self.http.post(metadata["revocation_endpoint"].as_str().unwrap_or("")).form(&[("client_id",self.config.client_id.as_str()),("token",token)]).send().await{confirmed=response.status().is_success();}}}
  self.saved=None;self.clear_transaction();self.store.clear()?;self.state=json!({"status":"signed_out","busy":false});Ok(json!({"serverRevoked":confirmed}))
 }
 pub async fn cancel(&mut self)->Result<Value,String>{if self.transaction.as_ref().and_then(|v|v["step"]["allowed_actions"].as_array()).is_some_and(|v|v.iter().any(|value|value=="cancel")){let _=self.action("cancel",json!({})).await;}self.clear_transaction();self.state=json!({"status":"signed_out","busy":false});Ok(self.state.clone())}
 pub async fn sign_out(&mut self)->Result<Value,String>{
  let metadata=self.metadata().await?;let mut url=endpoint(metadata["end_session_endpoint"].as_str().ok_or("discovery_mismatch")?)?;
  if url.origin()!=endpoint(&self.config.authorization_origin)?.origin(){return Err("discovery_mismatch".into());}
  url.query_pairs_mut().append_pair("client_id",&self.config.client_id);webbrowser::open(url.as_str()).map_err(|_|"browser_unavailable")?;
  self.state["error"]=json!({"code":"browser_logout_unconfirmed","message":"已打开系统浏览器退出确认页；此应用尚未确认退出结果。可另行撤销此设备登录。"});Ok(self.state.clone())
 }
 async fn handoff(&mut self,mut input:Value)->Result<Value,String>{
  let tx=self.transaction.as_ref().ok_or("transaction_unavailable")?;if !tx["step"]["allowed_actions"].as_array().is_some_and(|values|values.iter().any(|value|value=="browser.start")){return Err("action_unavailable".into());}
  let verifier=random();input["code_challenge"]=json!(challenge(&verifier));
  let id=tx["transaction_id"].as_str().ok_or("invalid_response")?;let result=self.transaction_request(&format!("/{id}/actions"),Some(json!({"request_id":uuid::Uuid::new_v4().to_string(),"expected_revision":tx["revision"],"action":"browser.start","input":input}))).await?;self.accept(result);
  let result=self.transaction.as_ref().unwrap()["step"]["data"]["result"].clone();let launch=Url::parse(result["launch_url"].as_str().ok_or("invalid_handoff")?).map_err(|_|"invalid_handoff")?;
  if launch.origin()!=endpoint(&self.config.authorization_origin)?.origin(){return Err("invalid_handoff".into());}webbrowser::open(launch.as_str()).map_err(|_|"browser_unavailable")?;
  let callback=self.callback(true,false,result["handoff_id"].as_str()).await?;
  self.action("browser.complete",json!({"handoff_id":result["handoff_id"],"receipt":callback["receipt"],"verifier":verifier})).await
 }
 pub async fn passkey_options(&mut self)->Result<Value,String>{self.action("passkey.login.options",json!({})).await?;Ok(self.transaction.as_ref().ok_or("transaction_unavailable")?["step"]["data"]["result"].clone())}
 pub async fn passkey_result(&mut self,challenge_id:Value,credential:Value)->Result<Value,String>{self.action("passkey.login.verify",json!({"challenge_id":challenge_id,"credential":credential})).await}
 pub async fn browser_passkey(&mut self)->Result<Value,String>{self.handoff(json!({"purpose":"passkey"})).await}
 pub async fn captcha_url(&mut self,action:&str)->Result<String,String>{if !matches!(action,"login"|"register"|"email"){return Err("invalid_input".into());}self.action("captcha.challenge",json!({"action":action})).await?;let value=self.transaction.as_ref().unwrap()["step"]["data"]["result"]["challenge_url"].as_str().ok_or("invalid_challenge")?;let url=Url::parse(value).map_err(|_|"invalid_challenge")?;if url.origin()!=endpoint(&self.config.authorization_origin)?.origin()||url.path()!="/native/captcha"||url.query().is_some()||url.fragment().is_none()||!url.username().is_empty()||url.password().is_some(){return Err("invalid_challenge".into());}Ok(value.to_owned())}
 pub fn captcha_result(&mut self,proof:Value,action:&str)->Result<Value,String>{let id=proof["challenge_id"].as_str().ok_or("invalid_challenge")?;let token=proof["token"].as_str().filter(|v|v.len()<=8192&&!v.is_empty()).ok_or("invalid_challenge")?;self.captcha=json!({"captcha_challenge_id":id,"captcha_token":token});self.captcha_action=action.to_owned();Ok(self.state.clone())}
 pub fn captcha_needed(&self,action:&str,input:&Value)->Option<String>{
  let purpose=if action=="register.email"||action=="identity.choose"&&input["action"]=="create"||action=="sms.request"&&input["purpose"]=="register"{"register"}else if action=="email.request"{"email"}else{"login"};
  let needs=matches!(action,"password.login"|"register.email"|"email.request"|"email.otp.request"|"sms.request"|"passkey.login.options")||action=="identity.choose"&&input["action"]=="create";
  if needs&&self.captcha_action!=purpose&&self.transaction.as_ref().and_then(|tx|tx["step"]["data"]["context"]["captcha"]["actions"].as_array()).is_some_and(|values|values.iter().any(|value|value==purpose)){Some(purpose.into())}else{None}
 }
 async fn callback(&mut self,fragment:bool,logout:bool,expected_handoff:Option<&str>)->Result<Value,String>{
  let listener=self.listener.take().ok_or("loopback_unavailable")?;let redirect=Url::parse(&self.redirect).map_err(|_|"configuration")?;let deadline=tokio::time::Instant::now()+std::time::Duration::from_secs(180);
  loop{
   if self.cancel.load(Ordering::SeqCst){return Err("cancelled".into());}
   let (mut stream,_)=tokio::select!{value=listener.accept()=>value.map_err(|_|"loopback_unavailable")?,_ = tokio::time::sleep_until(deadline)=>return Err("browser_timeout".into()),_=tokio::time::sleep(std::time::Duration::from_millis(100))=>continue};
   let (head,initial_body)=match tokio::time::timeout(std::time::Duration::from_secs(3),read_callback_http(&mut stream)).await{Ok(Ok(value))=>value,_=>continue};let mut lines=head.split("\r\n");let mut line=lines.next().unwrap_or("").split_whitespace();let method=line.next().unwrap_or("");let path=line.next().unwrap_or("");
   let headers=lines.filter_map(|line|line.split_once(':')).map(|(k,v)|(k.to_ascii_lowercase(),v.trim().to_owned())).collect::<std::collections::HashMap<_,_>>();
   let actual=Url::parse(&format!("http://{}{}",redirect.authority(),path)).map_err(|_|"invalid_callback")?;
   let mut status="400 Bad Request";let mut body="回调未通过校验".to_owned();let mut result=None;
   if headers.get("host").map(String::as_str)==Some(redirect.authority())&&actual.path()==redirect.path(){
    if fragment&&method=="GET"{status="200 OK";body="<!doctype html><meta charset=utf-8><p id=s>正在返回应用…</p><script>const fragment=location.hash.slice(1);history.replaceState(null,'',location.pathname);fetch(location.pathname,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:fragment}).then(r=>document.getElementById('s').textContent=r.ok?'已返回应用，可以关闭此页。':'回调未通过校验')</script>".into();}
    else if method=="GET"||fragment&&method=="POST"&&headers.get("origin").map(String::as_str)==Some(redirect.origin().ascii_serialization().as_str())&&headers.get("content-type").map(String::as_str)==Some("application/x-www-form-urlencoded"){
     let raw=if method=="POST"{initial_body.as_str()}else{actual.query().unwrap_or("")};let pairs=url::form_urlencoded::parse(raw.as_bytes()).collect::<Vec<_>>();let mut fields=serde_json::Map::new();let mut duplicate=false;for(key,value)in pairs{if fields.insert(key.into_owned(),json!(value)).is_some(){duplicate=true;}}
     if !duplicate&&fields.get("state")==Some(&json!(self.state_value))&&(logout||fragment&&fields.get("receipt").is_some()&&fields.get("handoff_id").and_then(Value::as_str)==expected_handoff||!fragment&&fields.get("iss")==Some(&json!(self.config.issuer))&&(fields.get("code").is_some()^fields.get("error").is_some())){status="200 OK";body="<!doctype html><meta charset=utf-8><p>已返回应用，可以关闭此页。</p><script>history.replaceState(null,'',location.pathname)</script>".into();result=Some(Value::Object(fields));}
    }
   }
   let response=format!("HTTP/1.1 {status}\r\nContent-Type: text/html; charset=utf-8\r\nContent-Length: {}\r\nCache-Control: no-store\r\nReferrer-Policy: no-referrer\r\nContent-Security-Policy: default-src 'none'; script-src 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'\r\nConnection: close\r\n\r\n{body}",body.len());let _=stream.write_all(response.as_bytes()).await;
   if let Some(value)=result{if fragment{self.listener=Some(listener);}return Ok(value);}
  }
 }
}

#[cfg(test)]
mod tests{
 use super::*;
 #[test]
 fn normalizes_custom_short_lived_scopes_and_requires_openid(){
  assert_eq!(requested_scope(Some("  openid phone orders:read phone  ")).unwrap(),"openid phone orders:read");
  assert_eq!(requested_scope(None).unwrap(),"openid profile email offline_access");
  assert!(requested_scope(Some("profile phone")).is_err());assert!(requested_scope(Some("openid invalid\\scope")).is_err());
 }
 #[tokio::test]
 async fn reads_fragment_receipt_when_headers_and_body_arrive_separately(){
  let listener=TcpListener::bind("127.0.0.1:0").await.unwrap();let address=listener.local_addr().unwrap();
  let sender=tokio::spawn(async move{let mut stream=tokio::net::TcpStream::connect(address).await.unwrap();stream.write_all(b"POST /callback HTTP/1.1\r\nHost: 127.0.0.1\r\nContent-Length: 13\r\n\r\n").await.unwrap();tokio::time::sleep(std::time::Duration::from_millis(20)).await;stream.write_all(b"receipt=proof").await.unwrap();});
  let(mut stream,_)=listener.accept().await.unwrap();let(_,body)=read_callback_http(&mut stream).await.unwrap();assert_eq!(body,"receipt=proof");sender.await.unwrap();
 }
 #[tokio::test]
 async fn rejects_oversized_and_ambiguous_callback_lengths(){
  for header in ["Content-Length: 20000","Content-Length: 1\r\nContent-Length: 1"]{
   let listener=TcpListener::bind("127.0.0.1:0").await.unwrap();let address=listener.local_addr().unwrap();let header=header.to_owned();
   let sender=tokio::spawn(async move{let mut stream=tokio::net::TcpStream::connect(address).await.unwrap();stream.write_all(format!("POST / HTTP/1.1\r\n{header}\r\n\r\na").as_bytes()).await.unwrap();});
   let(mut stream,_)=listener.accept().await.unwrap();assert!(read_callback_http(&mut stream).await.is_err());sender.await.unwrap();
  }
 }
 #[test]
 fn endpoint_configuration_rejects_credentials_and_untrusted_transports(){
  for value in ["https://user:secret@example.test","http://example.test","https://example.test/#fragment","https://example.test/?query"]{assert!(endpoint(value).is_err());}
  assert!(endpoint("https://auth.example.test/oidc/app").is_ok());
 }
}
