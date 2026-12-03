# @antauth/react-native 0.1.0

RN 0.88 新架构 TurboModule；Android 8.0+、iOS 17.4+。`AuthView` 打开平台原生认证向导，网络、安全存储和轮换由 Android/iOS 核心执行。需要自定义原生构建，不能在 Expo Go 中运行。

## 安装本地发行包

在宿主 RN 项目根目录安装本仓库生成的 tgz：

```sh
pnpm add /PATH/TO/antauth-react-native-0.1.0.tgz
node node_modules/@antauth/react-native/install-native.mjs --android android --ios ios
```

脚本为 Gradle 添加本地 `:antauth/:appauth`，并在 Podfile 中添加三个本地 AntAuth pod。执行后检查配置变更；只有一个目标平台时只传对应参数。发行包中的 `native/android`、`native/ios` 包含同版本核心，不能删除。iOS 继续执行宿主的 `pod install` 或 `bundle exec pod install`；不需要远程 AntAuth CocoaPods 包。

源码示例通过 `file:../../sdks/react-native` 引用，Gradle/Pods 已配置兄弟核心。未生成 `native/` 的源码目录不能脱离兄弟 `sdks/android`、`sdks/ios` 单独复制使用。首次构建仍需下载声明的第三方依赖。

Android 需 Java 21、SDK 37、Build Tools 37.0.0 及 RN 工程声明的 NDK；iOS 需支持工程的 Xcode/CocoaPods。宿主 Maven 仓库须能解析 Google/Maven Central 依赖；可显式配置 HTTPS 镜像，不能关闭 TLS 校验。

## 组件和公开配置

Android/iOS 分别创建原生公共客户端，开启长期登录、原生表单并授权业务用户。`nativeClientId` 是控制台登记的包名/签名或 Team/Bundle ID 对应标识，不是 OAuth Client ID。

```tsx
import {AuthView, AntAuth} from '@antauth/react-native';

const configuration = {
  issuer: 'https://YOUR_ISSUER_HOST/oidc/YOUR_CLIENT_ID',
  clientId: 'YOUR_CLIENT_ID',
  authorizationOrigin: 'https://YOUR_AUTHORIZATION_HOST',
  redirectUri: 'https://YOUR_CALLBACK_HOST/mobile/ios/callback',
  nativeClientId: 'YOUR_NATIVE_CLIENT_ID',
  apis: {orders: 'https://YOUR_BUSINESS_API_HOST'},
};

export function Login() {
  return <AuthView configuration={configuration}
    onAuthenticated={() => { /* 进入宿主业务页面 */ }} />;
}

const response = await AntAuth.request('orders', '/v1/orders');
```

Android 使用对应独立配置和 `/mobile/android/callback`。公开配置不能含 client secret；可选 Apple/微信字段与底层平台 SDK 一致。

可选 `scope` 默认 `openid profile email offline_access`；SDK 规范化空白并要求包含 `openid`。短期登录可配置 `scope: 'openid profile email'`，不要求返回刷新令牌；请求 `offline_access` 时须在控制台启用长期登录。`(await AntAuth.state()).scope` 是实际授予的作用域；`await AntAuth.userInfo()` 在原生核心读取并核对 UserInfo 后返回用户资料，恢复本机登录不会自动填充 `state.user`。

`AntAuth.present()` 只展示原生向导。`start/submit/refreshTransaction/refreshSession` 的 Promise 等待对应原生操作完成，并拒绝并发操作；一次步骤完成后仍须根据返回状态的 `transaction.step` 继续认证，直到 `authenticated`。`AuthView` 已处理状态观察。使用成品原生界面收集密码/OTP和展示恢复码，避免在 JS 采集或记录凭据。业务 `request` 只向 `apis` 登记的 HTTPS 来源发送 Bearer，返回业务结果，不提供令牌。

## 平台配置和验收

Android 仍需精确 HTTPS intent-filter、真实包名/签名的 App Links，以及 Passkey RP 的 `get_login_creds` 关联。iOS 仍需实际签名、Associated Domains、回调与 RP 主机的 AASA。安装 TurboModule 不会完成这些外部登记。

`AntAuth.revoke()` 清除此设备登录，在原生状态中报告服务端是否确认；`startBrowserLogout()` 仅打开浏览器确认页。刷新不确定、安全存储失败或状态损坏时重新登录，不重试旧刷新值。JS 测试与原生编译不能替代 Android/iOS 真机的 Passkey、浏览器回跳、恢复和撤销验收。可运行工程见 [RN 示例](../../examples/react-native/README.md)。
