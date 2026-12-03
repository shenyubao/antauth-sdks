使用 Tauri 2 构建接入 AntAuth 的桌面应用。认证网络、事务凭据、令牌及轮换全部在 Rust 侧执行，WebView 通过最小能力接口展示认证步骤。

## 配置应用 {#configure}

1. 创建独立「原生应用」，使用公共客户端 `none`，开启长期登录，授权测试业务用户。
2. 登记 `http://127.0.0.1:5190/callback`。浏览器登录时由系统分配可用端口；仅原生 IP loopback 授权回调允许端口变化。
3. 在「协议配置 → 原生接入」启用应用内表单并登记客户端身份，将稳定标识保存到 `nativeClientId`。系统浏览器模式保留独立入口。

## 安装和运行 {#run}

[下载 Tauri 示例](/docs/downloads/tauri.tar.gz)并解压。准备 Node.js 22.13+、pnpm、Rust 1.92+ 及 [Tauri 平台依赖](https://v2.tauri.app/start/prerequisites/)。从压缩包根目录运行：

<!-- quickstart:run tauri -->
```sh
node scripts/build-native-sdk-packages.mjs --skip-rust
cd examples/tauri
cp auth.config.example.json auth.config.json
pnpm install
pnpm tauri dev
```

首条命令从包内源码构建 JavaScript SDK 和共享界面，确保全新环境也有可安装的入口；默认产品构建不依赖已缓存的 SDK 产物。

Windows PowerShell 使用 `Copy-Item auth.config.example.json auth.config.json`。把控制台生成的公开 JSON 配置保存到 `auth.config.json`，替换实际客户端身份。Linux 构建需要 WebKitGTK 4.1 和系统密钥服务。

## 接入 SDK {#sdk}

Rust 侧注册 AntAuth 插件，前端使用 TypeScript 桥和共享桌面 React 认证组件。将认证权限限制给实际主窗口；不向网页开放凭据读写、任意 HTTP 或任意系统浏览器 URL。

完整会话以加密文件原子保存，密钥保存在系统凭据库；刷新操作使用跨进程互斥。完整流程与恢复行为见[原生 SDK](/docs/quickstarts/native-sdk)。

## Passkey 与验证 {#verify}

Windows/macOS 使用共享 Rust 系统 Passkey 适配，Linux使用系统浏览器安全回接。macOS 需要对应 RP 的 AASA、实际签名和 `webcredentials` entitlement。Turnstile 仅使用隔离验证页面。

从两种模式完成登录，验证必需 MFA、协议、资料和授权同意不能跳过。重新打开应用后读取资料，测试断网、取消、重复回调和授权撤销。服务端撤销未确认时界面须保留准确结果。

系统 Passkey、签名回跳和跨平台安全存储需在对应操作系统验证；本机构建结果不替代其他系统的验收。
