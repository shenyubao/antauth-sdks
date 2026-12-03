fn main(){
 let path=std::path::Path::new("../auth.config.json");let example=std::path::Path::new("../auth.config.example.json");
 println!("cargo:rerun-if-changed=../auth.config.json");println!("cargo:rerun-if-changed=../auth.config.example.json");
 std::fs::copy(if path.exists(){path}else{example},std::path::PathBuf::from(std::env::var("OUT_DIR").unwrap()).join("auth.config.json")).expect("public configuration");tauri_build::build();
}
