//! Tauri adapter. Tokens, password exchange and native transaction bearer stay in Rust.
mod storage;
mod engine;
pub use engine::Configuration;
use engine::AuthEngine;
use serde_json::{Value,json};
use std::sync::{Arc,atomic::{AtomicBool,Ordering}};
use tauri::{Manager,Emitter,State,plugin::{Builder,TauriPlugin},Runtime};
use tokio::sync::Mutex;

struct Client {engine:Mutex<AuthEngine>,operation:Mutex<()>,cancel:Arc<AtomicBool>}
async fn finish<R:Runtime>(app:&tauri::AppHandle<R>,engine:&mut AuthEngine,result:Result<Value,String>)->Result<Value,String>{
 engine.state["busy"]=json!(false);if let Err(code)=&result{engine.error(code);}let _=app.emit_to("main","antauth:state",engine.state.clone());result.map_err(|_|"认证操作未完成，请查看当前步骤提示。".into())
}
fn busy<R:Runtime>(app:&tauri::AppHandle<R>,engine:&mut AuthEngine){engine.state["busy"]=json!(true);if let Some(state)=engine.state.as_object_mut(){state.remove("error");}let _=app.emit_to("main","antauth:state",engine.state.clone());}
#[tauri::command]
async fn get_state(client:State<'_,Client>)->Result<Value,String>{Ok(client.engine.lock().await.state.clone())}
#[tauri::command]
async fn start<R:Runtime>(app:tauri::AppHandle<R>,client:State<'_,Client>,mode:Option<String>)->Result<Value,String>{let _operation=client.operation.lock().await;let mut engine=client.engine.lock().await;busy(&app,&mut engine);let result=engine.start(mode.as_deref().unwrap_or("native")).await;finish(&app,&mut engine,result).await}
#[tauri::command]
async fn act<R:Runtime>(app:tauri::AppHandle<R>,client:State<'_,Client>,action:String,input:Value)->Result<Value,String>{
 if input.to_string().len()>100000{return Err("输入过长。".into());}let _operation=client.operation.lock().await;
 let result=async{
  let purpose={let engine=client.engine.lock().await;engine.captcha_needed(&action,&input)};
  if let Some(purpose)=purpose{solve_captcha(&app,&client,&purpose).await?;}
  let mut engine=client.engine.lock().await;busy(&app,&mut engine);let result=engine.action(&action,input).await?;
  if action=="sms.login"&&engine.sms_registration_captcha{drop(engine);solve_captcha(&app,&client,"register").await?;let mut engine=client.engine.lock().await;return engine.action("sms.login",json!({})).await;}Ok(result)
 }.await;let mut engine=client.engine.lock().await;finish(&app,&mut engine,result).await
}
#[tauri::command]
async fn cancel<R:Runtime>(app:tauri::AppHandle<R>,client:State<'_,Client>)->Result<Value,String>{client.cancel.store(true,Ordering::SeqCst);antauth_desktop_passkey::cancel();for(label,window)in app.webview_windows(){if label.starts_with("antauth-captcha-"){let _=window.close();}}let mut engine=client.engine.lock().await;let result=engine.cancel().await;finish(&app,&mut engine,result).await}
macro_rules! command {($name:ident,$method:ident)=>{
 #[tauri::command]
 async fn $name<R:Runtime>(app:tauri::AppHandle<R>,client:State<'_,Client>)->Result<Value,String>{let _operation=client.operation.lock().await;let mut engine=client.engine.lock().await;busy(&app,&mut engine);let result=engine.$method().await;finish(&app,&mut engine,result).await}
};}
command!(restore,restore);command!(refresh,refresh);command!(get_user_info,user_info);command!(revoke_session,revoke);command!(sign_out,sign_out);
#[tauri::command]
async fn request<R:Runtime>(app:tauri::AppHandle<R>,client:State<'_,Client>,api_name:String,path:String,options:Value)->Result<Value,String>{let _operation=client.operation.lock().await;let mut engine=client.engine.lock().await;busy(&app,&mut engine);let result=engine.request(&api_name,&path,options).await;finish(&app,&mut engine,result).await}
#[tauri::command]
async fn open_agreement<R:Runtime>(app:tauri::AppHandle<R>,client:State<'_,Client>,agreement_id:String)->Result<Value,String>{let _operation=client.operation.lock().await;let mut engine=client.engine.lock().await;let result=engine.open_agreement(&agreement_id);finish(&app,&mut engine,result).await}
#[tauri::command]
async fn perform_passkey<R:Runtime>(app:tauri::AppHandle<R>,window:tauri::WebviewWindow<R>,client:State<'_,Client>)->Result<Value,String>{
 let _operation=client.operation.lock().await;
 let purpose={let engine=client.engine.lock().await;engine.captcha_needed("passkey.login.options",&json!({}))};if let Some(purpose)=purpose{if let Err(error)=solve_captcha(&app,&client,&purpose).await{let mut engine=client.engine.lock().await;return finish(&app,&mut engine,Err(error)).await;}}
 let mut engine=client.engine.lock().await;busy(&app,&mut engine);
 if !antauth_desktop_passkey::supported(){let result=engine.browser_passkey().await;return finish(&app,&mut engine,result).await;}
 let result=async{
  let options=engine.passkey_options().await?;
  #[cfg(target_os="macos")] let handle=window.ns_window().map_err(|_|"invalid_window")? as usize;
  #[cfg(target_os="windows")] let handle=window.hwnd().map_err(|_|"invalid_window")?.0 as usize;
  #[cfg(not(any(target_os="macos",target_os="windows")))] let handle=0usize;
  let credential=antauth_desktop_passkey::perform(options["options"].clone(),antauth_desktop_passkey::ParentWindow{handle,is_ns_view:false},false).await?;
  engine.passkey_result(options["challenge_id"].clone(),credential).await
 }.await;finish(&app,&mut engine,result).await
}
#[tauri::command]
async fn perform_captcha<R:Runtime>(app:tauri::AppHandle<R>,client:State<'_,Client>,action:Option<String>)->Result<Value,String>{
 let _operation=client.operation.lock().await;let result=solve_captcha(&app,&client,action.as_deref().unwrap_or("login")).await;let mut engine=client.engine.lock().await;finish(&app,&mut engine,result).await
}
async fn solve_captcha<R:Runtime>(app:&tauri::AppHandle<R>,client:&Client,action:&str)->Result<Value,String>{
 let url={let mut engine=client.engine.lock().await;busy(app,&mut engine);engine.captcha_url(action).await?};
 let (sender,receiver)=tokio::sync::oneshot::channel::<Value>();let sender=Arc::new(std::sync::Mutex::new(Some(sender)));let callback=sender.clone();
 let label=format!("antauth-captcha-{}",uuid::Uuid::new_v4());let target=url::Url::parse(&url).map_err(|_|"安全验证来源无效。")?;let origin=target.origin();let target_path=target.path().to_owned();
 let window=tauri::WebviewWindowBuilder::new(app,&label,tauri::WebviewUrl::External(url.parse().map_err(|_|"安全验证来源无效。")?))
  .title("安全验证").inner_size(430.,460.).incognito(true)
  .initialization_script("Object.defineProperty(window,'AntAuthCaptcha',{value:Object.freeze({postMessage(value){if(typeof value==='string'&&value.length<12000)location.href='antauth-captcha://complete#'+encodeURIComponent(value);}})});")
  .on_navigation(move|url|{
   if url.scheme()=="antauth-captcha"&&url.host_str()==Some("complete"){
    if let Some(raw)=url.fragment(){if raw.len()<=36000{let encoded=format!("value={raw}");if let Some((_,decoded))=url::form_urlencoded::parse(encoded.as_bytes()).next(){if let Ok(value)=serde_json::from_str::<Value>(&decoded){if let Some(sender)=callback.lock().unwrap().take(){let _=sender.send(value);}}}}}false
   }else{url.origin()==origin&&url.path()==target_path}
  }).build().map_err(|_|"无法打开安全验证窗口。")?;
 window.on_window_event(move|event|{if matches!(event,tauri::WindowEvent::Destroyed){sender.lock().unwrap().take();}});
 let result=tokio::time::timeout(std::time::Duration::from_secs(180),receiver).await;let _=window.close();
 let mut engine=client.engine.lock().await;match result{Ok(Ok(proof))=>engine.captcha_result(proof,action),_=>Err("cancelled".into())}
}
pub fn init<R:Runtime>(configuration:Configuration)->TauriPlugin<R>{
 Builder::new("antauth")
 .invoke_handler(tauri::generate_handler![get_state,start,act,cancel,restore,refresh,get_user_info,revoke_session,sign_out,perform_passkey,perform_captcha,request,open_agreement])
 .setup(move|app,_|{
  let directory=app.path().app_data_dir()?.join("antauth");let cancel=Arc::new(AtomicBool::new(false));
  let engine=AuthEngine::new(configuration.clone(),directory,cancel.clone()).map_err(std::io::Error::other)?;
  app.manage(Client{engine:Mutex::new(engine),operation:Mutex::new(()),cancel});Ok(())
 }).build()
}
