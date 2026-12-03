用 Java 和 AppAuth 接入 Android 8.0 或更高版本。登录使用系统浏览器 Custom Tabs，并通过已验证的 Android App Links 返回应用。

## 创建应用并授权用户 {#configure}

1. 按[接入准备](/docs#prepare)创建「原生应用」，使用公共客户端 `none`，开启「长期登录」。
2. 登记 `https://YOUR_CALLBACK_HOST/mobile/android/callback`，并向测试业务用户授予访问权限。
3. 在「快速开始」复制 Client ID 和 Issuer。

## 配置 App Links {#association}

[下载 Android 示例](/docs/downloads/android.tar.gz)，解压并确定安装 APK 的包名及签名证书 SHA-256。使用与本次安装一致的签名。以下命令从压缩包根目录运行：

```sh
python3 scripts/generate-mobile-associations.py \
  --android-package com.example.yourapp \
  --android-sha256 YOUR_COLON_SEPARATED_SHA256 \
  --android-passkeys \
  --output ./association
```

在回调主机发布生成的 `/.well-known/assetlinks.json`，返回 JSON 且无重定向。原生 Passkey 还需在认证 RP 主机发布包含 `delegate_permission/common.get_login_creds` 的同一身份关联；`--android-passkeys` 显式生成这项关系。若两个主机不同，分别部署文件。仅使用浏览器 App Links 时可省略该参数。

## 构建并安装 {#run}

准备 Java 21、Android SDK 36、Build Tools 36.0.0。示例固定 Gradle 和 AppAuth 0.11.1。把参数替换成实际值：

<!-- quickstart:run android -->
```sh
cd examples/android
./gradlew :app:assembleDebug \
  -PauthIssuer=https://YOUR_ISSUER_HOST/oidc/YOUR_CLIENT_ID \
  -PauthClientId=YOUR_CLIENT_ID \
  -PauthPublicOrigin=YOUR_AUTHORIZATION_ORIGIN \
  -PauthNativeClientId=YOUR_NATIVE_CLIENT_ID \
  -PauthRedirectHost=YOUR_CALLBACK_HOST \
  -PauthApplicationId=com.example.yourapp
adb install app/build/outputs/apk/debug/app-debug.apk
adb shell pm get-app-links com.example.yourapp
```

等待回调域名显示 `verified`。若使用示例 debug 构建，发布用于该测试安装的证书指纹。正式域名应使用正式发布签名。

## 验证与排查 {#verify}

打开示例并点「使用系统浏览器登录」。用有访问权限的业务账号在浏览器登录并同意长期访问。回到应用后查看资料，并尝试撤销应用登录。示例使用 Android Keystore 保护本机认证状态。

- 域名一直未验证时，检查实际安装 APK 的包名及指纹、HTTPS 文件响应和系统网络。可运行 `adb shell pm verify-app-links --re-verify com.example.yourapp` 重新校验。
- 浏览器停在回调页面时，检查 `/mobile/android/callback` 是否与构建参数、控制台回调一致，以及设备是否允许打开应用支持的链接。
- 本地构建验证工具链，浏览器回跳与认证闭环以真机结果为准。

[Android App Links 验证](https://developer.android.com/training/app-links/verify-applinks) · [AppAuth Android](https://github.com/openid/AppAuth-Android)

## 原生 SDK 与认证界面 {#sdk}

示例使用下载包中的 Android SDK；公共配置显式传入，认证核心与界面分开。系统浏览器模式可省略 authNativeClientId；应用内表单请替换该标识，不保留占位值。应用内表单还需在「协议配置 → 原生接入」开启能力并登记包名和实际签名，设置对应 nativeClientId。完整流程、Passkey、安全存储和退出语义见[原生 SDK](/docs/quickstarts/native-sdk)。

使用独立 Issuer 域名时，将 authPublicOrigin 设置为发现文档中授权端点的受信 HTTPS 来源。它只包含协议和主机，不是 Issuer。
