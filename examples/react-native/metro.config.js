const path = require('node:path');
const {getDefaultConfig, mergeConfig} = require('@react-native/metro-config');
const projectRoot = __dirname;
const sdkRoot = path.resolve(projectRoot, '../../sdks/react-native');
module.exports = mergeConfig(getDefaultConfig(projectRoot), {
  watchFolders: [sdkRoot],
  resolver: {
    nodeModulesPaths: [path.join(projectRoot, 'node_modules')],
    resolveRequest(context, moduleName, platform) {
      if (/^(react(?:\/.*)?|react-native|@babel\/runtime\/.*)$/.test(moduleName)) {
        return {type: 'sourceFile', filePath: require.resolve(moduleName, {paths: [projectRoot]})};
      }
      return context.resolveRequest(context, moduleName, platform);
    },
  },
});
