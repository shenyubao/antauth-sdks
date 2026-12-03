import { randomUUID } from "node:crypto";
import { mkdir, readFile, open, rename, unlink } from "node:fs/promises";
import { join } from "node:path";

export interface SecureEncryption {
  isAsyncEncryptionAvailable(): Promise<boolean>;
  encryptStringAsync(value: string): Promise<Buffer>;
  decryptStringAsync(value: Buffer): Promise<{result:string;shouldReEncrypt:boolean}>;
  getSelectedStorageBackend?(): string;
}
/** The host must acquire Electron's OS-backed single-instance lock before constructing this store. */
export class EncryptedSessionStore {
  private file: string;
  constructor(private directory:string, private encryption:SecureEncryption, namespace:string) {
    if(!/^[a-f0-9]{64}$/.test(namespace)) throw new Error("Invalid store namespace");
    this.file=join(directory,namespace+".session");
  }
  private async ready(){
    if(!await this.encryption.isAsyncEncryptionAvailable()) throw new Error("secure_storage_unavailable");
    if(process.platform==="linux" && ["basic_text","unknown",undefined].includes(this.encryption.getSelectedStorageBackend?.()))
      throw new Error("secure_storage_unavailable");
    await mkdir(this.directory,{recursive:true,mode:0o700});
  }
  async read<T>():Promise<T|null>{
    await this.ready();
    let raw:Buffer;
    try{raw=await readFile(this.file);}catch(error){if((error as NodeJS.ErrnoException).code==="ENOENT")return null;throw error;}
    const result=await this.encryption.decryptStringAsync(raw);
    const value=JSON.parse(result.result) as T;
    if(result.shouldReEncrypt) await this.write(value);
    return value;
  }
  async write(value:unknown){
    await this.ready();
    const encrypted=await this.encryption.encryptStringAsync(JSON.stringify(value));
    const temporary=this.file+"."+randomUUID()+".tmp";
    try{
      const descriptor=await open(temporary,"wx",0o600);
      try{await descriptor.writeFile(encrypted);await descriptor.sync();}finally{await descriptor.close();}
      await rename(temporary,this.file);
      if(process.platform!=="win32") {const dir=await open(this.directory,"r");try{await dir.sync();}finally{await dir.close();}}
    }finally{await unlink(temporary).catch(()=>{});}
  }
  async clear(){await unlink(this.file).catch(error=>{if(error.code!=="ENOENT")throw error;});}
}
