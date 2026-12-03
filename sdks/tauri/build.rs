const COMMANDS:&[&str]=&["get_state","start","act","cancel","restore","refresh","get_user_info","revoke_session","sign_out","perform_passkey","perform_captcha","request","open_agreement"];
fn main(){tauri_plugin::Builder::new(COMMANDS).build();}
