通过 React Native TurboModule 复用 AntAuth Android/iOS 认证核心。SDK 提供 RN 认证组件，令牌与认证事务留在原生模块。

## 配置应用 {#configure}

为 Android 和 iOS 分别创建「原生应用」，使用公共客户端 `none`，开启长期登录并授予测试业务用户访问权限。分别登记：

```text
https://YOUR_CALLBACK_HOST/mobile/android/callback
https://YOUR_CALLBACK_HOST/mobile/ios/callback
```

在「协议配置 → 原生接入」开启原生表单，登记实际包名与签名、Team ID 与 Bundle ID。两端使用各自的 Client ID、回调和 `nativeClientId`。

## 环境与运行 {#run}

最低 Android 8.0、iOS 17.4，采用 RN 0.88 新架构。RN 示例需 Android SDK 37、Build Tools 37.0.0 和工程声明的 NDK；iOS 需 macOS/Xcode/CocoaPods。按[Android](/docs/quickstarts/android)及[iOS](/docs/quickstarts/ios)说明发布域名关联文件。

[下载 React Native 示例](/docs/downloads/react-native.tar.gz)并解压，从压缩包根目录运行：

<!-- quickstart:run react-native -->
```sh
cd examples/react-native
cp auth.config.example.json auth.config.json
pnpm install
pnpm android
```

iOS 从压缩包根目录运行下列命令；配置文件使用 iOS 独立应用的公开配置。

<!-- quickstart:run react-native-ios -->
```sh
cd examples/react-native
cp auth.config.example.json auth.config.json
pnpm install
bundle install
cd ios
bundle exec pod install
cd ..
pnpm ios
```
先填写当前目标平台的 `auth.config.json`，在原生工程设置实际签名、回调主机及关联域。示例包含同版本 SDK 源码；使用自定义原生构建，不能直接在 Expo Go 运行。

## 使用认证组件 {#sdk}

从 SDK 导入认证客户端和 `AuthView`，传入公开配置并订阅状态。组件通过原生模块展示平台认证向导，按服务端允许步骤展示登录、注册、找回、MFA、协议、资料和授权同意；宿主在认证成功后进入业务页面。

Android/iOS 的原生 Passkey、浏览器回调、Turnstile隔离面板和会话恢复由原生模块处理。JS 只取得公开状态与用户资料，不保存令牌、事务凭据、密码或验证码。详细契约见[原生 SDK](/docs/quickstarts/native-sdk)。

## 验证与排查 {#verify}

逐平台验证浏览器和原生表单登录、拒绝/取消、冷/热启动、重新打开后的会话恢复与撤销。缺少域名关联或实际签名时，先修复平台配置，不关闭来源验证。

安全存储失败或刷新结果不确定时重新登录；不要重试旧刷新值。原生 Passkey依赖实际RP域名关联和系统能力，模拟器构建不代表真机已通过。
