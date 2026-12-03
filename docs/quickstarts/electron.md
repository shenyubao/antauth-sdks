使用 Electron 在 Windows、macOS 和 Linux 接入 AntAuth。认证网络、令牌和安全存储位于主进程；React 界面通过受控桥接展示认证步骤。

## 配置应用 {#configure}

1. 按[接入准备](/docs#prepare)创建独立「原生应用」，使用公共客户端 `none`，开启长期登录并授权测试业务用户。
2. 登记 `http://127.0.0.1:5189/callback`。系统浏览器登录在运行时监听可用端口，只有端口允许变化；协议、IP 和路径保持一致。
3. 使用应用内表单时，在「协议配置 → 原生接入」启用原生表单并登记客户端身份。将其标识填入 `nativeClientId`。系统浏览器模式不需要开启原生表单。

## 安装和运行 {#run}

[下载 Electron 示例](/docs/downloads/electron.tar.gz)并解压。准备 Node.js 22.13+、pnpm，以及构建原生模块所需的平台工具链。从压缩包根目录运行：

<!-- quickstart:run electron -->
```sh
node scripts/build-native-sdk-packages.mjs --skip-rust
cd examples/electron
cp auth.config.example.json auth.config.json
pnpm install
pnpm start
```

首条命令从包内源码构建 JavaScript SDK 和共享界面，确保全新环境也有可安装的入口；默认产品构建不依赖已缓存的 SDK 产物。

Windows PowerShell 将复制命令替换为 `Copy-Item auth.config.example.json auth.config.json`。运行前把控制台生成的公开 JSON 配置保存到 `auth.config.json`，替换实际客户端身份标识。示例直接依赖压缩包内同版本 SDK；首次构建仍需网络下载声明的第三方依赖。

## 接入 SDK {#sdk}

SDK 核心与 UI 分开交付。主进程初始化认证客户端并绑定受信窗口；preload 只暴露固定认证方法。React 认证组件消费步骤、用户公开资料和会话引用。不要通过 IPC 返回访问令牌、刷新令牌、ID Token 或事务凭据。

主窗口保持 `contextIsolation`、`sandbox`，关闭 `nodeIntegration`；不开放任意 URL 携带 Bearer 的代理方法。注册业务请求目标后，只向明确允许的 HTTPS 来源发送认证请求，并拒绝跨来源重定向。

## Passkey 与系统能力 {#passkey}

Windows/macOS 原生 Passkey 使用 SDK 原生适配层。安装包中的原生二进制只适用于清单声明的系统与架构；在其他目标系统，从压缩包根目录运行 `cd sdks/desktop-passkey-node`、`npm install`、`npm run build` 后再运行示例。这一步需要 Rust 和对应平台编译工具。macOS 需要实际签名、`webcredentials` entitlement 及 RP 域名的 AASA。Windows 使用系统 WebAuthn API。Linux 使用系统浏览器完成 Passkey，并通过一次性回接继续原事务。

Turnstile 单独在隔离挑战页中显示，页面不接触密码或业务令牌。社会化和企业登录使用系统浏览器。完整流程与错误处理见[原生 SDK](/docs/quickstarts/native-sdk)。

## 验证与排查 {#verify}

- 验证浏览器与原生表单两种模式的登录、注册、找回、MFA、协议、资料补全及明确授权。
- 重启后读取用户资料；撤销后确认旧授权无法刷新。浏览器退出和撤销本应用登录分别展示结果。
- Linux 需要可用的系统密钥服务，SDK拒绝明文存储降级。遇到安全存储错误，先检查桌面密钥服务。
- 原生模块必须匹配当前系统与架构。编译通过和自动化替身不等于系统 Passkey 或实际签名验收通过。
