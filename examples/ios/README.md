# iOS 示例

需要 Python 3.12+、Xcode 27、XcodeGen 2.46+，最低 iOS 17.4。使用 ASWebAuthenticationSession 的 HTTPS host/path 回调，固定 AppAuth 3.0.0（上游提交 a972daac82d449d58ab119e91c68153e29ddac33）。

从仓库根目录运行：

```sh
python3 examples/ios/prepare_appauth.py
xcodegen generate --spec examples/ios/project.yml
xcodebuild -project examples/ios/AntAuthExample.xcodeproj \
  -scheme AntAuthExample -sdk iphonesimulator \
  -destination 'generic/platform=iOS Simulator' CODE_SIGNING_ALLOWED=NO build
```

prepare_appauth 校验 SDK 内置源归档的 SHA-256，并验证去除凭据日志、禁用 tracing 和私有 AAOID 命名空间的补丁可重现；匹配失败会终止，不会下载或生成另一份核心。项目通过兄弟目录的 [Swift Package](../../sdks/ios/README.md) 使用认证核心和 SwiftUI 界面，许可证保留在 Vendor 中。HTTPSUserAgent 补接系统 HTTPS 回调，SDK 另行验证 ID Token 签名、nonce、at_hash 与 UserInfo subject。

实际接入时在 Xcode Build Settings 设置公开的 `AUTH_ISSUER`、`AUTH_CLIENT_ID`、`AUTH_REDIRECT_HOST`，并填写正式 Bundle ID、Development Team 与关联域名权限。原生表单需显式开启并登记真实 Team/Bundle ID，将其稳定客户端标识设为 `AUTH_NATIVE_CLIENT_ID`。默认演示身份不能作为生产应用配置。构建设置可通过命令行覆盖，不把客户端密钥加入项目。

回调主机须部署含真实 `TEAM_ID.BUNDLE_ID` 的 AASA 文件，声明 `webcredentials` 和 `/mobile/ios/callback` 的 applinks；App 本身也声明这两项 associated domains。完整行为和未完成的真机验收见 [快速开始](../../docs/quickstarts/ios.md)。模拟器无签名构建通过不等于域名关联或真机回调验收通过。

## Apple 移动端接入

在 AntAuth 配置 Apple 移动端来源并分配给此示例的原生应用后，设置 `AUTH_APPLE_SOURCE_ID`，将 `CODE_SIGN_ENTITLEMENTS` 设为 `AntAuthExample/AntAuthExampleApple.entitlements`，使用启用了 Sign in with Apple 的 App ID 和签名配置运行。来源 ID 留空时，示例只展示系统浏览器登录入口。

如果应用的 Issuer 使用独立认证子域，设置 `AUTH_PUBLIC_ORIGIN` 为应用授权端点所在的 HTTPS 来源。

Apple 按钮使用 `AuthenticationServices`。App 将 Apple 授权码发送给 AntAuth，再打开系统认证窗口继续同一个 OIDC 请求。成功回调后，仍由 AppAuth 换取 AntAuth 令牌并在 Keychain 保存会话。配置及真机步骤见 [iOS 快速开始](../../docs/quickstarts/ios.md#apple)。

## 微信移动端与 APP 拉起小程序

生成 Xcode 工程后运行 `pod install`，用 `AntAuthExample.xcworkspace` 构建。CocoaPods 依赖固定到腾讯提供的 WechatOpenSDK-XCFramework 2.0.5。除了原有公开 AntAuth 设置，设定 `AUTH_WECHAT_APP_ID` 及已向微信登记的 `AUTH_WECHAT_UNIVERSAL_LINK`。示例路径为 `https://回调域名/mobile/ios/wechat-sdk/`。AASA 需匹配流程入口 `/mobile/ios/wechat`、微信 SDK 回调前缀和现有 OIDC 回调 `/mobile/ios/callback`。

在微信开放平台核对 Bundle ID、关联小程序及审核状态，并为 AntAuth 原生应用分配对应来源。点击「使用微信登录」发起系统认证窗口，微信授权后回该窗口确认并完成 OIDC。模拟器构建用于验证集成，微信 SDK 回跳及平台授权使用已签名的真机验证。
