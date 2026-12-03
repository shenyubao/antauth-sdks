# Android 示例

Java 21、Android SDK 36；项目固定 Gradle 8.11.1（含分发校验和）、AGP 8.9.3 和 AppAuth 0.11.1。示例包名 `cn.qianhome.antauth.example` 仅用于本地构建，正式包名/签名由用户另行确定。

```sh
cd examples/android
./gradlew :app:assembleDebug \
  -PauthIssuer=https://YOUR_TEST_API/oidc/YOUR_CLIENT_ID \
  -PauthClientId=YOUR_CLIENT_ID \
  -PauthPublicOrigin=https://YOUR_AUTHORIZATION_HOST \
  -PauthNativeClientId=YOUR_NATIVE_CLIENT_ID \
  -PauthRedirectHost=YOUR_VERIFIED_CALLBACK_HOST \
  -PauthApplicationId=YOUR_ANDROID_PACKAGE
```

通过 `JAVA_HOME`、`ANDROID_HOME` 或未跟踪的 local.properties 指定工具链，不修改全局配置。Google Maven 不可达时可显式传入 `-PgoogleMavenMirror=https://maven.aliyun.com/repository/google`，默认使用官方仓库；全程保持 TLS 校验。

默认配置可以编译，但不会开始登录。完整设置及验收见 [快速开始](../../docs/quickstarts/android.md)。安装前须部署真实 `/.well-known/assetlinks.json`，然后检查 `adb shell pm get-app-links YOUR_ANDROID_PACKAGE` 为 `verified`，不能用强制批准替代验证证据。

示例通过兄弟目录的 [Android SDK](../../sdks/android/README.md) 展示原生认证向导。使用应用内表单须在控制台显式开启原生认证，登记实际包名/签名，并把该稳定标识设为 `authNativeClientId`；它不同于 OAuth Client ID。`authPublicOrigin` 是授权端点的协议和主机，可与 Issuer 不同。Passkey 关联的是认证 RP 主机，须部署包含 `get_login_creds` 的域名关联。邮件验证/找回使用完整邮件链接入口，首版没有自动邮件回接。

为防止 AppAuth 异常日志输出协议内容，所有构建均启用 R8 日志移除，debug 变体也关闭 debuggable；它仍使用默认调试签名，不能作为正式发布签名。任何集成项目都应保留对应规则。APK 位于 app/build/outputs/apk/debug/，不提交 APK、密钥或安全存储数据。

## 微信移动端与 APP 拉起小程序

额外设置公开构建参数 `-PauthWechatAppId=wx...`。示例使用微信 OpenSDK 6.8.34，并注册应用实际包名下的 `wxapi.WXEntryActivity` 别名。微信开放平台登记同一应用包名、签名及 AppID，需要小程序时在微信平台完成关联，并在 AntAuth 为原生应用分配相应场景来源。

HTTPS 认证回调仍是 `/mobile/android/callback`。使用同一回调主机发布 Android App Links 并验证 `/mobile/android/wechat`。点击「使用微信登录」启动系统浏览器，在托管页选择动作；授权完成后回原浏览器确认，再由 AppAuth 完成 OIDC。未签名的演示包或模拟器缺少微信时只能验证构建。
