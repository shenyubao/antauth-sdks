use aes_gcm::{Aes256Gcm,KeyInit,aead::Aead};
use base64::{Engine,engine::general_purpose::URL_SAFE_NO_PAD};
use rand::RngCore;
use serde_json::Value;
use std::{fs::{self,File,OpenOptions},io::Write,path::PathBuf};
use fs2::FileExt;

pub struct SecureStore {directory:PathBuf,path:PathBuf,key:[u8;32],_lock:File}
impl SecureStore {
 pub fn new(directory:PathBuf,namespace:&str)->Result<Self,String>{
  fs::create_dir_all(&directory).map_err(|_|"secure_storage_unavailable")?;
  #[cfg(unix)] {use std::os::unix::fs::PermissionsExt;fs::set_permissions(&directory,fs::Permissions::from_mode(0o700)).map_err(|_|"secure_storage_unavailable")?;}
  let lock=OpenOptions::new().create(true).write(true).truncate(false).open(directory.join(format!("{namespace}.lock"))).map_err(|_|"secure_storage_unavailable")?;
  lock.try_lock_exclusive().map_err(|_|"session_in_use")?;
  let entry=keyring::Entry::new("cn.qianhome.antauth",namespace).map_err(|_|"secure_storage_unavailable")?;
  let key=match entry.get_password(){Ok(value)=>URL_SAFE_NO_PAD.decode(value).map_err(|_|"secure_storage_unavailable")?.try_into().map_err(|_|"secure_storage_unavailable")?,Err(keyring::Error::NoEntry)=>{let mut key=[0u8;32];rand::thread_rng().fill_bytes(&mut key);entry.set_password(&URL_SAFE_NO_PAD.encode(key)).map_err(|_|"secure_storage_unavailable")?;key},Err(_)=>return Err("secure_storage_unavailable".into())};
  Ok(Self{path:directory.join(format!("{namespace}.session")),directory,key,_lock:lock})
 }
 pub fn read(&self)->Result<Option<Value>,String>{
  let bytes=match fs::read(&self.path){Ok(value)=>value,Err(error) if error.kind()==std::io::ErrorKind::NotFound=>return Ok(None),Err(_)=>return Err("secure_storage_unavailable".into())};
  if bytes.len()<12{return Err("invalid_session".into());}let cipher=Aes256Gcm::new_from_slice(&self.key).map_err(|_|"invalid_session")?;
  let clear=cipher.decrypt((&bytes[..12]).into(),&bytes[12..]).map_err(|_|"invalid_session")?;
  serde_json::from_slice(&clear).map(Some).map_err(|_|"invalid_session".into())
 }
 pub fn write(&self,value:&Value)->Result<(),String>{
  let mut nonce=[0u8;12];rand::thread_rng().fill_bytes(&mut nonce);let cipher=Aes256Gcm::new_from_slice(&self.key).map_err(|_|"secure_storage_unavailable")?;
  let encrypted=cipher.encrypt((&nonce).into(),value.to_string().as_bytes()).map_err(|_|"secure_storage_unavailable")?;
  let temporary=self.path.with_extension(format!("{}.tmp",uuid::Uuid::new_v4()));
  let result=(||{let mut options=OpenOptions::new();options.create_new(true).write(true);#[cfg(unix)]{use std::os::unix::fs::OpenOptionsExt;options.mode(0o600);}let mut file=options.open(&temporary)?;file.write_all(&nonce)?;file.write_all(&encrypted)?;file.sync_all()?;fs::rename(&temporary,&self.path)?;#[cfg(unix)]File::open(&self.directory)?.sync_all()?;Ok::<(),std::io::Error>(())})();
  let _=fs::remove_file(temporary);result.map_err(|_|"secure_storage_unavailable".into())
 }
 pub fn clear(&self)->Result<(),String>{match fs::remove_file(&self.path){Ok(())=>Ok(()),Err(error) if error.kind()==std::io::ErrorKind::NotFound=>Ok(()),Err(_)=>Err("secure_storage_unavailable".into())}}
}
