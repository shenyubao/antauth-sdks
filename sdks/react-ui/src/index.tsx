import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button, Field, Input, Checkbox, Select, BrandSurface, IdentitySourceLabel } from "../../../src/ui";
import { AgreementChoices, ExperienceFields } from "../../../src/ExperienceFields";
import { FieldValueInput, fieldText, fieldValue } from "../../../src/directory-data";
import type { AuthClient, AuthState, AuthSession, Json } from "../../contracts/src/index.js";
import "../../../src/ui/tokens.css";
import "../../../src/ui/styles.css";
import "./panel.css";
export type {AuthClient,AuthState,AuthSession} from "../../contracts/src/index.js";

type FieldDescription={name:string;label?:string;type?:string;required?:boolean;value?:Json;options?:Array<string|{value:string;label:string}>};
type ActionDescription={label?:string;fields?:FieldDescription[]};
const titles:Record<string,string>={login:"登录账户",mfa:"验证身份",password_renewal:"更新密码",account_link:"确认账户关联",agreements:"阅读并同意协议",profile:"完善账户资料",consent:"授权此应用",complete:"正在验证登录结果",cancelled:"已取消登录"};
const labels:Record<string,string>={"password.login":"使用密码登录","register.email":"创建账户","email.otp.request":"发送邮箱验证码","email.otp.verify":"验证邮箱验证码","email.request":"发送验证邮件","email.consume":"使用邮件链接","sms.request":"发送短信验证码","sms.login":"使用短信登录","sms.register":"通过手机注册","sms.password.reset":"重置密码","mfa.enroll":"设置验证器","mfa.verify":"验证","password.renew":"更新密码","profile.update":"保存资料","profile.skip":"稍后完善","agreements.accept":"同意并继续","identity.choose":"确认关联","consent.approve":"同意并继续"};
const fallback:Record<string,FieldDescription[]>={
  "password.login":[{name:"identifier",label:"用户名、邮箱或手机号",required:true},{name:"password",label:"密码",type:"password",required:true}],
  "register.email":[{name:"name",label:"姓名",required:true},{name:"username",label:"用户名",required:true},{name:"email",label:"邮箱",type:"email",required:true},{name:"password",label:"密码",type:"password",required:true}],
  "email.otp.request":[{name:"email",label:"邮箱",type:"email",required:true}],
  "email.otp.verify":[{name:"verification_code",label:"邮箱验证码",required:true}],
  "email.request":[{name:"email",label:"邮箱",type:"email",required:true},{name:"purpose",label:"用途",type:"select",options:[{value:"reset",label:"找回密码"},{value:"verify",label:"验证邮箱"}]}],
  "email.consume":[{name:"purpose",label:"邮件用途",type:"select",options:[{value:"reset",label:"找回密码"},{value:"verify",label:"验证邮箱"}]},{name:"link",label:"粘贴邮件中的完整验证或找回链接",required:true},{name:"password",label:"新密码（找回密码时填写）",type:"password"}],
  "sms.request":[{name:"phone",label:"手机号（含国家码）",type:"tel",required:true},{name:"purpose",label:"用途",type:"select",options:[{value:"login",label:"登录"},{value:"register",label:"注册"},{value:"reset",label:"找回密码"}]}],
  "sms.login":[{name:"verification_code",label:"短信验证码",required:true}],
  "sms.register":[{name:"name",label:"姓名",required:true},{name:"verification_code",label:"短信验证码",required:true}],
  "sms.password.reset":[{name:"verification_code",label:"短信验证码",required:true},{name:"new_password",label:"新密码",type:"password",required:true},{name:"mfa_code",label:"验证器或恢复码"}],
  "mfa.verify":[{name:"code",label:"验证器或恢复码",required:true},{name:"method",label:"验证方式",type:"select",options:[{value:"totp",label:"验证器"},{value:"recovery",label:"恢复码"}]}],
  "password.renew":[{name:"new_password",label:"新密码",type:"password",required:true},{name:"confirmation",label:"再次输入新密码",type:"password",required:true}],
};
function requestId(){const bytes=crypto.getRandomValues(new Uint8Array(16));bytes[6]=(bytes[6]&15)|64;bytes[8]=(bytes[8]&63)|128;const value=[...bytes].map(byte=>byte.toString(16).padStart(2,"0")).join("");return `${value.slice(0,8)}-${value.slice(8,12)}-${value.slice(12,16)}-${value.slice(16,20)}-${value.slice(20)}`;}
export interface AuthPanelProps {client:AuthClient;title?:string;onAuthenticated?:(session:AuthSession)=>void}
export function AuthPanel({client,title="AntAuth",onAuthenticated}:AuthPanelProps){
  const [state,setState]=useState<AuthState>({status:"signed_out",busy:false});const [action,setAction]=useState("");
  const [values,setValues]=useState<Record<string,string>>({});const [accepted,setAccepted]=useState<string[]>([]);const [notice,setNotice]=useState("");const [recoveryConfirmed,setRecoveryConfirmed]=useState(false);
  const otp=useRef(requestId());const otpInput=useRef<Record<string,Json>>({});const heading=useRef<HTMLHeadingElement>(null);const previous=useRef("");
  useEffect(()=>{let live=true;void client.getState().then(value=>live&&setState(value));const unsubscribe=client.subscribe(setState);return()=>{live=false;unsubscribe();};},[client]);
  const step=state.step;const data=step?.data||{};const context=(data.context||{}) as Record<string,any>;const descriptions=(data.actions||{}) as Record<string,ActionDescription>;
  const pending=context.account_link_pending;
  const available=(step?.allowed_actions||[]).filter(value=>Object.hasOwn(labels,value)&&!["profile.skip","identity.choose"].includes(value)&&(!pending||pending.decision==="authenticate"&&!pending.can_confirm)&&!(value==="password.login"&&pending&&!pending.methods?.includes("password")));
  const selected=available.includes(action)?action:available[0]||"";
  const fields=fallback[selected]||descriptions[selected]?.fields||[];
  const settingPassword=["register.email","password.renew","sms.password.reset"].includes(selected)||selected==="email.consume"&&(values.purpose||"reset")==="reset";
  const profile=(data.profile||{}) as any;
  const profileFields=Array.isArray(profile.fields)?profile.fields:[];
  const position=context.agreement_position||(selected==="register.email"||selected==="sms.register"?"register":"login");
  const agreements=(context.branding?.terms||[]).filter((term:any)=>term.positions?.includes(position));
  const publicFields=(context.public_fields||[]).filter((field:any)=>field.registration);
  const result=(data.result||{}) as Record<string,any>;
  useEffect(()=>{const key=step?.id+":"+step?.type;if(previous.current!==key){previous.current=key;setValues({});setAccepted([]);setNotice("");heading.current?.focus();}},[step?.id,step?.type]);
  useEffect(()=>{if(state.status==="authenticated"&&state.session)onAuthenticated?.(state.session);},[state.session?.handle,state.status]);
  useEffect(()=>{
    if(result.secret&&available.includes("mfa.verify"))setAction("mfa.verify");
    if(result.challenge_id&&selected==="sms.request"&&available.includes("sms.login"))setAction("sms.login");
    if((result.request_id||result.status)&&selected==="email.otp.request"&&available.includes("email.otp.verify"))setAction("email.otp.verify");
    if(Array.isArray(result.recovery_codes))setRecoveryConfirmed(false);
  },[step?.revision]);
  async function perform(operation:()=>Promise<unknown>){setNotice("");try{await operation();}catch{setNotice("操作未完成，请核对页面提示后重试。");}}
  async function submit(event:FormEvent){
    event.preventDefault();const input:Record<string,Json>={};
    const internal=new Set(["request_id","issued_at","challenge_id","choice_id","directory_version","custom_data","accepted_terms","terms_revision","agreement_locale","position","approve","credential","registration_captcha_challenge_id","registration_captcha_token"]);
    for(const field of fields){
      if(internal.has(field.name)||field.type==="array"||field.type==="object")continue;
      const value=values[field.name]??(typeof field.options?.[0]==="string"?field.options[0]:field.options?.[0]?.value)??"";
      if(value||field.required)input[field.name]=field.type==="integer"||field.type==="number"?Number(value):field.type==="boolean"?value==="true":value;
    }
    const result=(data.result||{}) as Record<string,Json>;
    if(["email.otp.request","email.otp.verify","email.otp.cancel","sms.request"].includes(selected))input.request_id=otp.current;
    if(selected==="sms.request")input.issued_at=new Date().toISOString();
    if(selected==="sms.request"||selected==="email.otp.request")otpInput.current={...input};
    if(selected.startsWith("sms.")&&selected!=="sms.request"&&typeof result.challenge_id==="string")input.challenge_id=result.challenge_id;
    if(selected.startsWith("mfa."))input.challenge_id=context.mfa_pending?.challenge_id||context.mfa_pending?.id||result.challenge_id||"";
    if(selected==="consent.approve")input.approve=true;
    if(selected==="profile.update"){
      input.directory_version=profile.directory_version;
      if(profile.builtin_profile?.name?.editable)input.name=values.profile_name??profile.name??"";
      if(profile.builtin_profile?.description?.editable)input.description=values.profile_description??profile.description??"";
      input.custom_data=Object.fromEntries(profileFields.map((field:any)=>[field.key,fieldValue(values["custom_"+field.key]??fieldText(profile.custom_data?.[field.key]??field.default_value,field.data_type),field.data_type)]));
    }
    if(["register.email","sms.register"].includes(selected))input.custom_data=Object.fromEntries(publicFields.map((field:any)=>[field.key,fieldValue(values[field.key]??fieldText(field.default_value,field.data_type),field.data_type)]));
    if(selected==="agreements.accept"||["register.email","sms.register"].includes(selected)&&agreements.length){
      if(agreements.some((term:any)=>term.required&&!accepted.includes(term.id))){setNotice("请阅读并同意必选协议。");return;}
      input.accepted_terms=accepted;input.terms_revision=context.branding?.terms_revision||0;input.agreement_locale="zh-CN";
      if(selected==="agreements.accept")input.position=position;
    }
    if(selected==="password.renew"&&input.new_password!==input.confirmation){setNotice("两次密码输入不一致。");return;}
    if(selected==="password.renew")delete input.confirmation;
    if(!selected.endsWith(".request")&&selected!=="profile.update")setValues({});await perform(()=>client.act(selected,input));
  }
  const sources=Array.isArray(context.social_sources)?context.social_sources:[];
  return <BrandSurface className="antauth-surface" theme={context.branding?.theme||"system"} accent={context.branding?.accent||"blue"}><section className="antauth-panel" aria-label="账户认证" onClickCapture={event=>{
    const anchor=(event.target as HTMLElement).closest<HTMLAnchorElement>('a[href]');if(!anchor)return;
    event.preventDefault();const term=agreements.find((term:any)=>term.url===anchor.href||term.translations?.["zh-CN"]?.url===anchor.href);
    if(term&&client.openAgreement)void perform(()=>client.openAgreement!(term.id));else setNotice("请使用协议正文阅读条款；此链接未配置为当前协议原文。");
  }}>
    <header><span className="antauth-brand">{context.branding?.brand_name||title}</span><h1 ref={heading} tabIndex={-1}>{state.status==="authenticated"?"已登录":titles[step?.type||""]||"欢迎回来"}</h1><p>{context.branding?.description||"安全连接你的业务账户"}</p></header>
    {(state.error||notice)&&<p className="antauth-error" role="alert">{state.error?.message||notice}</p>}
    {state.status==="signed_out"?<div className="antauth-stack"><Button type="button" variant="primary" disabled={state.busy} onClick={()=>void perform(()=>client.start("native"))}>登录或创建账户</Button><Button type="button" disabled={state.busy} onClick={()=>void perform(()=>client.start("browser"))}>使用系统浏览器登录</Button><Button type="button" variant="text" disabled={state.busy} onClick={()=>void perform(()=>client.restore())}>恢复此设备登录</Button></div>:
      state.status==="authenticated"?<div className="antauth-stack"><p>已验证的用户 ID <strong>{state.session?.sub}</strong></p><Button type="button" disabled={state.busy} onClick={()=>void perform(()=>client.getUserInfo())}>读取资料</Button><Button type="button" disabled={state.busy} onClick={()=>void perform(()=>client.refresh())}>刷新登录</Button><Button type="button" disabled={state.busy} onClick={()=>void perform(async()=>{const result=await client.revokeSession();if(!result.serverRevoked)setNotice("已清除此设备登录，服务端撤销尚未确认。可在控制台撤销长期授权。");})}>撤销此设备登录</Button><Button type="button" variant="text" disabled={state.busy} onClick={()=>void perform(()=>client.signOut())}>退出系统浏览器会话</Button></div>:
      <div className="antauth-stack">
        {pending&&<section aria-label="登录时账户关联" className="antauth-stack"><IdentitySourceLabel name={pending.source_name} logoUrl={pending.logo_url}/>
          {pending.decision==="choice"?<><p>{pending.can_bind===false?"请创建独立账户，或取消本次关联。":"外部身份已验证。请选择创建独立账户，或重新验证已有账户后关联。"}</p>
            {pending.can_bind!==false&&<Button type="button" variant="primary" disabled={state.busy} onClick={()=>void perform(()=>client.act("identity.choose",{action:"existing"}))}>关联已有账户</Button>}
            {pending.can_create&&<Button type="button" disabled={state.busy} onClick={()=>void perform(()=>client.act("identity.choose",{action:"create"}))}>创建独立账户</Button>}</>:
            <><p>{pending.can_confirm?`已验证账户：${pending.account_name||"当前账户"}。确认后，可使用此外部身份登录该账户。`:"请使用允许的登录方式重新验证已有账户，然后确认关联。"}</p>
              <Button type="button" variant="primary" disabled={state.busy||!pending.can_confirm} onClick={()=>void perform(()=>client.act("identity.choose",{action:"confirm"}))}>确认关联此账户</Button>
              <Button type="button" disabled={state.busy} onClick={()=>void perform(()=>client.act("identity.choose",{action:"existing"}))}>重新验证其他账户</Button></>}
          <Button type="button" variant="text" disabled={state.busy} onClick={()=>void perform(()=>client.act("identity.choose",{action:"cancel"}))}>取消本次关联</Button>
        </section>}
        {available.length>1&&<Field label={step?.type==="login"?"选择登录方式":"选择操作"}><Select value={selected} disabled={state.busy} onChange={event=>{setAction(event.target.value);setValues({});setAccepted([]);}}>{available.map(value=><option key={value} value={value}>{labels[value]||descriptions[value]?.label||"继续"}</option>)}</Select></Field>}
        {result.message&&<p role="status">{String(result.message)}</p>}
        {result.status==="unknown"&&<p role="status">验证码发送结果尚未确认。请勿重复发送；可以取消本次验证码后重新开始。</p>}
        {(step?.allowed_actions.includes("sms.cancel")||step?.allowed_actions.includes("email.otp.cancel"))&&Object.keys(otpInput.current).length>0&&<Button type="button" variant="text" disabled={state.busy} onClick={()=>void perform(async()=>{const action=otpInput.current.phone?"sms.cancel":"email.otp.cancel";await client.act(action,otpInput.current);otpInput.current={};otp.current=requestId();})}>取消本次验证码</Button>}
        {result.secret&&<Field label="添加到验证器"><p>扫描二维码，或在验证器中手动输入设置密钥。</p>{typeof result.qr_svg==="string"&&<img alt="验证器设置二维码" width={200} height={200} src={"data:image/svg+xml;base64,"+btoa(unescape(encodeURIComponent(result.qr_svg)))}/>}<code>{String(result.secret)}</code></Field>}
        {Array.isArray(result.recovery_codes)&&!recoveryConfirmed&&<Field label="请离线保存恢复码"><div>{result.recovery_codes.map((value:string)=><p key={value}><code>{value}</code></p>)}<label><Checkbox checked={recoveryConfirmed} onChange={event=>setRecoveryConfirmed(event.target.checked)}/> 我已离线保存恢复码</label></div></Field>}
        {selected&&<form onSubmit={event=>void submit(event)} className="antauth-stack" autoComplete="off">
          {settingPassword&&<div className="antauth-password-help"><p>新密码至少 {context.password_min_length||12} 位。</p>{Array.isArray(context.password_requirements)&&<ul>{context.password_requirements.map((requirement:string)=><li key={requirement}>{requirement}</li>)}</ul>}</div>}
          {fields.filter(field=>!["request_id","issued_at","challenge_id","choice_id","directory_version","custom_data","accepted_terms","terms_revision","agreement_locale","position","approve","credential","registration_captcha_challenge_id","registration_captcha_token"].includes(field.name)&&field.type!=="object"&&field.type!=="array"&&!(selected==="profile.update")).map(field=><Field key={field.name} label={fallback[selected]?.find(value=>value.name===field.name)?.label||({identifier:"账号",password:"密码",new_password:"新密码",verification_code:"验证码",code:"验证器或恢复码",method:"验证方式",name:"姓名",username:"用户名",email:"邮箱",phone:"手机号",mfa_code:"验证器或恢复码",mfa_method:"验证方式",description:"简介"} as Record<string,string>)[field.name]||field.label||"补充信息"}>
            {field.options?<Select required={field.required} disabled={state.busy} value={values[field.name]} onChange={event=>setValues({...values,[field.name]:event.target.value})}>{field.options.map(option=>{const value=typeof option==="string"?option:option.value;return <option key={value} value={value}>{typeof option==="string"?option:option.label}</option>;})}</Select>:
              <Input type={["password","email","tel","number"].includes(field.type||"")?field.type:"text"} required={field.required} disabled={state.busy} minLength={settingPassword&&field.type==="password"?context.password_min_length||12:undefined} autoComplete={field.type==="password"?settingPassword?"new-password":"current-password":field.name.includes("code")?"one-time-code":"off"} value={values[field.name]||""} onChange={event=>setValues({...values,[field.name]:event.target.value})}/>}
          </Field>)}
          {selected==="profile.update"&&<>
            {(["name","description"] as const).map(key=>profile.builtin_profile?.[key]&&<Field key={key} label={key==="name"?"姓名":"简介"}><Input required={profile.builtin_profile[key].required} readOnly={!profile.builtin_profile[key].editable} value={values["profile_"+key]??profile[key]??""} onChange={event=>setValues({...values,["profile_"+key]:event.target.value})}/></Field>)}
            {profileFields.map((field:any)=><FieldValueInput key={field.key} field={{...field,required:!!field.login_required,description:"",sensitive:false}} showKey={false} value={values["custom_"+field.key]??fieldText(profile.custom_data?.[field.key]??field.default_value,field.data_type)} disabled={state.busy} onChange={value=>setValues({...values,["custom_"+field.key]:value})}/>)}
          </>}
          {["register.email","sms.register"].includes(selected)&&<ExperienceFields fields={publicFields} values={values} setValue={(key,value)=>setValues({...values,[key]:value})} registration disabled={state.busy}/>}
          {(["agreements.accept","register.email","sms.register"].includes(selected))&&<AgreementChoices terms={agreements} accepted={accepted} setAccepted={setAccepted} disabled={state.busy}/>}
          {selected==="consent.approve"&&<div><p>允许 {context.app_name||"此应用"} 访问以下信息：</p><ul>{(Array.isArray(context.scope)?context.scope:["openid"]).map((scope:string)=><li key={scope}>{({openid:"账户身份",profile:"基本资料",email:"已授权邮箱",phone:"已授权手机号",offline_access:"长期登录（可随时撤销）",rbac:"当前账户的业务权限"} as Record<string,string>)[scope]||scope}</li>)}</ul><Button type="button" disabled={state.busy} onClick={()=>void perform(()=>client.act("consent.approve",{approve:false}))}>拒绝授权</Button></div>}
          <Button type="submit" variant="primary" loading={state.busy} disabled={Array.isArray(result.recovery_codes)&&!recoveryConfirmed}>{labels[selected]||"继续"}</Button>
          {selected==="profile.update"&&profile.can_skip&&step?.allowed_actions.includes("profile.skip")&&<Button type="button" disabled={state.busy} onClick={()=>void perform(()=>client.act("profile.skip",{directory_version:profile.directory_version}))}>稍后完善</Button>}
        </form>}
        {step?.allowed_actions.includes("passkey.login.options")&&(!pending||pending.decision==="authenticate"&&!pending.can_confirm&&pending.methods?.includes("passkey"))&&<Button type="button" disabled={state.busy} onClick={()=>void perform(()=>client.performPasskey?client.performPasskey():client.act("browser.start",{purpose:"passkey"}))}>使用 Passkey</Button>}
        {(!pending||pending.decision==="authenticate"&&!pending.can_confirm&&pending.methods?.includes("external"))&&sources.map((source:any)=><Button key={source.id} type="button" disabled={state.busy||!step?.allowed_actions.includes("browser.start")} onClick={()=>void perform(()=>client.act("browser.start",{purpose:"provider",provider_id:source.id}))}>{source.name||"外部身份登录"}</Button>)}
        {context.home_realm_enabled&&step?.allowed_actions.includes("browser.start")&&(!pending||pending.decision==="authenticate"&&!pending.can_confirm&&pending.methods?.includes("external"))&&<Button type="button" disabled={state.busy} onClick={()=>void perform(()=>client.act("browser.start",{purpose:"provider"}))}>通过企业邮箱登录</Button>}
        {step?.allowed_actions.includes("captcha.challenge")&&<Button type="button" disabled={state.busy} onClick={()=>void perform(()=>client.performCaptcha!(pending?.decision==="choice"&&pending.can_create||selected.includes("register")?"register":selected.startsWith("email.")?"email":"login"))}>完成安全验证</Button>}
        <Button type="button" variant="text" onClick={()=>void perform(()=>client.cancel())}>取消登录</Button>
      </div>}
    <footer>{context.branding?.footer||"AntAuth · 安全认证"}</footer>
  </section></BrandSurface>;
}
