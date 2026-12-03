import {invoke} from '@tauri-apps/api/core';
import {listen} from '@tauri-apps/api/event';
import type {AuthClient,AuthState} from '../../contracts/src/index.js';
export type * from '../../contracts/src/index.js';
export function createTauriClient():AuthClient{
  const call=<T>(method:string,args?:Record<string,unknown>)=>invoke<T>('plugin:antauth|'+method,args);
  return {
    getState:()=>call('get_state'),
    subscribe(listener){let live=true;let unlisten:(()=>void)|undefined;void listen<AuthState>('antauth:state',event=>live&&listener(event.payload)).then(value=>{if(live)unlisten=value;else value();});return()=>{live=false;unlisten?.();};},
    start:(mode='native')=>call('start',{mode}),act:(action,input={})=>call('act',{action,input}),cancel:()=>call('cancel'),restore:()=>call('restore'),refresh:()=>call('refresh'),getUserInfo:()=>call('get_user_info'),revokeSession:()=>call('revoke_session'),signOut:()=>call('sign_out'),performPasskey:()=>call('perform_passkey'),performCaptcha:(action='login')=>call('perform_captcha',{action}),
    request:(apiName,path,options={})=>call('request',{apiName,path,options}),
    openAgreement:agreementId=>call('open_agreement',{agreementId}),
  };
}
