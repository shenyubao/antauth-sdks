use napi::bindgen_prelude::*;
use napi_derive::napi;
use antauth_desktop_passkey::{ParentWindow,perform};
fn parent(handle:Buffer)->Result<ParentWindow>{
    let raw:[u8;std::mem::size_of::<usize>()]=handle.as_ref().try_into().map_err(|_|Error::from_reason("invalid_window"))?;
    Ok(ParentWindow{handle:usize::from_ne_bytes(raw),is_ns_view:cfg!(target_os="macos")})
}
#[napi]
pub async fn get(options:String,handle:Buffer)->Result<String>{
    let parent=parent(handle)?;let value=serde_json::from_str(&options).map_err(|_|Error::from_reason("invalid_options"))?;
    perform(value,parent,false).await.map(|value|value.to_string()).map_err(Error::from_reason)
}
#[napi]
pub async fn create(options:String,handle:Buffer)->Result<String>{
    let parent=parent(handle)?;let value=serde_json::from_str(&options).map_err(|_|Error::from_reason("invalid_options"))?;
    perform(value,parent,true).await.map(|value|value.to_string()).map_err(Error::from_reason)
}
#[napi]
pub fn cancel(){antauth_desktop_passkey::cancel();}
