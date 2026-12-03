import { build } from "esbuild";
import { mkdirSync,writeFileSync,readFileSync,existsSync } from "node:fs";
import {resolve,dirname} from 'node:path';
const result=await build({entryPoints:["src/index.tsx"],bundle:true,platform:"browser",format:"esm",jsx:"automatic",target:"es2022",outdir:"dist",nodePaths:[resolve('node_modules')],metafile:true,external:["react","react/jsx-runtime","react-dom","react-dom/*"]});
mkdirSync("dist",{recursive:true});
// Components and foundation styles are compiled from the project's one source of truth.
writeFileSync("dist/style.css",readFileSync("dist/index.css","utf8"));
writeFileSync("dist/contracts.d.ts",readFileSync("../contracts/src/index.ts","utf8"));
writeFileSync("dist/index.d.ts",`import type { AuthClient, AuthSession } from './contracts.js';\nexport type { AuthClient, AuthState, AuthSession } from './contracts.js';\nexport interface AuthPanelProps {client:AuthClient;title?:string;onAuthenticated?:(session:AuthSession)=>void}\nexport declare function AuthPanel(props:AuthPanelProps):import('react').ReactElement;\n`);
const licenses=new Map();
for(const output of Object.values(result.metafile.outputs))for(const [source,details]of Object.entries(output.inputs)){
 if(!details.bytesInOutput||!source.includes('node_modules/'))continue;
 let directory=dirname(resolve(source));
 while(!existsSync(resolve(directory,'package.json'))&&dirname(directory)!==directory)directory=dirname(directory);
 const manifest=JSON.parse(readFileSync(resolve(directory,'package.json'),'utf8'));
 if(licenses.has(manifest.name))continue;
 const file=['LICENSE','LICENSE.md','LICENSE.txt','LICENSE.MD','license','license.md'].map(value=>resolve(directory,value)).find(existsSync);
 if(file)licenses.set(manifest.name,`## ${manifest.name}@${manifest.version}\n\n${readFileSync(file,'utf8')}`);
}
writeFileSync('dist/THIRD_PARTY_NOTICES.md','# Bundled third-party notices\n\n'+[...licenses.values()].join('\n\n'));
