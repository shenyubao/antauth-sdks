# AntAuth Android SDK 0.1.0

Android 8.0+、Java 21、Android SDK 36 / Build Tools 36.0.0。SDK 提供认证核心和原生认证 Activity；本地 AppAuth 模块已随源码提供，无需外部发布的 AntAuth 包。

## 本地安装

保留 `sdks/android/antauth` 与 `sdks/android/appauth`。宿主 `settings.gradle` 加入模块，路径按宿主位置调整：

```groovy
include ':antauth', ':appauth'
project(':antauth').projectDir = file('../antauth-sdk/sdks/android/antauth')
project(':appauth').projectDir = file('../antauth-sdk/sdks/android/appauth')
```

宿主添加 `implementation project(':antauth')`，最低 SDK 26、Java 17 源码兼容、AndroidX。模块声明会获取 Credentials、WebKit、OkHttp 等依赖；不要另外添加重复的 AppAuth 实现。首次构建仍需访问声明的第三方仓库。

从 SDK 的 `sdks/android` 目录构建：

```sh
./gradlew :antauth:assembleRelease :appauth:assembleRelease
```

AAR 分别输出至两个模块的 `build/outputs/aar/`。单个 AAR 不携带其他 AAR 或 Maven 依赖，接入优先使用源码模块。仓库根目录的 `pnpm package:native-sdks` 会复制已构建的 release AAR，不代替 Gradle 构建。

SDK/示例仓库支持可选 HTTPS 镜像属性：`-PgoogleMavenMirror=https://maven.aliyun.com/repository/google`、`-PmavenCentralMirror=https://maven.aliyun.com/repository/central`。其他宿主须自行配置仓库；不要关闭 TLS 校验。

## 配置和展示

创建原生公共客户端，认证方式 `none`，开启长期登录并授权测试用户。在「协议配置 → 原生接入」开启表单，登记真实包名、安装签名 SHA-256 和稳定客户端标识；该标识填入 `nativeClientId`。

```java
AntAuthConfiguration configuration = new AntAuthConfiguration(
    "https://YOUR_ISSUER_HOST/oidc/YOUR_CLIENT_ID",
    "YOUR_CLIENT_ID", "https://YOUR_AUTHORIZATION_HOST",
    "https://YOUR_CALLBACK_HOST/mobile/android/callback",
    "YOUR_NATIVE_CLIENT_ID"
);
configuration.apis.put("orders", "https://YOUR_BUSINESS_API_HOST");
configuration.scope = "openid profile email offline_access";
AntAuthClient auth = AntAuthClient.configure(activity.getApplicationContext(), configuration);
auth.present(activity);
```

进程复用同一配置，不能以第二个配置覆盖现有客户端。向导按服务端步骤完成登录、注册/找回、MFA、资料、协议与授权同意；系统浏览器登录保留独立入口。邮件操作使用完整邮件链接入口，SDK 校验来源、应用和用途，不要求用户填写 token；首版没有自动邮件 OS 回接。

`scope` 在 `configure` 前设置，默认 `openid profile email offline_access`；SDK 规范化空白并要求包含 `openid`。短期登录可改为 `openid profile email`，不要求返回刷新令牌；请求 `offline_access` 时须在控制台启用长期登录。`getGrantedScope()` 返回实际授予的作用域。调用 `profile(false)` 核对 UserInfo 后，通过 `getUserInfo()` 读取副本；仅恢复本机登录不会自动填充用户资料。

## 回调和平台能力

宿主 Manifest 为 `cn.qianhome.antauth.sdk.AntAuthRedirectActivity` 添加精确 HTTPS intent-filter：`android:autoVerify="true"`、VIEW、DEFAULT、BROWSABLE，以及实际回调主机/路径。完整声明见 [Android 示例](../../examples/android/app/src/main/AndroidManifest.xml)。

回调主机发布真实包名/签名的 `assetlinks.json`，用 `adb shell pm get-app-links YOUR_PACKAGE` 检查 `verified`。Passkey 使用认证 RP 域名，可能不同于回调主机；RP 关联须包含 `delegate_permission/common.get_login_creds`，服务端签名指纹与本次安装一致。微信还需实际 OpenSDK AppID、微信平台包名/签名登记，见 [示例说明](../../examples/android/README.md)。

Turnstile 只使用独立挑战 WebView。缺少所需隔离能力时返回能力错误，不能绕过验证。Keystore 保护本机状态；刷新未知、进程中断或安全保存失败时重新登录，不重试旧刷新值。

`auth.request("orders", "/v1/orders", options, callback)` 在核心中附加 Bearer；`options` 可含 `method/headers/body`，返回 `{status,data}`。仅允许配置中的 HTTPS API 来源，拒绝重定向和认证头覆盖。`auth.revoke()` / `auth.logout()` 清除本机并报告服务端撤销是否确认；`startBrowserLogout()` 只打开认证中心的范围确认页。

构建通过不等于真实签名、域名关联、系统 Passkey 或真机闭环通过。逐项验收冷/热启动、取消、断网、必需步骤、恢复及撤销。完整步骤见 [快速开始](../../docs/quickstarts/android.md)。
