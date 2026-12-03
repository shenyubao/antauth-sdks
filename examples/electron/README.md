# Electron 示例

提供 Windows/macOS/Linux 共用的 React 认证界面。认证与安全存储仅在主进程执行；renderer 不读取令牌。需要 Node.js 22.13+、Electron 45、已构建的本仓库 SDK。源码检出后先执行仓库的 `pnpm package:native-sdks`。

1. 创建 AntAuth 原生应用，公开客户端 `none`，启用长期登录和原生认证。添加实际平台客户端配置与业务用户访问授权。
2. 保存登录回调 `http://127.0.0.1:5189/callback`。运行时使用 OS 随机端口；仅原生 IP 回环地址按后端策略匹配端口。
3. 复制 `auth.config.example.json` 为 `auth.config.json`，填入 Client ID、Issuer、中心授权来源及已登记 nativeClientId。不要填写任何客户端密钥。
4. 从本目录执行：

```sh
pnpm install
pnpm start
```

默认占位配置阻止登录。验证密码/验证码/注册恢复、MFA、资料与条款、明确授权、重启恢复、刷新及撤销；外部身份使用系统浏览器一次性回接。Turnstile 单独打开隔离窗口。原生 Passkey 在 Windows/macOS 调用系统 API，Linux 走浏览器；macOS 必须签名并嵌入真实 provisioning profile，配置 RP 的 `webcredentials` 和 AASA。

Linux 需要系统 Secret Service；无密钥服务时拒绝持久化，不会明文降级。应用使用系统单实例锁，禁止两个进程轮换同一刷新授权。刷新超时或中断后必须重新登录。「撤销此设备登录」会明确报告服务端撤销是否确认；系统浏览器退出范围由平台确认页选择。开发构建、真实签名和每个目标 OS 的验收应分别记录。
