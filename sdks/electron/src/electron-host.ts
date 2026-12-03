import { BrowserWindow, app, ipcMain, safeStorage, shell, type IpcMainInvokeEvent } from "electron";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { randomUUID } from "node:crypto";
import { AntAuthClient } from "./index.js";
import type { PublicConfiguration, Json } from "../../contracts/src/index.js";

export function createElectronClient(config:PublicConfiguration,window:BrowserWindow,hasSingleInstanceLock:boolean){
  return new AntAuthClient(config,{
    singleInstanceLock:hasSingleInstanceLock,dataDirectory:app.getPath("userData"),encryption:safeStorage,
    openExternal:async value=>{await shell.openExternal(value);},
    ...(process.platform!=="linux"?{passkey:async(options:Record<string,unknown>,registration:boolean)=>{
      const require=createRequire(import.meta.url);
      let bridge:{get:(input:string,handle:Buffer)=>Promise<string>;create:(input:string,handle:Buffer)=>Promise<string>};
      try{bridge=require("@antauth/desktop-passkey");}catch{throw new Error("native_passkey_unavailable");}
      const raw=await bridge[registration?"create":"get"](JSON.stringify(options),window.getNativeWindowHandle());
      return JSON.parse(raw) as Record<string,Json>;
    }}:{}),
    cancelPasskey:()=>{try{createRequire(import.meta.url)("@antauth/desktop-passkey").cancel();}catch{/* No native operation was loaded. */}},
    captcha:value=>isolatedCaptcha(value,config.authorizationOrigin,window),
  });
}

export function registerAuthIPC(client:AntAuthClient,window:BrowserWindow,trustedRendererUrl:string,channel="antauth"){
  const trusted=new URL(trustedRendererUrl).href;
  const authorize=(event:IpcMainInvokeEvent)=>{
    if(event.sender!==window.webContents||event.senderFrame!==window.webContents.mainFrame||event.senderFrame.url!==trusted)throw new Error("untrusted_sender");
  };
  const methods=["getState","start","act","cancel","restore","refresh","getUserInfo","revokeSession","signOut","performPasskey","performCaptcha","request","openAgreement"] as const;
  for(const method of methods)ipcMain.handle(channel+":"+method,async(event,...args:unknown[])=>{
    authorize(event);
    if(JSON.stringify(args).length>100000)throw new Error("invalid_input");
    if(method==="act"&&(typeof args[0]!=="string"||args[1]!==undefined&&(typeof args[1]!=="object"||!args[1]||Array.isArray(args[1]))))throw new Error("invalid_input");
    try{return await (client[method] as (...values:unknown[])=>Promise<unknown>).apply(client,args);}
    catch{throw new Error("认证操作未完成。请查看当前步骤的提示。");}
  });
  const unsubscribe=client.subscribe(state=>{if(!window.isDestroyed()&&window.webContents.mainFrame.url===trusted)window.webContents.send(channel+":state",state);});
  return()=>{unsubscribe();for(const method of methods)ipcMain.removeHandler(channel+":"+method);client.dispose();};
}

function isolatedCaptcha(value:string,origin:string,parent:BrowserWindow){
  const target=new URL(value);if(target.origin!==new URL(origin).origin||!target.hash)throw new Error("invalid_captcha_origin");
  return new Promise<{challenge_id:string;token:string}>((resolve,reject)=>{
    const id=randomUUID();const channel="antauth:captcha:"+id;
    const popup=new BrowserWindow({parent,modal:true,width:430,height:460,show:false,webPreferences:{nodeIntegration:false,contextIsolation:true,sandbox:true,partition:"antauth-captcha-"+id,preload:fileURLToPath(new URL("./captcha-preload.cjs",import.meta.url)),additionalArguments:["--antauth-captcha-channel="+channel]}});
    let done=false;
    const finish=(result?:{challenge_id:string;token:string})=>{if(done)return;done=true;clearTimeout(timeout);ipcMain.removeListener(channel,receive);if(!popup.isDestroyed())popup.destroy();if(result)resolve(result);else reject(new Error("captcha_cancelled"));};
    const receive=(event:Electron.IpcMainEvent,raw:unknown)=>{
      if(event.sender!==popup.webContents||event.senderFrame!==popup.webContents.mainFrame)return;
      try{if(typeof raw!=="string"||raw.length>12000)return;const result=JSON.parse(raw);if(typeof result.challenge_id==="string"&&typeof result.token==="string"&&result.token.length<=8192)finish(result);}catch{/* Never expose bridge errors or proof values. */}
    };
    ipcMain.on(channel,receive);const timeout=setTimeout(()=>finish(),180000);
    popup.webContents.setWindowOpenHandler(()=>({action:"deny"}));
    const restrict=(event:Electron.Event,value:string)=>{const url=new URL(value);if(url.origin!==target.origin||url.pathname!==target.pathname)event.preventDefault();};
    popup.webContents.on("will-navigate",restrict);popup.webContents.on("will-redirect",restrict);
    popup.webContents.session.setPermissionRequestHandler((_webContents,_permission,callback)=>callback(false));
    popup.once("closed",()=>finish());popup.once("ready-to-show",()=>popup.show());void popup.loadURL(value).catch(()=>finish());
  });
}
