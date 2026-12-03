import {act,createElement} from 'react';
import {createRoot,type Root} from 'react-dom/client';
import {afterEach,expect,it,vi} from 'vitest';
import {AuthPanel} from '../dist/index.js';
import type {AuthClient,AuthState} from '../../contracts/src/index';
(globalThis as any).IS_REACT_ACT_ENVIRONMENT=true;
let root:Root;
afterEach(async()=>{if(root)await act(()=>root.unmount());document.body.innerHTML='';});
async function panel(state:AuthState){
 const client={getState:async()=>state,subscribe:(listener:any)=>{listener(state);return()=>{};},act:vi.fn(async()=>state)} as unknown as AuthClient;
 const container=document.createElement('div');document.body.append(container);root=createRoot(container);
 await act(async()=>root.render(createElement(AuthPanel,{client})));return client;
}
function step(type:string,actions:string[],data:object):AuthState{return {status:'authenticating',busy:false,step:{type,id:'step1',revision:1,expires_at:'2030-01-01T00:00:00Z',allowed_actions:actions,data:data as any}};}
it('renders applicable published agreements and submits their real revision',async()=>{
 const client=await panel(step('agreements',['agreements.accept'],{context:{agreement_position:'login',branding:{terms_revision:9,terms:[{id:'required',title:'服务条款',content:'请阅读',positions:['login'],required:true},{id:'other',title:'注册条款',content:'仅注册',positions:['register'],required:true}]}}}));
 expect(document.body.textContent).toContain('服务条款');expect(document.body.textContent).not.toContain('注册条款');
 const checkbox=document.querySelector<HTMLInputElement>('input[type=checkbox]')!;await act(async()=>checkbox.click());
 await act(async()=>document.querySelector('form')!.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true})));
 expect(client.act).toHaveBeenCalledWith('agreements.accept',{accepted_terms:['required'],terms_revision:9,position:'login',agreement_locale:'zh-CN'});
});
it('submits typed profile values while respecting readonly fields and skip permission',async()=>{
 const client=await panel(step('profile',['profile.update','profile.skip'],{context:{},profile:{directory_version:7,name:'不可修改',description:'',builtin_profile:{name:{editable:false,required:true}},can_skip:false,fields:[{key:'count',label:'人数',data_type:'number',rules:{},login_required:true},{key:'enabled',label:'订阅',data_type:'boolean',rules:{},login_required:false}],custom_data:{count:3,enabled:true}}}));
 expect(document.querySelector('input[readonly]')).not.toBeNull();expect(document.body.textContent).not.toContain('稍后完善');
 await act(async()=>document.querySelector('form')!.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true})));
 expect(client.act).toHaveBeenCalledWith('profile.update',{directory_version:7,custom_data:{count:3,enabled:true}});
});
it('does not expose internal protocol fields as form inputs',async()=>{
 await panel(step('mfa',['mfa.verify'],{context:{mfa_pending:{challenge_id:'private-challenge'}},actions:{'mfa.verify':{label:'mfa.verify',fields:[{name:'challenge_id',label:'challenge_id',required:true},{name:'code',label:'code',required:true}]}}}));
 expect(document.body.textContent).not.toContain('challenge_id');expect(document.body.textContent).not.toContain('mfa.verify');expect(document.body.textContent).toContain('验证器或恢复码');
});
it('offers semantic account association choices without exposing subject or choice identifiers',async()=>{
 const client=await panel(step('account_link',['identity.choose','password.login'],{context:{account_link_pending:{request_id:'private-choice-id',source_name:'企业身份',decision:'choice',can_bind:true,can_create:false,methods:['password']}}}));
 const button=[...document.querySelectorAll('button')].find(button=>button.textContent==='关联已有账户')!;
 await act(async()=>button.click());expect(client.act).toHaveBeenCalledWith('identity.choose',{action:'existing'});expect(document.body.textContent).not.toContain('private-choice-id');expect(document.querySelectorAll('input')).toHaveLength(0);
});
it('requests a complete email link and shows current password requirements',async()=>{
 await panel(step('login',['email.consume'],{context:{password_min_length:16,password_requirements:['包含大写字母']}}));
 expect(document.body.textContent).toContain('粘贴邮件中的完整验证或找回链接');expect(document.body.textContent).toContain('包含大写字母');
 expect(document.querySelector<HTMLInputElement>('input[type=password]')!.minLength).toBe(16);expect(document.body.textContent).not.toContain('token');
});
it('continues enterprise discovery in the system browser without enumerating a provider',async()=>{
 const client=await panel(step('login',['browser.start'],{context:{home_realm_enabled:true,social_sources:[]}}));
 const button=[...document.querySelectorAll('button')].find(button=>button.textContent==='通过企业邮箱登录')!;
 await act(async()=>button.click());expect(client.act).toHaveBeenCalledWith('browser.start',{purpose:'provider'});
});
it('opens a published agreement through the controlled host method',async()=>{
 const client=await panel(step('agreements',['agreements.accept'],{context:{agreement_position:'login',branding:{terms_revision:1,terms:[{id:'terms',title:'服务条款',url:'https://legal.example.test/terms',content:'',positions:['login'],required:true}]}}}));
 client.openAgreement=vi.fn(async()=>{});await act(async()=>document.querySelector<HTMLAnchorElement>('a')!.click());expect(client.openAgreement).toHaveBeenCalledWith('terms');
});
