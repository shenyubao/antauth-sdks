# Tauri 示例

与 Electron 共用 SDK 成品 React 界面，认证协议、密钥存储和 Passkey 在 Rust 侧。准备 Node.js 22.13+、Rust 和 Tauri 2 对应系统工具链。源码检出后先执行仓库的 `pnpm package:native-sdks`。

创建独立原生应用，使用 `none`、开启长期登录和原生认证、配置实际平台 nativeClientId，并给测试业务用户授权。保存 `http://127.0.0.1:5190/callback`。复制公开配置：

```sh
cp auth.config.example.json auth.config.json
pnpm install
pnpm tauri dev
```

在运行前把 `auth.config.json` 中所有占位项换成实际配置；默认配置不能登录。`authorizationOrigin` 是中心认证站来源，可以与 Issuer 不同。示例只依赖本地 SDK，不含客户端密钥。

验证原生各认证步骤、系统 Passkey、外部身份浏览器接续、独立 Turnstile 窗口、重启恢复、轮换与撤销。Linux 需要 Secret Service，Passkey 使用系统浏览器；macOS 原生 Passkey 需要签名、embedded provisioning profile、`webcredentials` entitlement 与 RP AASA，详情见共享 Passkey SDK README。SDK 持有跨进程会话锁，禁止旧刷新值在未知结果后重试。
