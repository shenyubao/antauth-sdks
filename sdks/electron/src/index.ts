import { createHash, randomUUID } from "node:crypto";
import { join } from "node:path";
import * as oauth from "oauth4webapi";
import { EncryptedSessionStore, type SecureEncryption } from "./storage.js";
import { Loopback } from "./loopback.js";
import type { AuthState, AuthClient, Json, PublicConfiguration, NativeTransaction, RevokeResult,ApiRequest,ApiResponse } from "../../contracts/src/index.js";
export type * from "../../contracts/src/index.js";
export { EncryptedSessionStore } from "./storage.js";
export { Loopback } from "./loopback.js";

type Tokens=oauth.TokenEndpointResponse;
type Saved={version:1;issuer:string;clientId:string;tokens:Tokens;sub:string;user:Record<string,Json>;expiresAt:number;phase:"ready"|"refreshing"};
type Transaction=NativeTransaction&{transaction_token?:string;authorization_response?:{code:string;state:string;iss:string;redirect_uri:string}};
export interface DesktopHost {
  /** Must reflect an acquired OS single-instance lock, not an in-memory flag. */
  singleInstanceLock:boolean;
  openExternal(url:string):Promise<void>;
  encryption:SecureEncryption;
  dataDirectory:string;
  passkey?:(options:Record<string,unknown>,registration:boolean)=>Promise<Record<string,Json>>;
  cancelPasskey?:()=>void;
  captcha?:(url:string)=>Promise<{challenge_id:string;token:string}>;
}
class SafeError extends Error {constructor(public code:string, message:string,public retryAfter?:number){super(message);}}
const endpoint=(value:string)=>{
  const url=new URL(value);
  if((url.protocol!=="https:"&&!(url.protocol==="http:"&&["127.0.0.1","localhost","[::1]"].includes(url.hostname)))||url.username||url.password||url.search||url.hash)throw new SafeError("configuration","请输入完整的 HTTPS 认证配置。");
  return url;
};
const instances=new Set<string>();
/** Main-process only. Never expose this instance or raw OAuth responses through contextBridge. */
export class AntAuthClient implements AuthClient {
  private state:AuthState={status:"signed_out",busy:false};
  private listeners=new Set<(value:AuthState)=>void>();private queue:Promise<unknown>=Promise.resolve();
  private server?:oauth.AuthorizationServer;private saved?:Saved;private transaction?:Transaction;
  private transactionToken="";private verifier="";private expectedState="";private nonce="";private redirect="";
  private loopback?:Loopback;private captchaProof:Record<string,Json>={};
  private captchaAction="";private pendingSms:Record<string,Json>={};private smsRegistrationCaptcha=false;
  private readonly store:EncryptedSessionStore;private readonly namespace:string;private disposed=false;
  private disposal=new AbortController();private readonly scope:string;
  constructor(private config:PublicConfiguration,private host:DesktopHost){
    endpoint(config.issuer);endpoint(config.authorizationOrigin);
    this.scope=[...new Set((config.scope??"openid profile email offline_access").trim().split(/\s+/))].join(" ");
    if(!this.scope.split(" ").includes("openid")||!this.scope.split(" ").every(value=>/^[\x21\x23-\x5B\x5D-\x7E]+$/.test(value)))throw new SafeError("configuration","scope 必须包含 openid，且仅使用有效的范围名称。");
    if(!config.clientId||/YOUR_|UNCONFIGURED|example\.invalid/i.test(JSON.stringify(config)))throw new SafeError("configuration","请先填写实际的公开应用配置。");
    const origin=endpoint(config.authorizationOrigin);if(origin.pathname!=="/")throw new SafeError("configuration","authorizationOrigin 只填写协议和主机。");
    const callback=endpoint(config.redirectUri);if(callback.protocol!=="http:"||callback.hostname!=="127.0.0.1")throw new SafeError("configuration","桌面示例需要 127.0.0.1 回环回调。");
    if(!host.singleInstanceLock)throw new SafeError("session_in_use","宿主必须先取得系统单实例锁。");
    for(const api of Object.values(config.apis||{})){const value=endpoint(api);if(value.protocol!=="https:"||value.pathname!=="/")throw new SafeError("configuration","业务 API 必须配置固定的 HTTPS 来源。");}
    this.namespace=createHash("sha256").update(config.issuer+"\0"+config.clientId).digest("hex");
    if(instances.has(this.namespace))throw new SafeError("session_in_use","同一应用的认证客户端已存在。");instances.add(this.namespace);
    this.store=new EncryptedSessionStore(join(host.dataDirectory,"antauth"),host.encryption,this.namespace);
  }
  async getState(){return structuredClone(this.state);}
  subscribe(listener:(state:AuthState)=>void){this.listeners.add(listener);listener(structuredClone(this.state));return()=>this.listeners.delete(listener);}
  private publish(value:Partial<AuthState>){this.state={...this.state,...value};for(const listener of this.listeners){try{listener(structuredClone(this.state));}catch{/* UI listeners cannot roll back a committed authentication result. */}}return structuredClone(this.state);}
  private run<T>(operation:()=>Promise<T>):Promise<T>{
    const result=this.queue.then(async()=>{
      if(this.disposed)throw new SafeError("disposed","认证客户端已关闭。");
      this.publish({busy:true,error:undefined});
      try{return await operation();}catch(error){
        if(this.transaction?.step.type==="complete"){this.clearTransaction();this.publish({status:"signed_out",step:undefined,session:undefined});}
        if(!this.transaction&&this.state.status!=="authenticated"){this.clearTransaction();this.publish({status:"signed_out",step:undefined,session:undefined});}
        const safe=error instanceof SafeError?error:new SafeError("authentication_failed","认证未完成，请检查网络和应用配置后重试。");
        this.publish({error:{code:safe.code,message:safe.message,...safe.retryAfter?{retryAfter:safe.retryAfter}:{} }});throw safe;
      }finally{this.publish({busy:false});}
    });this.queue=result.catch(()=>{});return result;
  }
  private signal(){return AbortSignal.any([AbortSignal.timeout(15000),this.disposal.signal]);}
  private network(){return {[oauth.allowInsecureRequests]:new URL(this.config.issuer).protocol==="http:",signal:this.signal()};}
  private async metadata(){
    if(this.server)return this.server;
    const issuer=endpoint(this.config.issuer);
    const response=await oauth.discoveryRequest(issuer,this.network());const server=await oauth.processDiscoveryResponse(issuer,response);
    for(const [name,suffix] of [["token_endpoint","token"],["userinfo_endpoint","userinfo"],["jwks_uri","jwks"],["revocation_endpoint","revoke"]] as const)
      if(server[name]!==issuer.href+"/"+suffix)throw new SafeError("discovery_mismatch","发现文档与 Issuer 不匹配。");
    const authorization=endpoint(String(server.authorization_endpoint));
    if(authorization.origin!==new URL(this.config.authorizationOrigin).origin||authorization.pathname!==issuer.pathname+"/authorize")throw new SafeError("discovery_mismatch","授权端点与已配置的认证来源不匹配。");
    this.server=server;return server;
  }
  private client():oauth.Client{return {client_id:this.config.clientId,id_token_signed_response_alg:"RS256"};}
  private transactionURL(){return this.config.authorizationOrigin.replace(/\/$/,"")+"/api/auth/native/v1/apps/"+encodeURIComponent(this.config.clientId)+"/transactions";}
  private async api(path:string,body?:unknown):Promise<Transaction>{
    const response=await fetch(this.transactionURL()+path,{method:body===undefined?"GET":"POST",headers:{"Content-Type":"application/json",...(this.transactionToken?{Authorization:"Bearer "+this.transactionToken}:{})},body:body===undefined?undefined:JSON.stringify(body),redirect:"error",signal:this.signal()});
    if(!response.ok){
      if(response.status===409&&this.transaction&&body!==undefined){
        let latest:Transaction;
        try{latest=await this.api("/"+this.transaction.transaction_id);}
        catch{this.clearTransaction();this.publish({status:"signed_out",step:undefined,session:undefined});throw new SafeError("transaction_invalidated","应用认证配置已更新，请重新开始登录。");}
        if(latest.step.type==="complete"){this.clearTransaction();this.publish({status:"signed_out",step:undefined,session:undefined});throw new SafeError("reauthentication_required","授权响应未能确认，请重新开始登录。");}
        this.accept(latest);
        throw new SafeError("revision_conflict","认证状态已更新，请核对当前步骤后重新操作。");
      }
      const retry=Number(response.headers.get("retry-after"));
      throw new SafeError(response.status===429?"rate_limited":"action_rejected",response.status===429?"操作过于频繁，请稍后重试。":"此操作未完成，请核对当前步骤与输入。",Number.isFinite(retry)&&retry>0?retry:undefined);
    }
    return response.json() as Promise<Transaction>;
  }
  private accept(value:Transaction){
    this.transaction={transaction_id:value.transaction_id,expires_at:value.expires_at,revision:value.revision,step:value.step};
    if(value.transaction_token)this.transactionToken=value.transaction_token;
    // Only the public step crosses IPC. Private fields stay in the engine.
    const publicStep=structuredClone(value.step);const publicResult=publicStep.data.result;
    if(publicResult&&typeof publicResult==="object"&&!Array.isArray(publicResult)){delete publicResult.launch_url;delete publicResult.challenge_url;}
    if(value.step.type==="cancelled")this.clearTransaction();
    return this.publish({status:value.step.type==="cancelled"?"signed_out":"authenticating",step:publicStep,session:undefined});
  }
  private async exchange(value:NonNullable<Transaction["authorization_response"]>){
    const server=await this.metadata();
    if(value.state!==this.expectedState||value.iss!==server.issuer||value.redirect_uri!==this.redirect)throw new SafeError("invalid_response","授权响应未通过校验。");
    const callback=new URL(this.redirect);callback.search=new URLSearchParams({code:value.code,state:value.state,iss:value.iss}).toString();
    const parameters=oauth.validateAuthResponse(server,this.client(),callback,this.expectedState);
    const response=await oauth.authorizationCodeGrantRequest(server,this.client(),oauth.None(),parameters,this.redirect,this.verifier,this.network());
    const tokens=await oauth.processAuthorizationCodeResponse(server,this.client(),response,{expectedNonce:this.nonce,requireIdToken:true});
    await oauth.validateApplicationLevelSignature(server,response,this.network());
    await this.saveVerified(tokens);this.clearTransaction();return this.state;
  }
  private async saveVerified(tokens:Tokens,previousSub?:string,previousScope?:string){
    const server=await this.metadata();const claims=oauth.getValidatedIdTokenClaims(tokens);
    if(!claims||typeof claims.sub!=="string"||previousSub&&claims.sub!==previousSub)throw new SafeError("invalid_identity","登录身份未通过验证。");
    const hash=createHash("sha256").update(tokens.access_token).digest().subarray(0,16).toString("base64url");
    if(claims.at_hash!==hash)throw new SafeError("invalid_identity","令牌关联校验失败。");
    const response=await oauth.userInfoRequest(server,this.client(),tokens.access_token,this.network());
    const user=await oauth.processUserInfoResponse(server,this.client(),claims.sub,response);
    const saved:Saved={version:1,issuer:this.config.issuer,clientId:this.config.clientId,tokens:tokens.scope===undefined&&previousScope!==undefined?{...tokens,scope:previousScope}:tokens,sub:claims.sub,user:user as Record<string,Json>,expiresAt:Date.now()+Number(tokens.expires_in||0)*1000,phase:"ready"};
    if(this.disposed)throw new SafeError("disposed","认证客户端已关闭。");
    try{await this.store.write(saved);}catch{await this.store.clear();this.saved=undefined;throw new SafeError("storage_failed","安全保存失败，请重新登录。");}
    this.saved=saved;this.publishSession();
  }
  private publishSession(){const saved=this.saved!;return this.publish({status:"authenticated",step:undefined,session:{handle:this.namespace,sub:saved.sub,scope:typeof saved.tokens.scope==="string"?saved.tokens.scope:"",user:saved.user,expiresAt:saved.expiresAt}});}
  private clearTransaction(){this.transaction=undefined;this.transactionToken="";this.verifier="";this.nonce="";this.expectedState="";this.captchaProof={};this.captchaAction="";this.pendingSms={};this.smsRegistrationCaptcha=false;this.loopback?.close();this.loopback=undefined;}
  async start(mode:"native"|"browser"="native"){return this.run(async()=>{
    if(this.saved)throw new SafeError("session_present","请先撤销当前设备登录，再登录其他账户。");
    if(this.transaction)throw new SafeError("transaction_in_progress","请先完成或取消当前认证。");
    await this.metadata();this.verifier=oauth.generateRandomCodeVerifier();this.expectedState=oauth.generateRandomState();this.nonce=oauth.generateRandomNonce();
    this.redirect=this.config.redirectUri;
    const challenge=await oauth.calculatePKCECodeChallenge(this.verifier);
    if(mode==="browser"){
      this.loopback=await new Loopback().listen(this.config.redirectUri,this.expectedState,this.server!.issuer!,"oidc");this.redirect=this.loopback.uri;
      const url=new URL(this.server!.authorization_endpoint!);url.search=new URLSearchParams({client_id:this.config.clientId,redirect_uri:this.redirect,response_type:"code",scope:this.scope,prompt:"consent",state:this.expectedState,nonce:this.nonce,code_challenge:challenge,code_challenge_method:"S256"}).toString();
      this.publish({status:"authenticating",session:undefined,step:undefined});const waiting=this.loopback.wait();
      try{await this.host.openExternal(url.href);const result=await waiting;if(result.error)throw new SafeError("cancelled","授权已取消。");await this.exchange({code:result.code!,state:result.state,iss:result.iss!,redirect_uri:this.redirect});}finally{this.loopback?.close();}
    }else{
      this.loopback=await new Loopback().listen(this.config.redirectUri,this.expectedState,this.server!.issuer!,"handoff");
      this.redirect=this.loopback.uri;
      const result=await this.api("",{client_id:this.config.clientId,redirect_uri:this.redirect,scope:this.scope,state:this.expectedState,nonce:this.nonce,code_challenge:challenge,code_challenge_method:"S256",prompt:"consent",...(this.config.nativeClientId?{native_client_id:this.config.nativeClientId}:{})});this.accept(result);
    }return structuredClone(this.state);
  });}
  private async action(action:string,input:Record<string,Json>={}){
    const tx=this.transaction;if(!tx||!tx.step.allowed_actions.includes(action))throw new SafeError("action_unavailable","当前步骤不允许此操作。");
    if(action==="identity.choose"){
      const context=tx.step.data.context as Record<string,Json>;const pending=context?.account_link_pending as Record<string,Json>;
      if(!pending||typeof pending.request_id!=="string")throw new SafeError("action_unavailable","当前没有待确认的账户关联。");input={...input,choice_id:pending.request_id};
    }
    if(action==="email.consume"){
      if(typeof input.link!=="string"||typeof input.purpose!=="string")throw new SafeError("invalid_email_link","请粘贴邮件中的完整验证或找回链接。");
      let link:URL;try{link=new URL(input.link);}catch{throw new SafeError("invalid_email_link","邮件链接格式无效。");}
      const fragment=new URLSearchParams(link.hash.slice(1));
      if(link.origin!==new URL(this.config.authorizationOrigin).origin||link.pathname!=="/auth/"+this.config.clientId||link.search||link.username||link.password||new Set(fragment.keys()).size!==[...fragment.keys()].length||fragment.get("action")!==input.purpose||!fragment.get("token")||fragment.get("token")!.length>200||!["verify","reset"].includes(input.purpose))throw new SafeError("invalid_email_link","邮件链接的来源、应用或用途不匹配。");
      const {link:_,...rest}=input;input={...rest,token:fragment.get("token")!};
    }
    if(action==="sms.login")input={...this.pendingSms,...input,...typeof this.pendingSms.challenge_id==="string"?{challenge_id:this.pendingSms.challenge_id}:{}};
    const proofActions=["password.login","register.email","email.request","email.otp.request","sms.request","passkey.login.options"];
    let proof:Record<string,Json>={};
    if(action==="sms.login"&&this.smsRegistrationCaptcha&&this.captchaAction==="register")proof={registration_captcha_challenge_id:this.captchaProof.captcha_challenge_id,registration_captcha_token:this.captchaProof.captcha_token};
    else if(proofActions.includes(action)||action==="identity.choose"&&input.action==="create")proof=this.captchaProof;
    if(action==="sms.login")this.pendingSms={challenge_id:input.challenge_id,verification_code:input.verification_code};
    if(Object.keys(proof).length){this.captchaProof={};this.captchaAction="";}
    const result=await this.api("/"+tx.transaction_id+"/actions",{request_id:randomUUID(),expected_revision:tx.revision,action,input:{...proof,...input}});
    if(action==="sms.request"){
      const receipt=result.step.data.result as Record<string,Json>;if(typeof receipt?.challenge_id==="string")this.pendingSms={challenge_id:receipt.challenge_id};
    }
    if(action==="sms.login")this.smsRegistrationCaptcha=!!(result.step.data.result as Record<string,Json>)?.registration_captcha_required;
    if(Object.keys(proof).length){this.captchaProof={};this.captchaAction="";}
    this.accept(result);if(result.authorization_response)await this.exchange(result.authorization_response);return structuredClone(this.state);
  }
  async act(action:string,input:Record<string,Json>={}){return this.run(async()=>{
    if(action==="browser.start")return this.handoff(input);
    const context=this.transaction?.step.data.context as Record<string,Json>|undefined;
    const captcha=context?.captcha as Record<string,Json>|undefined;
    const purpose=action==="register.email"||action==="identity.choose"&&input.action==="create"?"register":action==="email.request"?"email":action==="sms.request"&&typeof input.purpose==="string"?input.purpose==="register"?"register":"login":"login";
    if(this.host.captcha&&(["password.login","register.email","email.request","email.otp.request","sms.request","passkey.login.options"].includes(action)||action==="identity.choose"&&input.action==="create")&&Array.isArray(captcha?.actions)&&captcha.actions.includes(purpose)&&this.captchaAction!==purpose)await this.captcha(purpose as "login"|"register"|"email");
    const state=await this.action(action,input);
    if(action==="sms.login"&&this.smsRegistrationCaptcha&&this.host.captcha){await this.captcha("register");return this.action("sms.login",{});}
    return state;
  });}
  private async handoff(input:Record<string,Json>){
    const handoffVerifier=oauth.generateRandomCodeVerifier();
    if(!this.loopback)throw new SafeError("transaction_unavailable","请重新开始认证。");
    await this.action("browser.start",{...input,code_challenge:await oauth.calculatePKCECodeChallenge(handoffVerifier)});
    const result=this.transaction!.step.data.result as Record<string,Json>;
    if(!result||typeof result.launch_url!=="string"||typeof result.handoff_id!=="string"||new URL(result.launch_url).origin!==new URL(this.config.authorizationOrigin).origin)
      throw new SafeError("invalid_handoff","系统浏览器接续来源无效。");
    const waiting=this.loopback.wait(180000,result.handoff_id);
    try{
      await this.host.openExternal(result.launch_url);
      const receipt=await waiting;
      if(receipt.handoff_id!==result.handoff_id)throw new SafeError("invalid_handoff","浏览器接续未通过校验。");
      return this.action("browser.complete",{handoff_id:result.handoff_id,receipt:receipt.receipt!,verifier:handoffVerifier});
    }finally{/* Keep the same callback listener for further handoffs in this transaction. */}
  }
  async performPasskey(){return this.run(async()=>{
    if(!this.host.passkey){return this.handoff({purpose:"passkey"});}
    const context=this.transaction?.step.data.context as Record<string,Json>|undefined;const captcha=context?.captcha as Record<string,Json>|undefined;
    if(this.host.captcha&&Array.isArray(captcha?.actions)&&captcha.actions.includes("login")&&this.captchaAction!=="login")await this.captcha("login");
    await this.action("passkey.login.options");
    const result=this.transaction!.step.data.result as Record<string,Json>;
    if(!result||typeof result.challenge_id!=="string"||!result.options||typeof result.options!=="object")throw new SafeError("invalid_options","Passkey 挑战无效。");
    const credential=await this.host.passkey(result.options as Record<string,unknown>,false);
    return this.action("passkey.login.verify",{challenge_id:result.challenge_id,credential});
  });}
  private async captcha(action:"login"|"register"|"email"){
    if(!this.host.captcha)throw new SafeError("captcha_unavailable","宿主未配置隔离的安全验证窗口。");
    await this.action("captcha.challenge",{action});
    const result=this.transaction!.step.data.result as Record<string,Json>;const value=result?.challenge_url;
    if(typeof value!=="string")throw new SafeError("invalid_challenge","安全验证来源无效。");
    const challengeURL=new URL(value);if(challengeURL.origin!==new URL(this.config.authorizationOrigin).origin||challengeURL.pathname!=="/native/captcha"||challengeURL.search||!challengeURL.hash||challengeURL.username||challengeURL.password)throw new SafeError("invalid_challenge","安全验证来源无效。");
    const proof=await this.host.captcha(value);
    if(!proof.challenge_id||!proof.token||proof.token.length>8192)throw new SafeError("invalid_challenge","安全验证未完成。");
    this.captchaProof={captcha_challenge_id:proof.challenge_id,captcha_token:proof.token};this.captchaAction=action;return structuredClone(this.state);
  }
  async performCaptcha(action:"login"|"register"|"email"="login"){return this.run(()=>this.captcha(action));}
  async cancel(){this.loopback?.close();this.host.cancelPasskey?.();return this.run(async()=>{try{if(this.transaction?.step.allowed_actions.includes("cancel"))await this.action("cancel");}finally{this.clearTransaction();}return this.publish({status:"signed_out",step:undefined,session:undefined});});}
  async restore(){return this.run(async()=>{
    let saved:Saved|null;try{saved=await this.store.read<Saved>();}catch{throw new SafeError("secure_storage_unavailable","暂时无法读取系统安全存储，请解锁后重试。");}
    if(!saved)return this.publish({status:"signed_out",session:undefined});
    if(saved.version!==1||saved.issuer!==this.config.issuer||saved.clientId!==this.config.clientId||saved.phase!=="ready"){
      await this.store.clear();throw new SafeError("reauthentication_required","上次认证未安全完成，请重新登录。");
    }
    this.saved=saved;if(saved.expiresAt<=Date.now()+30000)await this.refreshCurrent();else this.publishSession();return structuredClone(this.state);
  });}
  private async refreshCurrent(){
    const saved=this.saved;if(!saved?.tokens.refresh_token){
      if(saved&&saved.expiresAt<=Date.now()+30000){this.saved=undefined;await this.store.clear();this.publish({status:"signed_out",session:undefined});}
      throw new SafeError("reauthentication_required","此会话没有刷新凭据，请重新登录。");
    }
    const server=await this.metadata();await this.store.write({...saved,phase:"refreshing"});
    try{
      const response=await oauth.refreshTokenGrantRequest(server,this.client(),oauth.None(),saved.tokens.refresh_token,this.network());
      const tokens=await oauth.processRefreshTokenResponse(server,this.client(),response);
      await oauth.validateApplicationLevelSignature(server,response,this.network());
      if(!tokens.refresh_token)throw new Error("missing_rotation");
      await this.saveVerified(tokens,saved.sub,saved.tokens.scope);
    }catch{
      this.saved=undefined;await this.store.clear();this.publish({status:"signed_out",session:undefined});
      throw new SafeError("reauthentication_required","刷新结果未确认，请重新登录。旧刷新凭据不会重试。");
    }
  }
  async refresh(){return this.run(async()=>{await this.refreshCurrent();return structuredClone(this.state);});}
  async getUserInfo(){return this.run(async()=>{
    if(!this.saved)throw new SafeError("reauthentication_required","请先登录。");
    if(this.saved.expiresAt<=Date.now()+30000)await this.refreshCurrent();
    const response=await oauth.userInfoRequest(await this.metadata(),this.client(),this.saved!.tokens.access_token,this.network());
    const user=await oauth.processUserInfoResponse(this.server!,this.client(),this.saved!.sub,response);
    this.saved!.user=user as Record<string,Json>;await this.store.write(this.saved);return this.publishSession();
  });}
  async request(apiName:string,path:string,options:ApiRequest={}):Promise<ApiResponse>{return this.run(async()=>{
    const origin=this.config.apis?.[apiName];
    if(!origin||!path.startsWith("/")||path.startsWith("//")||path.includes("\\")||/[\r\n]/.test(path))throw new SafeError("api_not_allowed","业务请求目标未在宿主配置中登记。");
    const url=new URL(path,origin);if(url.origin!==new URL(origin).origin||url.username||url.password)throw new SafeError("api_not_allowed","业务请求目标无效。");
    const method=options.method||"GET";if(!["GET","HEAD","POST","PUT","PATCH","DELETE"].includes(method))throw new SafeError("invalid_input","请求方法不支持。");
    const headers=new Headers();for(const[key,value]of Object.entries(options.headers||{})){if(["authorization","cookie","host","origin","proxy-authorization","connection","content-length"].includes(key.toLowerCase()))throw new SafeError("api_not_allowed","不可覆盖认证或连接请求头。");headers.set(key,value);}
    if(!this.saved)throw new SafeError("reauthentication_required","请先登录。");if(this.saved.expiresAt<=Date.now()+30000)await this.refreshCurrent();
    headers.set("Authorization","Bearer "+this.saved!.tokens.access_token);
    const body=options.body===undefined?undefined:JSON.stringify(options.body);if(body&&body.length>100000)throw new SafeError("invalid_input","请求内容过长。");if(body)headers.set("Content-Type","application/json");
    const response=await fetch(url,{method,headers,body,redirect:"error",signal:this.signal()});
    const text=await response.text();if(text.length>1000000)throw new SafeError("invalid_response","业务响应过长。");
    let data:Json=text;try{data=text?JSON.parse(text):null;}catch{/* Text is a supported business response. */}
    return {status:response.status,data};
  });}
  async openAgreement(agreementId:string){return this.run(async()=>{
    const context=this.transaction?.step.data.context as Record<string,Json>|undefined;
    const branding=context?.branding as Record<string,Json>|undefined;const terms=branding?.terms;
    const term=Array.isArray(terms)?terms.find(value=>value&&typeof value==="object"&&!Array.isArray(value)&&value.id===agreementId) as Record<string,Json>|undefined:undefined;
    if(!term)throw new SafeError("action_unavailable","此协议不属于当前认证步骤。");
    const translations=term.translations as Record<string,Json>|undefined;const localized=translations?.["zh-CN"] as Record<string,Json>|undefined;
    const value=localized?.url||term.url;if(typeof value!=="string")throw new SafeError("invalid_link","协议链接不可用。");const url=new URL(value);
    if(url.protocol!=="https:"||url.username||url.password)throw new SafeError("invalid_link","协议链接不可用。");await this.host.openExternal(url.href);
  });}
  async revokeSession():Promise<RevokeResult>{return this.run(async()=>{
    let serverRevoked=false;
    try{if(this.saved){const response=await oauth.revocationRequest(await this.metadata(),this.client(),oauth.None(),this.saved.tokens.refresh_token||this.saved.tokens.access_token,this.network());serverRevoked=response.ok;}}
    catch{/* Unconfirmed network revocation is returned explicitly. */}
    finally{this.saved=undefined;this.clearTransaction();await this.store.clear();this.publish({status:"signed_out",session:undefined,step:undefined});}
    return {serverRevoked};
  });}
  async signOut(){return this.run(async()=>{
    const server=await this.metadata();const logout=endpoint(String(server.end_session_endpoint));
    if(logout.origin!==new URL(this.config.authorizationOrigin).origin)throw new SafeError("discovery_mismatch","退出端点来源无效。");
    logout.search=new URLSearchParams({client_id:this.config.clientId}).toString();
    await this.host.openExternal(logout.href);
    return this.publish({error:{code:"browser_logout_unconfirmed",message:"已打开系统浏览器退出确认页；此应用尚未确认退出结果。可另行撤销此设备登录。"}});
  });}
  dispose(){this.disposed=true;this.disposal.abort();this.host.cancelPasskey?.();this.loopback?.close();this.clearTransaction();this.listeners.clear();void this.queue.finally(()=>instances.delete(this.namespace));}
}
