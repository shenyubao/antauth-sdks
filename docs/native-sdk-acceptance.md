# 移动与桌面 SDK 0.1.0 交付记录

本轮为本地开发交付，原生协议版本为 v1，新增数据库迁移 0073。没有发布生产、外部 npm/Maven/CocoaPods 仓库或正式域名关联。生产状态仍以 [生产记录](production.md) 为准。

## 实现范围

- Android、iOS、React Native、Electron、Tauri 提供可复用认证核心、成品认证界面和独立示例。React Native 组件展示 Android/iOS 原生认证向导，认证状态保留在原生侧。
- 同时支持系统浏览器 OIDC 和管理员显式启用的应用内表单。表单执行密码、邮箱/短信验证码、注册找回、MFA、首次/到期改密、协议、必需资料、账号关联及明确授权；企业邮箱发现、外部身份和 Linux Passkey 可通过隔离浏览器子流程接续。
- 原生事务凭据、版本与动作回执独立于控制台和浏览器 SSO。授权码与浏览器回接证明一次性使用；兑换校验原事务、receipt、verifier、state 和回调。浏览器 Passkey 附加因素不能提前建立业务会话或跳过改密。
- 各端校验 ID Token 签名、Issuer、Audience、Nonce、at_hash 和 UserInfo subject。可选 scope 必须包含 openid，公开状态返回实际授予范围；不请求 offline_access 时支持短期登录。
- SDK 管理系统安全存储、串行刷新和撤销，刷新结果不确定时重新登录。业务请求只能选择公开配置中登记的 HTTPS API 来源。退出本机授权与浏览器范围退出分别报告结果。
- Android、iOS、Windows、macOS 实现原生 Passkey 适配，Linux 使用系统浏览器。Turnstile 仅在隔离挑战页运行。
- 控制台增加原生身份配置、平台快速开始与公开配置生成。`/docs` 增加 React Native、Electron、Tauri 和 SDK 指南，所有原生示例下载包含本地 SDK 依赖。

## 已执行验证

以下为指定模块验证，不代表全局回归。

| 范围 | 实际结果 |
| --- | --- |
| 后端原生协议 | `test_native_auth.py` 17 项、`test_native_passkey_step_up.py` 8 项通过；涵盖隔离、复合外键、配置撤销、OTP、协议资料、企业发现、Passkey 来源及因素接续。两份文件均已在独立 PostgreSQL 17 验证。 |
| CLI 与关联文件 | `test_cli_example.py` 3 项、`test_mobile_associations.py` 2 项通过，含动态回环、精确 Host 和显式 Passkey 关系。 |
| 迁移 | `test_native_migration.py::test_native_0073_disabled_configuration_downgrade_upgrade` 在独立 PostgreSQL 17 通过，实际执行 0072→0073→0072→0073、保留旧应用/空间及 metadata check；`test_native_auth.py` 同时验证已有原生数据时拒绝有损回退。 |
| 控制台与回接组件 | `src/application-native-settings.test.tsx`、`src/application-onboarding.test.tsx`、`src/native-bridge.test.tsx` 共 10 项通过。 |
| 产品浏览器 | `developer-docs`、`application-quickstart`、`developer-examples`、`native-integration`、`passkey` 五份指定 spec 的 10 个不同场景分批通过，包含真实原生事务/PKCE/UserInfo/撤销与 Passkey 注册/登录/管理/重置。 |
| Android SDK | 两个指定测试类 9 项通过，其中签名验证覆盖 16 个加密场景；原生示例 Debug APK、两个 Release AAR 构建通过。 |
| iOS SDK | Swift Package 6 项通过，含 17 个签名验证场景；原生示例无签名 Simulator 构建通过。 |
| React Native | 组件 2 项及 TypeScript 检查通过；Android 四 ABI Debug APK、iOS 无签名 Simulator 构建通过；RN Android 默认 NDK 已统一为实际验证的 28.2.13676358。独立 npm 包原生依赖路径与宿主安装器幂等检查通过。 |
| 桌面 SDK | Electron 7 项、共享 UI 7 项、Tauri Rust 4 项及两个指定 UI 浏览器场景通过。真实 Electron 45 成品窗口验证受信 IPC 可用、外部文档 IPC 被拒绝。 |
| 桌面构建 | 两份示例 Vite 构建、Tauri 示例 cargo check、macOS 原生 Node-API 构建/加载及 Windows GNU 目标 cargo check 通过。 |
| 独立发行包 | 临时目录安装 npm 包、加载认证核心/UI/原生模块、解压 Rust crate 检查通过；Electron 源包在删除 SDK dist、空 npm 缓存后重新构建通过。最终 10 件 SDK 制品与 575 个源码文件 SHA-256 核对通过，五个平台下载包的缓存排除和必要构建配置检查通过；iOS 下载包在临时目录解压后的 AppAuth 准备通过。 |
| 契约与构建 | 已运行 pnpm generate:api、TypeScript、UI 边界检查、产品与文档构建。 |

既有 Passkey 浏览器用例的末标签及保存状态断言已随当前安全工作区更新，重跑完整认证场景通过。关联的认证、刷新、Passkey、改密、应用策略、企业邮箱发现与 SSO 文件还执行了指定模块复验，未运行全量后端/前端测试。

## 制品与使用入口

- [SDK 索引](../sdks/README.md)、[开发者接入说明](quickstarts/native-sdk.md)、[原生协议](native-protocol.md)。
- `pnpm build` 生成 `dist/docs/downloads/` 下的平台示例、`sdks.tar.gz` 及逐文件 SHA-256 清单。
- `pnpm package:native-sdks` 生成 `dist/native-sdks/` 下的版本化 npm 包、Rust crate、已构建的 Android AAR、Swift 源码及统一 manifest。桌面原生二进制仅适用于 manifest 标明的 OS/CPU；在其他目标平台从完整源码重新构建。

## 尚待实际环境验收

真实 Android 包名/签名、Apple Team/Bundle ID、App Links/Universal Links、RP 关联及 Passkey 系统面板尚需在签名设备验收。macOS/Windows 原生适配构建不代表实际系统认证通过，Windows/Linux 尚未在目标系统运行。真实 Apple、微信、企业身份源、短信/邮件供应商、锁屏、冷/热启动、断网和进程中断恢复需结合正式配置完成。

这些平台验收、生产迁移/发布和用户手动触发的全局回归继续保留待办。
