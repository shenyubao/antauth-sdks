#![cfg_attr(not(debug_assertions),windows_subsystem="windows")]
fn main(){
 let configuration:tauri_plugin_antauth::Configuration=serde_json::from_str(include_str!(concat!(env!("OUT_DIR"),"/auth.config.json"))).expect("invalid public configuration");
 tauri::Builder::default().plugin(tauri_plugin_antauth::init(configuration)).run(tauri::generate_context!()).expect("AntAuth example startup failed");
}
