# AntAuth Tauri SDK 0.1.0

Tauri 2 Rust 插件与 TypeScript 薄桥。Rust 处理发现、认证事务、S256 PKCE、授权码交换、RS256/issuer/audience/nonce/at_hash/UserInfo 校验、轮换刷新与撤销；WebView 只接收安全界面状态。`AuthPanel` 为独立可选 React UI，核心无 UI 依赖。

在 Rust builder 安装 `tauri_plugin_antauth::init(configuration)`，在主窗口 capability 仅加入 `antauth:default`。外部 Turnstile 窗口不分配该 capability，使用临时隔离会话，只返回 challenge proof。Windows/macOS Passkey 使用共享原生桥，Linux 使用系统浏览器一次性接续。

系统 keyring 保存随机 AES-256 密钥，认证状态保存为原子 AES-GCM 加密文件。持有跨进程文件锁；轮换前持久化进行中标志。请求结果不确定、进程中断或保存失败时要求重新登录，禁止重试旧刷新值。没有可用 keyring 时返回错误，不明文降级。

配置文件 `auth.config.json` 仅含公开参数。示例见 `examples/tauri`。Rust 依赖通过本地路径接入；JS 在本目录执行 `npm install && npm run build && npm pack`。首次构建需 Rust、Tauri 平台依赖及同仓库兄弟 Passkey crate。Linux 需运行中的 Secret Service，Windows/macOS 原生提示需在目标 OS 验收。`revokeSession` 明确返回服务端撤销是否确认，`signOut` 的退出范围在平台确认页选择。

公开配置可选 `scope`（默认 `openid profile email offline_access`），会去重并规范化空格，必须包含 `openid`。可申请 `phone`、`rbac` 或应用自定义范围。`session.scope` 来自令牌响应中的实际授权范围；刷新响应未重复返回范围时沿用此前已授予范围。省略 `offline_access` 可建立短期会话，无刷新凭据时 `refresh()` 返回 `reauthentication_required`，需重新登录。
