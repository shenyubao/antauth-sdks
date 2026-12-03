import {test,expect} from '@playwright/test';
import {createServer,type Server} from 'node:http';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {resolve,extname,sep} from 'node:path';
let server:Server,origin:string;
const directory=fileURLToPath(new URL('../../../examples/electron/dist/',import.meta.url));
test.beforeAll(async()=>{
 server=createServer(async(request,response)=>{
  const file=resolve(directory,'.'+new URL(request.url||'/', 'http://example.test').pathname.replace(/^\/$/,'/index.html'));
  if(!file.startsWith(directory.replace(/\/$/,'')+sep)){response.writeHead(404).end();return;}
  try{const body=await readFile(file);response.setHeader('Content-Type',extname(file)==='.js'?'application/javascript':extname(file)==='.css'?'text/css':'text/html');response.end(body);}catch{response.writeHead(404).end();}
 });await new Promise<void>(done=>server.listen(0,'127.0.0.1',done));origin='http://127.0.0.1:'+(server.address() as any).port;
});
test.afterAll(async()=>{await new Promise<void>(done=>server.close(()=>done()));});
for(const width of [390,1280])test(`native authentication UI is usable at ${width}px with dark branding and keyboard`,async({page})=>{
 await page.setViewportSize({width,height:844});
 await page.addInitScript(()=>{
  const state={status:'authenticating',busy:false,step:{type:'login',id:'one',revision:1,expires_at:'2030-01-01T00:00:00Z',allowed_actions:['password.login','browser.start','cancel'],data:{context:{branding:{brand_name:'集成验证',theme:'dark',accent:'blue',terms:[]},home_realm_enabled:true,password_min_length:12}}}};
  const idle=async()=>state;
  (window as any).antauth={getState:idle,subscribe:(listener:any)=>{listener(state);return()=>{};},start:idle,act:idle,cancel:idle,restore:idle,refresh:idle,getUserInfo:idle,revokeSession:async()=>({serverRevoked:true}),signOut:idle,performPasskey:idle,performCaptcha:idle};
 });
 await page.goto(origin);await expect(page.getByRole('heading',{name:'登录账户'})).toBeVisible();
 await expect(page.getByLabel('用户名、邮箱或手机号')).toBeVisible();await expect(page.getByRole('button',{name:'通过企业邮箱登录'})).toBeVisible();
 await page.getByLabel('用户名、邮箱或手机号').focus();await page.keyboard.press('Tab');await expect(page.getByLabel('密码',{exact:true})).toBeFocused();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
 expect(await page.locator('.antauth-panel').evaluate(element=>getComputedStyle(element).backgroundColor)).toBe('rgb(31, 31, 31)');
});
