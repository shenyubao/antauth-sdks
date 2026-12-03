const fs=require('node:fs');const path=require('node:path');
const suffix=process.platform==='darwin'?`darwin-${process.arch}`:process.platform==='win32'?`win32-${process.arch}-msvc`:null;
if(!suffix)throw new Error('browser_passkey_required');
module.exports=require(path.join(__dirname,`antauth-desktop-passkey.${suffix}.node`));
