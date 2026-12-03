import { build } from "esbuild";
import { spawnSync } from "node:child_process";
import { mkdirSync, copyFileSync, readFileSync, writeFileSync, rmSync } from "node:fs";
await build({ entryPoints:["src/index.ts"],bundle:true,platform:"node",format:"esm",target:"node22",outdir:"dist",packages:"external" });
await build({ entryPoints:["src/electron-host.ts"],bundle:true,platform:"node",format:"esm",target:"node22",outdir:"dist",packages:"external",external:["./index.js"] });
copyFileSync("src/captcha-preload.cjs","dist/captcha-preload.cjs");
const result=spawnSync(process.execPath,["node_modules/typescript/bin/tsc","-p","tsconfig.json"],{stdio:"inherit"});
if(result.status!==0) process.exit(result.status||1);
mkdirSync("dist",{recursive:true});
for(const name of ["index","storage","loopback","electron-host"]){
  const value=readFileSync(`.types/electron/src/${name}.d.ts`,"utf8").replaceAll("../../contracts/src/index.js","./contracts.js");
  writeFileSync(`dist/${name}.d.ts`,value);
}
copyFileSync(".types/contracts/src/index.d.ts","dist/contracts.d.ts");
rmSync(".types",{recursive:true,force:true});
