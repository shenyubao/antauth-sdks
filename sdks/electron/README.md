# @antauth/electron 0.1.0

仅在 Electron 主进程创建认证核心。`@antauth/electron/host` 提供系统安全存储、原生 Passkey、受限 IPC 和单独的 Turnstile 窗口；`@antauth/react-ui` 为可选成品 UI，核心不依赖 React。

```js
import {createElectronClient,registerAuthIPC} from '@antauth/electron/host';
const lock=app.requestSingleInstanceLock();
if(!lock)app.quit();
const client=createElectronClient(publicConfiguration,window,lock);
const dispose=registerAuthIPC(client,window,'antauth-app://bundle/index.html');
window.once('closed',dispose);
```

公开配置为 `issuer,clientId,authorizationOrigin,redirectUri,nativeClientId`；可选 `apis:{orders:'https://api.example.com'}` 登记业务 API 来源。示例源见 `examples/electron`。主进程配置不能从 renderer 覆盖。`client.request('orders','/v1/orders',{method:'GET'})` 在主进程附加 Bearer，返回 `{status,data}`；拒绝未登记来源、绝对路径、自定义认证头和重定向。

核心支持系统浏览器授权码与 S256 PKCE，也支持原生事务的密码/验证码、注册恢复、MFA、资料、协议与明确同意。交换时验证 state/issuer、RS256 签名、audience、nonce、at_hash 及 UserInfo subject。只把公开 AuthState 发到界面；transaction bearer、授权码和令牌留在主进程。浏览器接续的片段通过短期 IP 回环页回传，并校验 state 与本次 handoff ID；支持同一事务多次接续。

安全存储使用异步 Electron safeStorage 和原子密文文件，拒绝 Linux `basic_text` 或未知后端；macOS/Windows 使用系统密钥保护。同一会话需要宿主的 OS 单实例锁。轮换前写入进行中状态；结果不确定、保存失败或中断后要求重新登录，不重试旧刷新凭据。

`revokeSession()` 清除本机并返回 `serverRevoked`，断网时明确未确认。`signOut()` 只打开系统浏览器的 RP 确认页，不传动态退出回调；返回 `browser_logout_unconfirmed` 提示，不假称浏览器退出已经完成。用户可另行撤销本机授权。

Windows/macOS Passkey 需要同目录的本地 `@antauth/desktop-passkey` 包；macOS 必须实际签名、嵌入 provisioning profile，设置 RP `webcredentials` 关联及 AASA。Linux 使用系统浏览器。Turnstile 隔离窗口不接收密码、transaction token 或 OAuth token。

构建：`npm install --ignore-scripts && npm run build && npm pack`。定向测试：`npm test`（先构建）。从包安装后不依赖仓库源码。SDK 和依赖按当前锁文件构建，外部仓库发布不属于此命令。

公开配置可选 `scope`（默认 `openid profile email offline_access`），会去重并规范化空格，必须包含 `openid`。可申请 `phone`、`rbac` 或应用自定义范围。`session.scope` 来自令牌响应中的实际授权范围；刷新响应未重复返回范围时沿用此前已授予范围。省略 `offline_access` 可建立短期会话，无刷新凭据时 `refresh()` 返回 `reauthentication_required`，需重新登录。
