## 准备接入 {#prepare}

1. 在 [AntAuth 控制台](/console/overview) 选择工作空间，在「应用 → 自建应用」选择合适的应用类型。每个示例使用独立应用。
2. 将示例的完整回调 URL 保存到「应用配置」。协议、主机和路径须精确匹配；普通回调端口也须匹配。原生公共客户端的 IP loopback 登录回调允许由系统分配实际端口，兑换仍使用本次完整 URI，登出回调保持精确匹配。正式环境使用 HTTPS，本机回环地址可使用 HTTP。
3. 在「访问授权」给测试业务用户授予应用访问权限。测试用户须在该工作空间内拥有可用的业务登录方式。
4. 在应用详情的「快速开始」选择接入平台，按「配置应用 → 运行示例 → 检查与验证」操作。可以直接复制已填入当前 **Client ID** 和 **Issuer** 的示例命令。这里的 Client ID 是应用 ID。用这个 Issuer 读取 OIDC 发现文档，获取实际的授权、令牌、用户信息和公钥端点。

控制台运行命令与下方各平台指南使用同一份示例。移动应用仍需填写实际签名、应用身份和回调主机，并完成域名关联。控制台的接入检查可以选择已保存回调、搜索和选择本工作空间业务用户；配置检查通过后，还要从示例发起登录并确认业务回跳及用户资料。首页与检查工作区按近 30 天真实业务登录审计显示进度，点击体验入口不会标记登录成功。

机器应用在「快速开始」提供 Python 标准库示例，使用已保存的 Token/自省端点、资源受众和作用域。先保存并启用客户端凭据配置，再将密钥通过服务端密钥管理注入 `ANTAUTH_CLIENT_SECRET`。示例使用 `client_credentials` 与 `resource` 申请参数，只输出签发有效期和自省后的公开受众/作用域，不输出令牌或密钥。

## 移动与桌面 SDK {#native-sdks}

[Android](/docs/quickstarts/android)、[iOS](/docs/quickstarts/ios)、[React Native](/docs/quickstarts/react-native)、[Electron](/docs/quickstarts/electron) 与 [Tauri](/docs/quickstarts/tauri) 提供版本化 SDK、认证界面和示例。[原生 SDK 说明](/docs/quickstarts/native-sdk)介绍完整认证流程、平台能力、安全存储和验收边界。CLI继续演示轻量系统浏览器登录。

## 登录机制 {#oidc}

示例使用 AntAuth 托管登录、OIDC 授权码和 S256 PKCE。公开客户端（原生或 SPA）的客户端认证方式为 `none`。标准 Web 应用可以在服务端使用 `client_secret_basic`，有密钥时通过私密环境配置提供。

使用短期访问令牌调用 UserInfo。ID Token 用于验证登录身份。把令牌与授权码留在示例说明指定的内存或服务端安全存储中。移动示例额外请求 `offline_access`，需要在应用配置中开启长期登录并取得用户明确同意。

## 排查登录配置 {#troubleshooting}

- **回调不匹配**：检查「应用配置」中的完整 URL，包括端口和末尾斜杠。应用详情的「快速开始」可以检查已保存配置及指定业务用户的准入。
- **无法访问应用**：检查应用、工作空间和用户状态，以及「访问授权」是否允许该用户。
- **发现文档或签发者不匹配**：重新复制应用的 Issuer。打开其中指向的 `/.well-known/openid-configuration`，确认返回的 `issuer` 与配置一致。

章节组织参考 [Authing 快速开始](https://docs.authing.cn/v2/quickstarts/)。
