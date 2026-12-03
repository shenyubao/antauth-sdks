use super::*;
use base64::{Engine,engine::general_purpose::URL_SAFE_NO_PAD};
use serde_json::json;
use std::sync::Mutex;
use ::windows::{core::{PCWSTR,GUID,BOOL},Win32::{Foundation::HWND,Networking::WindowsWebServices::*}};
static CANCELLATION:Mutex<Option<GUID>>=Mutex::new(None);
fn wide(value:&str)->Vec<u16>{value.encode_utf16().chain(Some(0)).collect()}
unsafe fn encode(pointer:*const u8,len:u32)->String{if pointer.is_null()||len==0{return String::new();}URL_SAFE_NO_PAD.encode(unsafe{std::slice::from_raw_parts(pointer,len as usize)})}
pub fn cancel(){if let Some(mut id)=*CANCELLATION.lock().unwrap(){unsafe{let _=WebAuthNCancelCurrentOperation(&mut id);}}}
pub fn perform(options:Value,parent:ParentWindow,registration:bool)->Result<Value,String>{
 let rp=if registration{options["rp"]["id"].as_str()}else{options["rpId"].as_str()}.filter(|value|!value.is_empty()&&!value.contains('/')&&!value.contains(':')).ok_or("invalid_options")?;
 let challenge=options["challenge"].as_str().ok_or("invalid_options")?;let _=URL_SAFE_NO_PAD.decode(challenge).map_err(|_|"invalid_options")?;
 let mut client_data=json!({"type":if registration{"webauthn.create"}else{"webauthn.get"},"challenge":challenge,"origin":format!("https://{rp}"),"crossOrigin":false}).to_string().into_bytes();
 let data=WEBAUTHN_CLIENT_DATA{dwVersion:WEBAUTHN_CLIENT_DATA_CURRENT_VERSION,cbClientDataJSON:client_data.len() as u32,pbClientDataJSON:client_data.as_mut_ptr(),pwszHashAlgId:WEBAUTHN_HASH_ALGORITHM_SHA_256};
 let rp=wide(rp);let hwnd=HWND(parent.handle as *mut _);
 let mut cancellation=unsafe{WebAuthNGetCancellationId().map_err(|_|"native_passkey_failed")?};*CANCELLATION.lock().unwrap()=Some(cancellation);
 let credentials_name=if registration{"excludeCredentials"}else{"allowCredentials"};
 let mut identifiers=options[credentials_name].as_array().map(|values|values.iter().map(|value|URL_SAFE_NO_PAD.decode(value["id"].as_str().unwrap_or(""))).collect::<Result<Vec<_>,_>>()).transpose().map_err(|_|"invalid_options")?.unwrap_or_default();
 let mut credentials=identifiers.iter_mut().map(|id|WEBAUTHN_CREDENTIAL{dwVersion:WEBAUTHN_CREDENTIAL_CURRENT_VERSION,cbId:id.len() as u32,pbId:id.as_mut_ptr(),pwszCredentialType:WEBAUTHN_CREDENTIAL_TYPE_PUBLIC_KEY}).collect::<Vec<_>>();
 let list=WEBAUTHN_CREDENTIALS{cCredentials:credentials.len() as u32,pCredentials:credentials.as_mut_ptr()};
 let timeout=options["timeout"].as_u64().unwrap_or(120000).min(180000) as u32;
 let result=if registration{
  let name=wide(options["rp"]["name"].as_str().unwrap_or("AntAuth"));let information=WEBAUTHN_RP_ENTITY_INFORMATION{dwVersion:1,pwszId:PCWSTR(rp.as_ptr()),pwszName:PCWSTR(name.as_ptr()),pwszIcon:PCWSTR::null()};
  let user=options["user"].as_object().ok_or("invalid_options")?;let mut id=URL_SAFE_NO_PAD.decode(user.get("id").and_then(Value::as_str).ok_or("invalid_options")?).map_err(|_|"invalid_options")?;
  let username=wide(user.get("name").and_then(Value::as_str).ok_or("invalid_options")?);let display=wide(user.get("displayName").and_then(Value::as_str).unwrap_or("AntAuth"));
  let user=WEBAUTHN_USER_ENTITY_INFORMATION{dwVersion:1,cbId:id.len() as u32,pbId:id.as_mut_ptr(),pwszName:PCWSTR(username.as_ptr()),pwszIcon:PCWSTR::null(),pwszDisplayName:PCWSTR(display.as_ptr())};
  let mut parameters=options["pubKeyCredParams"].as_array().ok_or("invalid_options")?.iter().filter_map(|value|value["alg"].as_i64()).map(|alg|WEBAUTHN_COSE_CREDENTIAL_PARAMETER{dwVersion:1,pwszCredentialType:WEBAUTHN_CREDENTIAL_TYPE_PUBLIC_KEY,lAlg:alg as i32}).collect::<Vec<_>>();
  if parameters.is_empty(){return Err("invalid_options".into());}let parameters=WEBAUTHN_COSE_CREDENTIAL_PARAMETERS{cCredentialParameters:parameters.len() as u32,pCredentialParameters:parameters.as_mut_ptr()};
  let create=WEBAUTHN_AUTHENTICATOR_MAKE_CREDENTIAL_OPTIONS{dwVersion:WEBAUTHN_AUTHENTICATOR_MAKE_CREDENTIAL_OPTIONS_VERSION_2,dwTimeoutMilliseconds:timeout,CredentialList:list,dwUserVerificationRequirement:WEBAUTHN_USER_VERIFICATION_REQUIREMENT_REQUIRED,dwAttestationConveyancePreference:WEBAUTHN_ATTESTATION_CONVEYANCE_PREFERENCE_NONE,bRequireResidentKey:BOOL(1),pCancellationId:&mut cancellation,..Default::default()};
  unsafe{WebAuthNAuthenticatorMakeCredential(hwnd,&information,&user,&parameters,&data,Some(&create))}.map_err(|_|"native_passkey_failed".to_string()).map(|pointer|unsafe{
   let credential=&*pointer;let id=encode(credential.pbCredentialId,credential.cbCredentialId);let result=json!({"id":id,"rawId":id,"type":"public-key","clientExtensionResults":{},"response":{"clientDataJSON":URL_SAFE_NO_PAD.encode(&client_data),"attestationObject":encode(credential.pbAttestationObject,credential.cbAttestationObject)}});WebAuthNFreeCredentialAttestation(Some(pointer));result
  })
 }else{
  let get=WEBAUTHN_AUTHENTICATOR_GET_ASSERTION_OPTIONS{dwVersion:WEBAUTHN_AUTHENTICATOR_GET_ASSERTION_OPTIONS_VERSION_2,dwTimeoutMilliseconds:timeout,CredentialList:list,dwUserVerificationRequirement:WEBAUTHN_USER_VERIFICATION_REQUIREMENT_REQUIRED,pCancellationId:&mut cancellation,..Default::default()};
  unsafe{WebAuthNAuthenticatorGetAssertion(hwnd,PCWSTR(rp.as_ptr()),&data,Some(&get))}.map_err(|_|"native_passkey_failed".to_string()).map(|pointer|unsafe{
   let assertion=&*pointer;let id=encode(assertion.Credential.pbId,assertion.Credential.cbId);let result=json!({"id":id,"rawId":id,"type":"public-key","clientExtensionResults":{},"response":{"clientDataJSON":URL_SAFE_NO_PAD.encode(&client_data),"authenticatorData":encode(assertion.pbAuthenticatorData,assertion.cbAuthenticatorData),"signature":encode(assertion.pbSignature,assertion.cbSignature),"userHandle":if assertion.cbUserId>0{json!(encode(assertion.pbUserId,assertion.cbUserId))}else{Value::Null}}});WebAuthNFreeAssertion(pointer);result
  })
 };*CANCELLATION.lock().unwrap()=None;result
}
