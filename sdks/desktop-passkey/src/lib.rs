//! Native desktop authenticator adapter. No networking, persistence or UI framework dependency.
use serde_json::Value;

#[derive(Clone, Copy)]
pub struct ParentWindow { pub handle: usize, pub is_ns_view: bool }
unsafe impl Send for ParentWindow {}

pub fn supported() -> bool { cfg!(any(target_os="macos", target_os="windows")) }
pub async fn perform(options: Value, parent: ParentWindow, registration: bool) -> Result<Value, String> {
    if parent.handle == 0 || options.get("challenge").and_then(Value::as_str).filter(|v|!v.is_empty()).is_none() { return Err("invalid_options".into()); }
    #[cfg(target_os="macos")]
    { macos::perform(options, parent, registration).await }
    #[cfg(target_os="windows")]
    { windows::perform(options, parent, registration) }
    #[cfg(not(any(target_os="macos",target_os="windows")))]
    { let _=(options,parent,registration); Err("browser_passkey_required".into()) }
}
pub fn cancel() {
    #[cfg(target_os="macos")] unsafe { macos::antauth_passkey_cancel(); }
    #[cfg(target_os="windows")] windows::cancel();
}

#[cfg(target_os="macos")]
mod macos {
    use super::*;
    use std::ffi::{c_char,c_void,CStr,CString};
    use futures_channel::oneshot;
    unsafe extern "C" {
        fn antauth_passkey_perform(options:*const c_char,parent:*mut c_void,is_view:bool,registration:bool,context:*mut c_void,complete:extern "C" fn(*mut c_void,*const c_char,*const c_char));
        pub fn antauth_passkey_cancel();
    }
    extern "C" fn complete(context:*mut c_void,value:*const c_char,error:*const c_char) {
        // The Objective-C adapter completes each retained operation exactly once.
        let sender=unsafe{Box::from_raw(context as *mut oneshot::Sender<Result<Value,String>>)};
        let result=if !error.is_null(){Err(unsafe{CStr::from_ptr(error)}.to_string_lossy().into_owned())}
            else if value.is_null(){Err("invalid_response".into())}
            else{serde_json::from_slice(unsafe{CStr::from_ptr(value)}.to_bytes()).map_err(|_|"invalid_response".into())};
        let _=sender.send(result);
    }
    pub async fn perform(options:Value,parent:ParentWindow,registration:bool)->Result<Value,String>{
        let raw=CString::new(options.to_string()).map_err(|_|"invalid_options")?;
        let (sender,receiver)=oneshot::channel();
        let context=Box::into_raw(Box::new(sender)) as *mut c_void;
        unsafe{antauth_passkey_perform(raw.as_ptr(),parent.handle as *mut c_void,parent.is_ns_view,registration,context,complete);}
        receiver.await.map_err(|_|"cancelled".to_string())?
    }
}

#[cfg(target_os="windows")]
mod windows;
