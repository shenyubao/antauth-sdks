import {build} from 'esbuild';
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
await build({entryPoints:['guest-js/index.ts'],bundle:true,format:'esm',platform:'browser',target:'es2022',packages:'external',outdir:'dist'});
mkdirSync('dist',{recursive:true});
writeFileSync('dist/contracts.d.ts',readFileSync('../contracts/src/index.ts','utf8'));
writeFileSync('dist/index.d.ts',"import type {AuthClient} from './contracts.js';\nexport declare function createTauriClient():AuthClient;\nexport type * from './contracts.js';\n");
