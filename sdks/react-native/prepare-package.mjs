import {cpSync, existsSync, mkdirSync, rmSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join, resolve} from 'node:path';
const root = fileURLToPath(new URL('.', import.meta.url));
const target = join(root, 'native');
rmSync(target, {recursive: true, force: true}); mkdirSync(target);
for (const platform of ['android', 'ios']) {
  cpSync(resolve(root, '..', platform), join(target, platform), {recursive: true, filter: source => !['build', '.build', '.gradle', '.swiftpm', '.types', '.kotlin', '.cxx', '.git', 'Pods', 'DerivedData', 'xcuserdata', 'local.properties', '.DS_Store'].some(part => source.split(/[\\/]/).includes(part))});
}
