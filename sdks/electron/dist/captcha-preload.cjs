const {contextBridge,ipcRenderer}=require('electron');
const channel=process.argv.find(value=>value.startsWith('--antauth-captcha-channel='))?.slice('--antauth-captcha-channel='.length);
if(channel)contextBridge.exposeInMainWorld('AntAuthCaptcha',Object.freeze({postMessage(value){if(typeof value==='string'&&value.length<=12000)ipcRenderer.send(channel,value);}}));
