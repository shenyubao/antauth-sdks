# AntAuth SDK 0.1.0

五端SDK共用原生认证事务v1；系统浏览器模式继续使用标准OIDC授权码与S256 PKCE。应用内表单由管理员在原生应用的协议配置中显式启用。

| 平台 | 包 | 成品界面 |
| --- | --- | --- |
| Android | [Android Library](android/README.md) | 原生认证Activity |
| iOS | [Swift Package](ios/README.md) | SwiftUI认证界面/宿主展示入口 |
| React Native | [@antauth/react-native](react-native/README.md) | RN认证组件 |
| Electron | [@antauth/electron](electron/README.md) | [共享React认证界面](react-ui/README.md) |
| Tauri | [Rust插件与JS桥](tauri/README.md) | [共享React认证界面](react-ui/README.md) |

公开配置包括Issuer、Client ID、授权来源、回调和可选客户端身份标识、scope及业务API来源。scope必须包含openid，默认请求openid profile email offline_access；可按实际需要使用短期会话或自定义范围。示例的占位配置会阻止登录，须替换为实际值；移动两端使用独立应用与签名配置。平台最低版本与工具链见对应README。

源包可通过项目`pnpm build`生成的`/docs/downloads/sdks.tar.gz`获得；`pnpm package:native-sdks`构建版本化安装包。每个示例包包含其本地SDK依赖，首次构建仍需获取声明的第三方依赖。此版本不自动发布到外部包仓库。

认证核心管理事务凭据、授权码、令牌、安全存储、刷新轮换与撤销；成品界面只消费公开步骤和用户资料。SDK的浏览器回跳、原生Passkey、域名关联及安全存储需逐平台验证。测试替身和无签名构建不能替代实际系统验收。

协议合同见[原生事务v1](../docs/native-protocol.md)，完整接入指南见[开发者文档](../docs/quickstarts/native-sdk.md)。实际通过的构建/测试与未验证项记录在[ChangeLog](../ChangeLog.md)及[roadmap](../docs/roadmap.md)。
