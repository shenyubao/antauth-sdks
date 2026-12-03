# AntAuth React Native 示例

RN 0.88.1 新架构，通过本地 `@antauth/react-native` 展示 Android/iOS 原生认证向导。认证网络、令牌、安全存储和刷新在原生核心执行；不依赖远程发布的 AntAuth 包。

## 准备应用

两端分别创建原生公共客户端，使用 `none`，开启长期登录并授权业务用户。应用内表单另需在「协议配置 → 原生接入」启用并登记实际客户端身份。

从仓库或解压包根目录运行：

```sh
cd examples/react-native
cp auth.config.example.json auth.config.json
pnpm install
```

填写当前平台的 `issuer/clientId/authorizationOrigin/redirectUri/nativeClientId`。授权来源只含协议和主机，可以与 Issuer 不同。Android 回调为 `https://YOUR_CALLBACK_HOST/mobile/android/callback`，iOS 为 `/mobile/ios/callback`；切换目标平台时使用对应独立应用配置。占位值可以编译但不能登录。

保留压缩包中的兄弟 `sdks/` 目录：本示例的 npm、Gradle 和 Podfile 已引用其中的核心。为已有宿主安装独立 tgz 的步骤见 [SDK README](../../sdks/react-native/README.md)。

## Android

准备 Java 21、Android SDK 37、Build Tools 37.0.0、NDK 28.2.13676358，设置当前终端的 `JAVA_HOME/ANDROID_HOME`。最低 Android 8.0。

设置实际 `applicationId`，将本次安装签名 SHA-256 和包名登记到控制台及回调主机的 `assetlinks.json`。Manifest 从公开配置取得回调主机/路径。Passkey RP 域名可能不同，还须部署包含 `get_login_creds` 的关联。默认演示身份不代表生产签名。

连接设备或启动模拟器，在本目录运行：

```sh
pnpm android
```

若 Metro 未自动启动，另开终端在本目录运行 `pnpm start`。使用 `adb shell pm get-app-links YOUR_PACKAGE` 检查域名是否 `verified`，不能以手动批准替代验证。

## iOS

准备支持工程的 Xcode、Ruby/Bundler 和 CocoaPods，最低 iOS 17.4。从本目录运行：

```sh
bundle install
cd ios
bundle exec pod install
cd ..
pnpm ios
```

也可打开 `ios/AntAuthReactNativeExample.xcworkspace`。在应用 target 设置真实 Team/Bundle ID，启用 Associated Domains：回调主机的 `applinks/webcredentials`，以及不同 RP 主机的 `webcredentials`；在相应主机发布含真实 App ID 的 AASA。无签名模拟器构建不验证域名关联。

## 界面与业务请求

`App.tsx` 读取公开配置并展示 `AuthView`。点击登录入口进入平台原生向导，按服务端策略完成密码/OTP、注册找回、MFA、资料、协议和明确授权。邮件操作通过粘贴完整邮件链接，原生核心校验来源、应用和用途；首版没有自动邮件 OS 回接，也不要求手填 token。

在公开配置的 `apis` 中登记 HTTPS 业务来源，再调用 `AntAuth.request(apiName, '/relative/path', options)`。核心附加 Bearer 并返回业务结果；不要在 JS 保存令牌、事务凭据、密码或 OTP。Turnstile 使用独立验证面板，外部身份通过系统浏览器回接。

分别验证两端首次登录、拒绝/取消、必需 MFA/协议/资料、重启恢复、断网及撤销。「撤销此设备登录」与「退出系统浏览器」有不同范围，结果未确认时保留准确提示。JS 测试和原生编译不代表实际签名、系统 Passkey 或真机闭环已经验收。
