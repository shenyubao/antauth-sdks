import {existsSync, readFileSync, writeFileSync, realpathSync} from 'node:fs';
import {dirname, join, relative, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
const root = realpathSync(dirname(fileURLToPath(import.meta.url)));
const packaged = join(root, 'native');
const cores = existsSync(packaged) ? packaged : resolve(root, '..');
const args = process.argv.slice(2);
for (let index = 0; index < args.length; index += 2) {
  const platform = args[index], project = realpathSync(resolve(args[index + 1] || '.'));
  if (platform === '--android') {
    const file = join(project, 'settings.gradle');
    let source = readFileSync(file, 'utf8');
    if (!source.includes('// AntAuth local native dependencies')) {
      const path = relative(project, join(cores, 'android')).split('\\').join('/').replaceAll("'", "\\'");
      source += `\n// AntAuth local native dependencies\ninclude ':antauth', ':appauth'\nproject(':antauth').projectDir = file('${path}/antauth')\nproject(':appauth').projectDir = file('${path}/appauth')\n`;
      writeFileSync(file, source);
    }
  } else if (platform === '--ios') {
    const file = join(project, 'Podfile');
    let source = readFileSync(file, 'utf8');
    if (!source.includes('# AntAuth local native dependencies')) {
      const path = relative(project, join(cores, 'ios')).split('\\').join('/').replaceAll("'", "\\'");
      source = source.replace(/(target ['"][^'"]+['"] do)/, `$1\n  # AntAuth local native dependencies\n  pod 'AntAuthAppAuth', :path => '${path}', :modular_headers => true\n  pod 'AntAuthSupport', :path => '${path}', :modular_headers => true\n  pod 'AntAuth', :path => '${path}'`);
      writeFileSync(file, source);
    }
  } else throw new Error('Use --android <project-directory> and/or --ios <project-directory>');
}
