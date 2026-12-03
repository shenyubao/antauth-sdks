# AntAuth iOS SDK 0.1.0

iOS 17.4+；本地 Swift Package 或 CocoaPods 接入，包含认证核心和 SwiftUI 成品界面。AppAuth 3.0.0 已固定在 `Vendor/`，移除凭据日志并使用私有 AAOID 命名空间，无需远程发布 AntAuth。

## 安装

SPM：Xcode Add Package Dependencies → Add Local，选择完整 `sdks/ios` 目录，给应用 target 添加 `AntAuth` product。保留 `Vendor/`，不要只复制 Swift 源文件。

Pods：宿主 Podfile 指向全部三个本地 pod，按实际位置调整路径：

```ruby
platform :ios, '17.4'
target 'YourApp' do
  pod 'AntAuthAppAuth', :path => '../antauth-sdk/sdks/ios', :modular_headers => true
  pod 'AntAuthSupport', :path => '../antauth-sdk/sdks/ios', :modular_headers => true
  pod 'AntAuth', :path => '../antauth-sdk/sdks/ios'
end
```

执行 `pod install` 并打开 `.xcworkspace`。需要微信时把 `AntAuthSupport` 改为 `AntAuthSupport/Wechat`，安装声明的第三方 XCFramework。SPM 和 Pods 选择一种，避免重复链接。示例的 `prepare_appauth.py` 只校验固定源归档和私有补丁，不下载或生成另一份核心。

## 配置和界面

创建原生公共客户端，使用 `none`，开启长期登录并授权业务用户。原生表单另需显式启用，登记实际 Team ID、Bundle ID 和稳定客户端标识；后者填入 `nativeClientId`。

```swift
import AntAuth
import SwiftUI

@MainActor
struct LoginView: View {
    @StateObject private var auth = AntAuthClient(configuration: AntAuthConfiguration(
        issuer: "https://YOUR_ISSUER_HOST/oidc/YOUR_CLIENT_ID",
        clientId: "YOUR_CLIENT_ID",
        authorizationOrigin: "https://YOUR_AUTHORIZATION_HOST",
        redirectUri: "https://YOUR_CALLBACK_HOST/mobile/ios/callback",
        nativeClientId: "YOUR_NATIVE_CLIENT_ID",
        apis: ["orders": "https://YOUR_BUSINESS_API_HOST"]
    ))
    var body: some View { AntAuthView(client: auth) }
}
```

UIKit 宿主保留同一个客户端，通过 `UIHostingController(rootView: AntAuthView(client: auth))` 展示。`auth.start()` 开始原生认证，`auth.login()` 发起系统浏览器登录。界面覆盖认证、注册及找回，不包括个人中心。邮件操作通过粘贴完整链接并校验来源/应用/用途完成，尚无自动 OS 邮件回接。

配置可选 `scope`，默认 `openid profile email offline_access`；SDK 规范化空白并要求包含 `openid`。短期登录可传 `scope: "openid profile email"`，不要求返回刷新令牌；请求 `offline_access` 时须在控制台启用长期登录。`auth.grantedScope` 是实际授予的作用域。调用 `auth.profile(forceRefresh: false)` 核对 UserInfo 后，读取只读可观察属性 `auth.userInfo`；仅恢复本机登录时该属性仍为空。

## 签名和域名

实际签名 target 添加 Associated Domains：回调主机的 `applinks`、`webcredentials`；AASA 登记真实 `TEAM_ID.BUNDLE_ID` 和精确回调路径。iOS 17.4 HTTPS 认证回调必须具有有效关联，默认占位域名不能用于登录。

Passkey 使用认证 RP 域名；若它不同于回调主机，另加 `webcredentials:RP_HOST` 并在 RP 的 AASA 登记同一 App ID。Apple 登录另需 `appleSourceId`、Sign in with Apple capability，私钥只配置服务端。微信可配置 `wechatAppId/wechatUniversalLink`，将相关 URL/NSUserActivity 交给 `handleWechatURL` / `handleWechatActivity`；细节见 [iOS 示例](../../examples/ios/README.md)。

## 业务请求与退出

```swift
let response = try await auth.request(apiName: "orders", path: "/v1/orders")
```

核心仅向预先登记的 HTTPS API 来源附加 Bearer，返回业务 `status/data`，拒绝认证头覆盖及重定向。ID Token 独立验证 RS256/JWKS、issuer、audience、nonce、at_hash，并核对 UserInfo subject。

Keychain 保护本设备状态；半完成授权或不确定刷新不能重试恢复。`auth.revoke()` / `auth.logout()` 清除本机并报告服务端撤销是否确认；`startBrowserLogout()` 只打开认证中心范围确认页，不表示退出已经完成。

无签名模拟器构建不能代替真实签名、AASA、系统 Passkey 和真机回跳验收。完整工具链及运行命令见 [快速开始](../../docs/quickstarts/ios.md)。
