import {app,BrowserWindow,protocol,net,dialog} from 'electron';
import {readFileSync} from 'node:fs';import {fileURLToPath,pathToFileURL} from 'node:url';import {resolve,dirname,sep} from 'node:path';
import {createElectronClient,registerAuthIPC} from '@antauth/electron/host';
const directory=dirname(fileURLToPath(import.meta.url));
protocol.registerSchemesAsPrivileged([{scheme:'antauth-app',privileges:{standard:true,secure:true,supportFetchAPI:true}}]);
const locked=app.requestSingleInstanceLock();if(!locked)app.quit();
else app.whenReady().then(async()=>{
  protocol.handle('antauth-app',request=>{const path=resolve(directory,'dist','.'+new URL(request.url).pathname);if(!path.startsWith(resolve(directory,'dist')+sep))return new Response('Not found',{status:404});return net.fetch(pathToFileURL(path).href);});
  const window=new BrowserWindow({width:540,height:820,minWidth:360,minHeight:600,webPreferences:{preload:resolve(directory,'preload.cjs'),sandbox:true,nodeIntegration:false,contextIsolation:true}});
  window.webContents.setWindowOpenHandler(()=>({action:'deny'}));window.webContents.on('will-navigate',event=>event.preventDefault());
  try{
    const config=JSON.parse(readFileSync(resolve(directory,'auth.config.json'),'utf8'));
    const client=createElectronClient(config,window,locked);const dispose=registerAuthIPC(client,window,'antauth-app://bundle/index.html');window.once('closed',dispose);
    await window.loadURL('antauth-app://bundle/index.html');
  }catch{dialog.showErrorBox('需要配置 AntAuth','请复制 auth.config.example.json 为 auth.config.json，填入真实公开配置，并先构建本地 SDK。');app.quit();}
});
app.on('window-all-closed',()=>app.quit());
