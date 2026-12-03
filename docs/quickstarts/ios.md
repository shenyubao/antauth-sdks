用 Swift 和 AppAuth 在 iOS 17.4 或更高版本接入 AntAuth。系统浏览器登录后，通过已验证的 HTTPS 回调返回 App。

## 创建应用并授权用户 {#configure}

1. 按[接入准备](/docs#prepare)创建一个「原生应用」，使用公共客户端 `none`，开启「长期登录」。
2. 登记 `https://YOUR_CALLBACK_HOST/mobile/ios/callback`，并向测试业务用户授予访问权限。
3. 在「快速开始」复制 Client ID 和 Issuer。

## 配置域名和签名 {#association}

准备开发者 Team ID、正式 Bundle ID 和可公开访问的 HTTPS 回调主机。在 Xcode 为目标启用 Associated Domains，添加 `applinks:YOUR_CALLBACK_HOST` 和 `webcredentials:YOUR_CALLBACK_HOST`。示例的 entitlements 已使用 `AUTH_REDIRECT_HOST` 填充这两项。

[下载 iOS 示例](/docs/downloads/ios.tar.gz)，解压后在压缩包根目录运行。命令中的域名和应用身份均需替换为你实际使用的值。

```sh
python3 scripts/generate-mobile-associations.py \
  --ios-team-id YOUR_TEAM_ID --ios-bundle-id com.example.yourapp \
  --output ./association
```

在回调主机发布生成的 `/.well-known/apple-app-site-association`，返回 JSON 且无重定向。AASA 须包含对应的 `TEAM_ID.BUNDLE_ID`、回调路径和 `webcredentials` 声明。

## 构建并运行 {#run}

准备 Python 3.12+、Xcode 27 和 XcodeGen 2.46+。运行：

<!-- quickstart:run ios -->
```sh
python3 examples/ios/prepare_appauth.py
xcodegen generate --spec examples/ios/project.yml
open examples/ios/AntAuthExample.xcodeproj
```

在 Xcode Target 的 Build Settings 设置 `AUTH_ISSUER`、`AUTH_CLIENT_ID` 和 `AUTH_REDIRECT_HOST`（仅主机名）。应用内表单同时设置 `AUTH_NATIVE_CLIENT_ID`，填写协议配置中登记的实际客户端身份标识。原生 Passkey 另设 `AUTH_WEBAUTHN_HOST` 为实际 RP 主机，默认与授权来源主机一致；服务端另配 WebAuthn 来源时使用该实际主机。在 Signing & Capabilities 设置实际 Team 和 Bundle ID，选择真机并运行。示例固定 AppAuth 3.0.0。

如果应用使用独立认证子域作为 Issuer，同时将 `AUTH_PUBLIC_ORIGIN` 设置为应用授权端点的 HTTPS 来源，只填写协议和主机。示例用它校验发现文档中的授权端点。

## 验证与排查 {#verify}

在示例 App 点「使用系统浏览器登录」，在系统认证会话中使用已获准的业务账号登录并同意长期访问。返回 App 并看到已验证资料后，可尝试「读取资料」和「撤销应用登录」。示例把认证状态保存在设备 Keychain。

- 无法回跳时，检查 AASA 的 HTTPS 响应、签名 Team/Bundle ID、两个 Associated Domains 声明和已登记回调是否一致。
- 如长期授权未签发，检查应用「长期登录」开关及本次同意结果。
- 无签名模拟器构建可用于检查工程配置。域名关联与登录回跳以带实际签名的真机结果为准。

[Apple HTTPS 回调文档](https://developer.apple.com/documentation/authenticationservices/aswebauthenticationsession/callback/https(host:path:)) · [AppAuth iOS](https://github.com/openid/AppAuth-iOS)

## 使用 Sign in with Apple {#apple}

1. 在 Apple Developer 为实际 App ID 启用 Sign in with Apple，创建签名密钥，并用启用相同能力的签名配置构建 iOS 应用。
2. 在 AntAuth 的「身份源管理 → 社会化身份源」创建「Apple 移动端」，填写 Bundle ID、Team ID、Key ID 和 `.p8` 签名私钥，按需要选择姓名与邮箱授权。将身份源关联到本指南创建的 AntAuth 原生应用。若允许首次登录建号，还需在应用和工作空间的生效登录策略中开放外部注册。
3. 启用并保存身份源，复制详情里的来源 ID。在示例的 Xcode Build Settings 设置 `AUTH_APPLE_SOURCE_ID`，并将 `CODE_SIGN_ENTITLEMENTS` 设为 `AntAuthExample/AntAuthExampleApple.entitlements`。Apple 私钥仅填入 AntAuth 控制台。
4. 在签名真机使用 Apple 按钮。通过 Apple 面板授权后，在系统认证窗口选择「继续」，完成工作空间要求的验证与应用同意。App 通过已登记的 HTTPS 回调取得 AntAuth 的授权结果。

示例用 AppAuth 生成下游 OIDC state 和 S256 challenge，并通过原生 API 取得 Apple state 和 nonce。Apple 授权后，AntAuth 服务端换码并发出一次性接续票据。应用取消或票据过期时，从 iOS 按钮重新发起。 [Apple 原生认证文档](https://developer.apple.com/documentation/authenticationservices/implementing-user-authentication-with-sign-in-with-apple)

## 原生 SDK 与认证界面 {#sdk}

示例通过本地 Swift Package 使用认证核心和 SwiftUI 界面；UIKit 宿主可以通过展示入口集成。原生表单需在「协议配置 → 原生接入」开启并登记实际 Team/Bundle ID，配置 nativeClientId。Passkey 关联的是认证 RP 域名，可能与回调域名不同，两者均须按用途配置。完整流程和恢复行为见[原生 SDK](/docs/quickstarts/native-sdk)。
