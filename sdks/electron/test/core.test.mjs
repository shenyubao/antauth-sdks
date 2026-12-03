import {test} from 'node:test';import assert from 'node:assert/strict';
import {createServer} from 'node:http';import {mkdtemp,readFile,rm,readdir} from 'node:fs/promises';import {tmpdir} from 'node:os';import {join} from 'node:path';
import {generateKeyPairSync,createHash,sign,randomBytes,createCipheriv,createDecipheriv} from 'node:crypto';
import {AntAuthClient,Loopback,EncryptedSessionStore} from '../dist/index.js';
function encryption(){const key=randomBytes(32);return {isAsyncEncryptionAvailable:async()=>true,getSelectedStorageBackend:()=> 'gnome_libsecret',encryptStringAsync:async value=>{const iv=randomBytes(12),cipher=createCipheriv('aes-256-gcm',key,iv);return Buffer.concat([iv,cipher.update(value),cipher.final(),cipher.getAuthTag()]);},decryptStringAsync:async value=>{const cipher=createDecipheriv('aes-256-gcm',key,value.subarray(0,12));cipher.setAuthTag(value.subarray(-16));return {result:Buffer.concat([cipher.update(value.subarray(12,-16)),cipher.final()]).toString(),shouldReEncrypt:false};}};}
test('handoff listener accepts sequential receipts and rejects old or duplicate callback fields',async()=>{
 const listener=await new Loopback().listen('http://127.0.0.1:5189/callback','state','https://issuer.test','handoff');
 const post=body=>fetch(listener.uri,{method:'POST',headers:{Origin:new URL(listener.uri).origin,'Content-Type':'application/x-www-form-urlencoded'},body});
 try{
  const first=listener.wait(5000,'first');assert.equal((await post('handoff_id=first&state=wrong&receipt=unused')).status,400);
  assert.equal((await post('handoff_id=first&state=state&receipt=one')).status,200);assert.equal((await first).receipt,'one');
  const second=listener.wait(5000,'second');assert.equal((await post('handoff_id=first&state=state&receipt=one')).status,400);
  assert.equal((await post('handoff_id=second&state=state&state=state&receipt=two')).status,400);
  assert.equal((await post('handoff_id=second&state=state&receipt=two')).status,200);assert.equal((await second).receipt,'two');
 }finally{listener.close();}
});
for(const shortLived of [false,true])test(shortLived?'custom scopes allow short-lived login without a refresh token and expose the granted scope':'native transaction exchanges once, validates identity, rotates and keeps credentials out of public state',async()=>{
 const directory=await mkdtemp(join(tmpdir(),'antauth-electron-'));let create,revision=1,refresh='refresh-1',rotations=0,exchanges=0;const opened=[];
 const {privateKey,publicKey}=generateKeyPairSync('rsa',{modulusLength:2048});const jwk={...publicKey.export({format:'jwk'}),kid:'key',use:'sig',alg:'RS256'};
 const server=createServer(async(req,res)=>{
  let raw='';for await(const chunk of req)raw+=chunk;
  const json=value=>{res.setHeader('Content-Type','application/json');res.end(JSON.stringify(value));};
  const step=type=>({transaction_id:'tx',expires_at:'2030-01-01T00:00:00Z',revision,step:{id:'step',type,revision,expires_at:'2030-01-01T00:00:00Z',allowed_actions:type==='login'?['password.login','cancel']:['consent.approve','cancel'],data:{context:{}}}});
  if(req.url.endsWith('/.well-known/openid-configuration'))return json({issuer,authorization_endpoint:issuer+'/authorize',token_endpoint:issuer+'/token',userinfo_endpoint:issuer+'/userinfo',jwks_uri:issuer+'/jwks',revocation_endpoint:issuer+'/revoke',end_session_endpoint:issuer+'/logout',id_token_signing_alg_values_supported:['RS256']});
  if(req.url.endsWith('/jwks'))return json({keys:[jwk]});
  if(req.url.endsWith('/userinfo'))return json({sub:'user',name:'Test'});
  if(req.url.endsWith('/revoke')){res.end('');return;}
  if(req.url.endsWith('/token')){
   const body=new URLSearchParams(raw);const rotating=body.get('grant_type')==='refresh_token';
   if(rotating){assert.equal(body.get('refresh_token'),refresh);refresh='refresh-'+(++rotations+1);}else{exchanges++;assert.equal(body.get('redirect_uri'),create.redirect_uri);}
   const access='access-'+rotations;const seconds=Math.floor(Date.now()/1000);const claims={iss:issuer,aud:'client',sub:'user',sid:'session',iat:seconds,exp:seconds+600,at_hash:createHash('sha256').update(access).digest().subarray(0,16).toString('base64url'),...rotating?{}:{nonce:create.nonce}};
   const unsigned=Buffer.from(JSON.stringify({alg:'RS256',kid:'key'})).toString('base64url')+'.'+Buffer.from(JSON.stringify(claims)).toString('base64url');
   return json({token_type:'Bearer',access_token:access,...shortLived?{}:{refresh_token:refresh},id_token:unsigned+'.'+sign('RSA-SHA256',Buffer.from(unsigned),privateKey).toString('base64url'),expires_in:600,scope:shortLived?'openid orders:read':'openid profile offline_access'});
  }
  if(req.url.endsWith('/transactions')){create=JSON.parse(raw);assert.equal(create.scope,shortLived?'openid phone orders:read':'openid profile email offline_access');return json({...step('login'),transaction_token:'transaction-secret'});}
  if(req.url.endsWith('/actions')){assert.equal(req.headers.authorization,'Bearer transaction-secret');const body=JSON.parse(raw);assert.equal(body.expected_revision,revision);revision++;if(body.action==='password.login')return json(step('consent'));return json({...step('complete'),authorization_response:{code:'once-code',state:create.state,iss:issuer,redirect_uri:create.redirect_uri}});}
  res.statusCode=404;res.end();
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const origin='http://127.0.0.1:'+server.address().port,issuer=origin+'/oidc/client';
 const client=new AntAuthClient({issuer,clientId:'client',authorizationOrigin:origin,redirectUri:'http://127.0.0.1:5189/callback',nativeClientId:'test',...shortLived?{scope:'  openid   phone orders:read phone  '}:{},apis:{orders:'https://api.example.test'}}, {singleInstanceLock:true,dataDirectory:directory,encryption:encryption(),openExternal:async url=>{opened.push(url);}});
 try{
  await client.start();await client.act('password.login',{identifier:'test',password:'never-return-password'});await client.act('consent.approve',{approve:true});
  const state=await client.getState();assert.equal(state.status,'authenticated');assert.equal(state.session.sub,'user');assert.equal(state.session.scope,shortLived?'openid orders:read':'openid profile offline_access');assert.equal(exchanges,1);
  assert.doesNotMatch(JSON.stringify(state),/transaction-secret|refresh-1|access-0|once-code|never-return-password/);
  const files=await readdir(join(directory,'antauth'));const bytes=await readFile(join(directory,'antauth',files.find(value=>value.endsWith('.session'))));assert.equal(bytes.includes(Buffer.from('refresh-1')),false);
  await assert.rejects(client.request('orders','https://untrusted.test/'),error=>error.code==='api_not_allowed');
  await assert.rejects(client.request('orders','//untrusted.test/'),error=>error.code==='api_not_allowed');
  await assert.rejects(client.request('orders','/v1/orders',{headers:{Authorization:'untrusted'}}),error=>error.code==='api_not_allowed');
  const fetchOriginal=globalThis.fetch;globalThis.fetch=async(url,options)=>{if(String(url).startsWith('https://api.example.test/')){assert.equal(options.headers.get('Authorization'),'Bearer access-0');assert.equal(options.redirect,'error');return new Response('{"items":[]}',{status:200});}return fetchOriginal(url,options);};
  try{assert.deepEqual(await client.request('orders','/v1/orders'),{status:200,data:{items:[]}});}finally{globalThis.fetch=fetchOriginal;}
  if(shortLived){await assert.rejects(client.refresh(),error=>error.code==='reauthentication_required');assert.equal(rotations,0);}else{await client.refresh();assert.equal(rotations,1);}await client.signOut();assert.equal(new URL(opened[0]).searchParams.has('post_logout_redirect_uri'),false);assert.equal((await client.getState()).error.code,'browser_logout_unconfirmed');
  assert.deepEqual(await client.revokeSession(),{serverRevoked:true});assert.equal((await client.getState()).status,'signed_out');
 }finally{client.dispose();await new Promise(resolve=>server.close(resolve));await rm(directory,{recursive:true,force:true});}
});
test('configuration invalidation performs one refresh and stops, without replaying the action',async()=>{
 const directory=await mkdtemp(join(tmpdir(),'antauth-invalidated-'));let reads=0,actions=0;
 const server=createServer(async(req,res)=>{let raw='';for await(const chunk of req)raw+=chunk;res.setHeader('Content-Type','application/json');
  if(req.url.endsWith('/.well-known/openid-configuration')){res.end(JSON.stringify({issuer,authorization_endpoint:issuer+'/authorize',token_endpoint:issuer+'/token',userinfo_endpoint:issuer+'/userinfo',jwks_uri:issuer+'/jwks',revocation_endpoint:issuer+'/revoke'}));return;}
  if(req.url.endsWith('/transactions')){res.end(JSON.stringify({transaction_id:'tx',transaction_token:'private',revision:1,expires_at:'2030-01-01Z',step:{id:'one',type:'login',revision:1,expires_at:'2030-01-01Z',allowed_actions:['password.login'],data:{}}}));return;}
  if(req.method==='POST')actions++;else reads++;res.statusCode=409;res.end('{}');
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const origin='http://127.0.0.1:'+server.address().port,issuer=origin+'/oidc/client';
 const client=new AntAuthClient({issuer,clientId:'client',authorizationOrigin:origin,redirectUri:'http://127.0.0.1:5189/callback'}, {singleInstanceLock:true,dataDirectory:directory,encryption:encryption(),openExternal:async()=>{}});
 try{await client.start();await assert.rejects(client.act('password.login',{identifier:'test',password:'unused'}),error=>error.code==='transaction_invalidated');assert.equal(reads,1);assert.equal(actions,1);assert.equal((await client.getState()).status,'signed_out');}
 finally{client.dispose();await new Promise(resolve=>server.close(resolve));await rm(directory,{recursive:true,force:true});}
});
test('process interruption during refresh quarantines the old persisted state',async()=>{
 const directory=await mkdtemp(join(tmpdir(),'antauth-interrupted-')),secure=encryption(),issuer='https://issuer.test/oidc/quarantine';
 const namespace=createHash('sha256').update(issuer+'\0quarantine').digest('hex');const store=new EncryptedSessionStore(join(directory,'antauth'),secure,namespace);
 await store.write({version:1,issuer,clientId:'quarantine',phase:'refreshing'});
 const client=new AntAuthClient({issuer,clientId:'quarantine',authorizationOrigin:'https://issuer.test',redirectUri:'http://127.0.0.1:5189/callback'},{singleInstanceLock:true,dataDirectory:directory,encryption:secure,openExternal:async()=>{}});
 try{await assert.rejects(client.restore(),error=>error.code==='reauthentication_required');assert.equal(await store.read(),null);}
 finally{client.dispose();await rm(directory,{recursive:true,force:true});}
});
test('SMS auto-registration keeps the OTP receipt across its separate registration CAPTCHA',async()=>{
 const directory=await mkdtemp(join(tmpdir(),'antauth-sms-'));let revision=1,requests=0,logins=0,solved=0;
 const server=createServer(async(req,res)=>{let raw='';for await(const part of req)raw+=part;res.setHeader('Content-Type','application/json');
  const view=result=>({transaction_id:'tx',revision,expires_at:'2030-01-01Z',step:{id:'sms',type:'login',revision,expires_at:'2030-01-01Z',allowed_actions:['sms.request','sms.login','captcha.challenge','cancel'],data:{context:{captcha:{actions:[]}},result}}});
  if(req.url.endsWith('/.well-known/openid-configuration')){res.end(JSON.stringify({issuer,authorization_endpoint:issuer+'/authorize',token_endpoint:issuer+'/token',userinfo_endpoint:issuer+'/userinfo',jwks_uri:issuer+'/jwks',revocation_endpoint:issuer+'/revoke'}));return;}
  if(req.url.endsWith('/transactions')){res.end(JSON.stringify({...view({}),transaction_token:'private'}));return;}
  const body=JSON.parse(raw);assert.equal(body.expected_revision,revision++);
  if(body.action==='sms.request'){requests++;res.end(JSON.stringify(view({challenge_id:'sms-receipt',status:'sent'})));return;}
  if(body.action==='captcha.challenge'){assert.equal(body.input.action,'register');res.end(JSON.stringify(view({challenge_id:'captcha-receipt',challenge_url:origin+'/native/captcha#ticket=one'})));return;}
  if(body.action==='sms.login'){
   logins++;assert.equal(body.input.challenge_id,'sms-receipt');assert.equal(body.input.verification_code,'123456');
   if(logins===1){res.end(JSON.stringify(view({registration_captcha_required:true})));return;}
   assert.equal(body.input.registration_captcha_challenge_id,'captcha-receipt');assert.equal(body.input.registration_captcha_token,'captcha-proof');assert.equal(body.input.captcha_token,undefined);res.end(JSON.stringify(view({message:'continued'})));return;
  }res.statusCode=400;res.end('{}');
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const origin='http://127.0.0.1:'+server.address().port,issuer=origin+'/oidc/client';
 const client=new AntAuthClient({issuer,clientId:'client',authorizationOrigin:origin,redirectUri:'http://127.0.0.1:5189/callback'}, {singleInstanceLock:true,dataDirectory:directory,encryption:encryption(),openExternal:async()=>{},captcha:async()=>{solved++;return {challenge_id:'captcha-receipt',token:'captcha-proof'};}});
 try{await client.start();await client.act('sms.request',{request_id:'request',phone:'+8613800000000',purpose:'login',issued_at:new Date().toISOString()});await client.act('sms.login',{verification_code:'123456'});assert.equal(requests,1);assert.equal(logins,2);assert.equal(solved,1);assert.doesNotMatch(JSON.stringify(await client.getState()),/123456|captcha-proof|captcha#ticket/);}
 finally{client.dispose();await new Promise(resolve=>server.close(resolve));await rm(directory,{recursive:true,force:true});}
});

test('expired short-lived persisted login is cleared so a new login is possible',async()=>{
 const directory=await mkdtemp(join(tmpdir(),'antauth-expired-')),secure=encryption(),issuer='https://issuer.test/oidc/expired';
 const namespace=createHash('sha256').update(issuer+'\0expired').digest('hex');const store=new EncryptedSessionStore(join(directory,'antauth'),secure,namespace);
 await store.write({version:1,issuer,clientId:'expired',phase:'ready',tokens:{access_token:'private-expired',scope:'openid phone'},expiresAt:Date.now()-1000});
 const client=new AntAuthClient({issuer,clientId:'expired',authorizationOrigin:'https://issuer.test',redirectUri:'http://127.0.0.1:5189/callback'},{singleInstanceLock:true,dataDirectory:directory,encryption:secure,openExternal:async()=>{}});
 try{await assert.rejects(client.restore(),error=>error.code==='reauthentication_required');assert.equal(await store.read(),null);assert.equal((await client.getState()).status,'signed_out');}
 finally{client.dispose();await rm(directory,{recursive:true,force:true});}
});
