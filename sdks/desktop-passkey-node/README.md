# @antauth/desktop-passkey 0.1.0

共享 Rust Passkey 核心的 Node-API 薄层，仅在 Electron 主进程使用。npm `.tgz` 只包含当前构建主机 OS/CPU 的预编译 `.node`，不能用它在其他平台重新编译。其他 OS/CPU 请解压完整 `antauth-native-sdk-sources-0.1.0.tar.gz`，保留 `sdks/desktop-passkey-node` 与兄弟 `sdks/desktop-passkey` 的目录关系，在 node 包目录执行 `npm install`、`npm run build`，再打包本平台 npm 产物。

不自动发布外部 npm 仓库。macOS 示例的签名/AASA 约束见兄弟核心包 README。Linux 不加载 addon，走系统浏览器。构建清单的 `platform`、`arch` 和 `nativePasskey` 说明实际产物边界，跨目标 `cargo check` 不能代替目标机器的系统提示与签名验收。
