/** Explicit SDK distribution build; intentionally excluded from the normal product build. */
import {spawnSync} from 'node:child_process';
import {mkdirSync,existsSync,readFileSync,writeFileSync,copyFileSync,readdirSync,statSync} from 'node:fs';
import {resolve,join,basename,dirname,delimiter} from 'node:path';
import {fileURLToPath} from 'node:url';
import {homedir} from 'node:os';
import {createHash} from 'node:crypto';
const root=resolve(fileURLToPath(new URL('..',import.meta.url)));
const output=join(root,'dist/native-sdks');mkdirSync(output,{recursive:true});
const environment={...process.env,PATH:join(homedir(),'.cargo/bin')+delimiter+process.env.PATH};
const npmCLI=[process.env.npm_execpath,join(dirname(process.execPath),'node_modules/npm/bin/npm-cli.js'),join(dirname(process.execPath),'../lib/node_modules/npm/bin/npm-cli.js')].find(value=>value&&value.endsWith('npm-cli.js')&&existsSync(value));
const skipRust=process.argv.includes('--skip-rust');
const nativeHost=process.platform==='darwin'||process.platform==='win32';
const run=(command,args,cwd,quiet=false)=>{if(command==='npm'&&npmCLI){command=process.execPath;args=[npmCLI,...args];}else if(command==='npm'&&process.platform==='win32')throw new Error('Cannot locate npm-cli.js next to Node.js');const result=spawnSync(command,args,{cwd,env:environment,encoding:'utf8',maxBuffer:16*1024*1024});if(result.stdout&&!quiet)process.stdout.write(result.stdout);if(result.stderr)process.stderr.write(result.stderr);if(result.error||result.status!==0)throw new Error(`${command} failed in ${basename(cwd)}`);return result.stdout;};
const packages=[];
for(const name of ['contracts','electron','react-ui','tauri','desktop-passkey-node','react-native']){
 const directory=join(root,'sdks',name);if(!existsSync(join(directory,'package.json')))continue;
 const manifest=JSON.parse(readFileSync(join(directory,'package.json'),'utf8'));
 if(manifest.scripts?.build&&!(name==='desktop-passkey-node'&&(skipRust||!nativeHost))){
  if(!existsSync(join(directory,'node_modules')))run('npm',['install','--ignore-scripts','--no-audit','--no-fund'],directory);
  run('npm',['run','build'],directory);
 }
 if((skipRust||!nativeHost)&&name==='desktop-passkey-node')continue;
 const packed=run('npm',['pack','--json','--pack-destination',output],directory,true);const match=packed.match(/\[\s*\{[\s\S]*\}\s*\]/);
 if(!match)throw new Error('npm pack did not return a package manifest');
 for(const entry of JSON.parse(match[0])){const cached=entry.files?.find(value=>/(^|\/)(node_modules|target|\.build|build|\.gradle|\.swiftpm|\.types|\.kotlin|\.cxx|\.git|DerivedData|xcuserdata|Pods|test-results|playwright-report|local\.properties)(\/|$)/.test(value.path));if(cached)throw new Error(`Package contains generated cache: ${cached.path}`);packages.push({name:manifest.name,version:manifest.version,file:entry.filename,sha256:createHash('sha256').update(readFileSync(join(output,entry.filename))).digest('hex')});process.stdout.write(`Packed ${manifest.name}@${manifest.version}: ${entry.filename}\n`);}
}
if(!skipRust){
 run('cargo',['check','--locked','--manifest-path',join(root,'sdks/tauri/Cargo.toml')],root);
 run('cargo',['package','--allow-dirty','--no-verify','--manifest-path',join(root,'sdks/desktop-passkey/Cargo.toml')],root);
 const crate=join(root,'sdks/desktop-passkey/target/package/antauth-desktop-passkey-0.1.0.crate');if(existsSync(crate)){copyFileSync(crate,join(output,basename(crate)));packages.push({name:'antauth-desktop-passkey',version:'0.1.0',file:basename(crate),sha256:createHash('sha256').update(readFileSync(crate)).digest('hex')});}
}
for(const module of ['antauth','appauth']){
 const directory=join(root,'sdks/android',module,'build/outputs/aar');if(!existsSync(directory))continue;
 for(const name of readdirSync(directory).filter(value=>value.endsWith('release.aar'))){const file=`antauth-${module}-0.1.0.aar`;copyFileSync(join(directory,name),join(output,file));packages.push({name:`android-${module}`,version:'0.1.0',file,sha256:createHash('sha256').update(readFileSync(join(output,file))).digest('hex')});}
}
const source=join(output,'antauth-native-sdk-sources-0.1.0.tar.gz');
const shared=new Set();
function include(file){
 if(shared.has(file))return;shared.add(file);
 if(!/\.[cm]?[jt]sx?$/.test(file))return;
 for(const match of readFileSync(join(root,file),'utf8').matchAll(/(?:from\s*|import\s*)["'](\.[^"']+)["']/g)){
  const stem=resolve(root,dirname(file),match[1].split('?')[0]);
  const target=[stem,stem+'.ts',stem+'.tsx',stem+'.css',join(stem,'index.ts'),join(stem,'index.tsx')].find(value=>existsSync(value)&&statSync(value).isFile());
  if(!target||!target.startsWith(join(root,'src')))throw new Error('Shared UI import could not be packaged');include(target.slice(root.length+1));
 }
}
for(const file of ['src/ui/index.ts','src/ExperienceFields.tsx','src/AgreementText.tsx','src/HostedLocale.tsx','src/directory-data.tsx','src/api.generated.ts'])include(file);
const sources=['sdks','src/ui',...shared,'docs/native-protocol.md','docs/quickstarts/native-sdk.md','scripts/build-native-sdk-packages.mjs'].filter(value=>existsSync(join(root,value)));
run('tar',['-czf',source,'--exclude=node_modules','--exclude=sdks/react-native/native','--exclude=target','--exclude=.build','--exclude=build','--exclude=.gradle','--exclude=.swiftpm','--exclude=.types','--exclude=.kotlin','--exclude=.cxx','--exclude=.git','--exclude=DerivedData','--exclude=xcuserdata','--exclude=Pods','--exclude=test-results','--exclude=playwright-report','--exclude=*.tmp','--',...sources],root);
packages.push({name:'antauth-native-sdk-sources',version:'0.1.0',file:basename(source),sha256:createHash('sha256').update(readFileSync(source)).digest('hex')});
writeFileSync(join(output,'manifest.json'),JSON.stringify({version:'0.1.0',platform:process.platform,arch:process.arch,builtAt:new Date().toISOString(),nativePasskey:skipRust?'not-built':nativeHost?'host-platform-only':'browser-fallback',androidArtifacts:Object.fromEntries(['antauth','appauth'].map(name=>[name,packages.some(value=>value.name===`android-${name}`)?'release-aar':'source-only'])),swiftArtifact:'source-package',packages},null,2)+'\n');
process.stdout.write(`SDK packages: ${output}\n`);
