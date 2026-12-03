# 微信小程序接入示例

此目录提供 wx.login、AntAuth 浏览器流程、内存 Cookie 和 CSRF 辅助器，代码只填写公开配置。它不提供完整账号 UI、OIDC 客户端或持久登录恢复。应用必须继续完成协议、资料和 MFA 等服务器要求。

## 准备

1. 在 AntAuth「社会化身份源」建立微信小程序来源；仅服务端保存平台 AppID/Secret，启用并分配当前交互式应用。按需求开启池、应用及来源的注册开关。
2. 在小程序后台登记 AntAuth HTTPS API origin 为 request 合法域名。微信应用配置、部署和真实互操作尚未验收。
3. 使用支持 wx.request.cookies 的基础库（2.10.0 起），真机核对 Cookie 和网络行为。仅填 HTTPS origin，不含路径、末尾斜杠或 URL 凭据。

```js
import { createAntAuthMiniClient } from './client.js';

const auth = createAntAuthMiniClient({
  origin: 'https://auth-api.qianhome.cn',
  applicationId: 'YOUR_PUBLIC_APPLICATION_ID',
  connectionId: 'YOUR_PUBLIC_CONNECTION_ID',
});
const initial = await auth.refresh();
// 按 initial.captcha 配置取得当前流程的有效人机验证证明后，传入 login。
const current = await auth.login();
// 根据 current.account_link_pending / mfa_pending / needs_agreements / needs_profile 展示后续步骤。
```

上例适用于未要求 CAPTCHA 的池。要求 CAPTCHA 时，先按当前公开元数据完成提供方验证，再传 `auth.login({ captcha: { captcha_challenge_id, captcha_token } })`；小程序原生 CAPTCHA 界面未包含在本示例，不能省略服务器要求。不要将 code、token、响应头或请求体写入日志。

辅助器依次获取 context、调用 wx.login、向 `/social/{connectionId}/mini-login` 提交 code，并刷新 context。登录完成不等于已通过 MFA、协议和资料检查，也不自动产生 OIDC 令牌。应用应使用 auth.request 向相同应用的对应接口继续流程，例如 agreements、profile 和 MFA 接口；写入同时提供当前 flow_id。业务 OIDC 接入仍须授权码/S256 PKCE 的正式客户端流程。

## 登录时账号关联（0031，未发布）

来源启用“首次登录询问绑定”后，`mini-login` 成功可能只表示验证了微信身份。若 `current.account_link_pending` 非空，先展示“创建独立账号 / 绑定已有账号 / 取消”，不能跳过此步或自动根据邮箱合并。

用户明确选择后调用 `auth.chooseAccountLink("create")`、`auth.chooseAccountLink("existing")` 或 `auth.chooseAccountLink("cancel")`。创建受注册策略及 CAPTCHA 限制，所需证明通过第二个参数 `{ captcha: { captcha_challenge_id, captcha_token } }` 传入。

选择已有账号后，在服务端允许的方法范围内验证原账号，保持辅助器内的同一 flow。例如用户主动提交用户名/邮箱和密码时：

```js
let current = await auth.chooseAccountLink('existing');
await auth.request('/login', 'POST', {
  flow_id: current.flow_id,
  identifier: enteredIdentifier,
  password: enteredPassword,
  // 如当前配置需要，附本次登录的 CAPTCHA 证明。
});
current = await auth.refresh();
// 如有 mfa_pending，先完成真实 MFA 后再次 refresh。
if (current.account_link_pending?.can_confirm) {
  // 展示已验证账号，等待用户明确确认后才调用：
  current = await auth.chooseAccountLink('confirm');
}
```

不得把原密码留在页面数据、日志或持久存储。上述辅助器只处理请求接续，完整选择/密码/MFA 界面与原生 CAPTCHA 由接入方提供；真实小程序授权及真机验收仍待平台配置。详细接口和过期/撤销边界见 [账号关联](../../docs/account-link-choices.md)。

Cookie 仅保存在闭包内存，进程结束不恢复。auth.clear() 只清除本地内存，不撤销服务端会话；服务端退出应调用正式退出接口。网络结果不明确或 code 失效时重新 wx.login，不重放旧 code。AppSecret、session_key 和上游 access_token 都不进入小程序配置或存储。

## 验证

`node --test examples/wechat-mini/client.test.mjs` 仅验证请求编排、Cookie/CSRF、失败处理及无持久化行为，不代表微信真机联调完成。后端独立提供方契约和身份/撤销验证见 [社会化说明](../../docs/social-wechat.md)。

参考：[wx.request](https://developers.weixin.qq.com/miniprogram/dev/api/network/request/wx.request.html)、[code2Session](https://developers.weixin.qq.com/miniprogram/dev/server/API/user-login/api_code2session.html)。

## 在微信开发者工具运行示例

打开此目录，用自有小程序 AppID 替换项目设置中的演示 AppID。编辑 `config.js`，使用固定 HTTPS 认证域名。微信管理后台把该域名登记为 request 合法域名。

- 直接登录需要填写 AntAuth 应用及「微信小程序」来源 ID。启用手机号匹配时设置 `phoneMatching: true`，由用户点击小程序授权按钮，服务端验证 `phoneCode`。
- PC 扫码和 APP 拉起共用 `pages/login/index`。小程序从短时 `scene` 查找已分配应用，明确展示应用及确认码，提交 `wx.login` 与可选手机号凭证。APP 拉起模式从小程序回到原应用，再回认证页完成提交。
- WebView 示例接收自建应用提供的完整受信 OIDC 授权地址 `authorizeUrl`。在微信后台确认业务域名和其他允许的跳转域名，使用控制台上传的校验文件。业务服务应为每次授权生成 state、nonce 和 PKCE。客户端配置参数仅用于本地示例。
- 小程序直连示例可完成协议确认、资料补全、TOTP 设置及验证。需要 CAPTCHA 或 Passkey 时，业务客户端在其支持的界面完成对应验证，并使用同一 `auth.request` 延续当前 flow。跨场景分组验证可在每次重新微信登录后调用 `auth.verifyGroup(token)`。

运行 `node --test examples/wechat-mini/client.test.mjs` 验证客户端合同。微信审核、平台手机号授权和真机行为通过已注册小程序单独验收。
