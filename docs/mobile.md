# 移动端与桌面端接入

AntAuth提供Android、iOS、React Native、Electron和Tauri的SDK、认证界面与示例。源码位于`sdks/`，示例位于`examples/`。SDK首版为0.1.0，原生事务协议为v1。各端同时提供系统浏览器OIDC和应用内认证流程。

## 接入入口

| 平台 | 在线指南 | 默认要求 |
| --- | --- | --- |
| Android | [Android](/docs/quickstarts/android) | Android 8.0+，实际包名/签名与App Links |
| iOS | [iOS](/docs/quickstarts/ios) | iOS 17.4+，实际Team/Bundle ID与HTTPS认证回调 |
| React Native | [React Native](/docs/quickstarts/react-native) | 新架构；复用Android/iOS核心 |
| Electron | [Electron](/docs/quickstarts/electron) | 主进程认证、系统安全存储、本机动态回环 |
| Tauri | [Tauri](/docs/quickstarts/tauri) | Rust认证、系统密钥库、本机动态回环 |

完整SDK行为见[原生SDK说明](quickstarts/native-sdk.md)，API合同见[事务协议](native-protocol.md)。构建、安装和宿主集成示例以各SDK/示例README为准。

## 应用与协议

每个平台使用独立原生公共客户端，认证方式固定`none`、S256 PKCE，不分发客户端密钥。应用准入继续按工作空间业务用户检查。开启长期登录后，请求`offline_access`及明确授权同意。

系统浏览器模式使用标准OIDC，保留浏览器SSO。移动端使用HTTPS App Links/Universal Links，桌面和CLI先监听系统分配的IP loopback端口。授权回调仅允许端口变化，兑换使用本次完整URI；登出回调继续精确匹配。

应用内表单需在控制台「协议配置 → 原生接入」显式开启。版本化事务使用独立Bearer凭据，不导入控制台或系统浏览器Cookie。密码、短信或邮箱验证码成功后继续执行MFA、改密、账号关联、协议、必需资料和授权同意等门禁；最终仍通过一次性授权码和PKCE兑换令牌。

原生表单不自行建立系统浏览器SSO。原生事务、安全浏览器子流程与浏览器共享认证的退出范围需要分别核对。

## 平台与域名关联

使用`scripts/generate-mobile-associations.py`生成实际Android包名/签名及Apple Team/Bundle ID对应的关联文件。Android原生Passkey需加`--android-passkeys`生成`common.get_login_creds`关系，并在RP主机部署。不得将演示身份发布为正式关联。文件应在对应主机`/.well-known/`通过HTTPS返回JSON且无重定向。

回调主机和Passkey RP可能不同，需分别按用途配置。Android原生Passkey使用Credential Manager并校验签名派生的精确来源；Apple使用AuthenticationServices及RP的`webcredentials`关联。Windows/macOS桌面使用系统原生适配，Linux使用系统浏览器交接。原生来源配置不扩大已有浏览器WebAuthn来源。

Turnstile仅在隔离验证页面运行，页面不接触密码、事务凭据或业务令牌。社会化、企业SSO、邮件链接及浏览器Passkey通过短期一次性交接票据和回接receipt继续父事务，不能仅通过轮询取走浏览器身份。

## 安全存储与恢复

Android使用Keystore加密无备份文件，Apple移动端使用ThisDeviceOnly Keychain。桌面认证状态保留在Electron主进程或Rust侧，由系统安全存储保护；Linux不自动降级为明文。存储按应用/Issuer/Client ID隔离。

刷新和撤销串行执行，桌面需保持单实例及跨进程互斥。轮换前写入进行中状态，成功后先原子保存新状态。遇到超时、进程中断或保存失败导致结果不确定时，清理不确定授权并重新登录，不重试旧刷新值。

撤销本应用登录与系统浏览器范围退出是不同操作。网络失败时明确显示服务端撤销未确认。浏览器退出由托管确认页执行，不能把“已打开确认页”记为“已退出”。SDK和示例不打印令牌、授权码、回调URL或原始协议错误。

## 交付与验收

`pnpm build`生成开发者文档及带本地SDK源码的示例包；`pnpm package:native-sdks`构建SDK安装包。源码发行包含版本、许可证与逐文件SHA-256清单，包内本地依赖应可在仓库外解析。

模块测试、示例构建、真实认证闭环及签名真机验收分别记录。真实包名/签名、Team/Bundle ID、外部身份源和RP域名由接入方配置。编译或模拟测试通过不能替代App Links/Universal Links、系统Passkey、冷/热启动、锁屏及断网进程恢复验收。

实际验证状态见[ChangeLog](../ChangeLog.md)和[路线图](roadmap.md)。未验证的平台、真实供应商及签名配置保留待办；本轮不自动发布生产或执行产品全局回归。
