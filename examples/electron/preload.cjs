const {contextBridge,ipcRenderer}=require('electron');
const methods=['getState','start','act','cancel','restore','refresh','getUserInfo','revokeSession','signOut','performPasskey','performCaptcha','request','openAgreement'];
const bridge=Object.fromEntries(methods.map(method=>[method,(...args)=>ipcRenderer.invoke('antauth:'+method,...args)]));
bridge.subscribe=listener=>{const handler=(_event,state)=>listener(state);ipcRenderer.on('antauth:state',handler);return()=>ipcRenderer.removeListener('antauth:state',handler);};
contextBridge.exposeInMainWorld('antauth',Object.freeze(bridge));
