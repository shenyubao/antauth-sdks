请选择与你的应用部署方式相符的示例。[服务端 Web](#server-web)由后端交换和保存令牌，[浏览器 SPA](#spa)在当前页面内存中处理登录结果。两个示例使用独立的 AntAuth 应用。

## 服务端 Web {#server-web}

1. 按[接入准备](/docs#prepare)创建「标准 Web 应用」。登记登录回调 `http://127.0.0.1:5186/callback` 和登出回调 `http://127.0.0.1:5186/logged-out`。
2. 在「访问授权」添加测试业务用户，从「快速开始」复制 Client ID 和 Issuer。默认示例使用 `none`。若应用配置为 `client_secret_basic`，在服务端环境中安全注入 `ANTAUTH_EXAMPLE_CLIENT_SECRET`。
3. [下载服务端 Web 示例](/docs/downloads/web.tar.gz)并解压。使用 Python 3.12+，从压缩包根目录运行：

<!-- quickstart:run web -->
```sh
python3 -m venv .venv
.venv/bin/python -m pip install -r examples/web/requirements.txt
ANTAUTH_EXAMPLE_CLIENT_ID=YOUR_CLIENT_ID \
ANTAUTH_EXAMPLE_ISSUER=https://YOUR_ISSUER_HOST/oidc/YOUR_CLIENT_ID \
.venv/bin/python -m uvicorn examples.web.app:app \
  --host 127.0.0.1 --port 5186 --no-access-log
```

打开 [http://127.0.0.1:5186](http://127.0.0.1:5186)，登录后验证页面显示用户资料，点击退出并在 AntAuth 确认。令牌和待交换状态留在示例服务器。浏览器持有 HttpOnly 会话 Cookie。示例的加密会话默认存放在压缩包根目录下的 `.local/example`。

## 浏览器 SPA {#spa}

1. 按[接入准备](/docs#prepare)创建「单页应用」。确认使用 `none`，登记 `http://localhost:5187/callback`，授权测试业务用户。
2. 复制 SPA 应用的 Client ID 和 Issuer。[下载 SPA 示例](/docs/downloads/spa.tar.gz)并解压。使用 Python 3.12+ 启动附带构建产物的本机服务器：

<!-- quickstart:run spa -->
```sh
cd examples/spa
python3 serve.py
```

3. 打开 [http://localhost:5187](http://localhost:5187)，填写复制的 Client ID 与 Issuer，点「打开登录窗口」。浏览器弹窗登录后回到原页面并显示已验证的 UserInfo 用户 ID。若选择「清除此页登录」，示例会丢弃当前内存中的用户资料。刷新页面也会清除本页状态。

示例源码在压缩包的 `examples/spa`，使用 `oauth4webapi`。弹窗从应用登记的来源返回授权响应，主页面验证来源窗口、state、Issuer 和 ID Token 后读取 UserInfo。授权请求上下文与令牌均留在内存中。

## 排查 {#troubleshooting}

- **回调失败**：对照各示例的协议、主机、端口和路径。SPA 示例使用 `localhost`，服务端示例使用 `127.0.0.1`。
- **SPA 请求被浏览器拒绝**：确保浏览器打开的来源与应用登记的回调来源相同。正式部署时改用实际 HTTPS 来源并登记其完整回调。
- **弹窗打不开**：允许当前示例站点打开弹窗，并从页面按钮重新发起。
- **服务端换令牌失败**：核对应用的令牌端点认证方式。选用 `client_secret_basic` 时确认服务端已注入对应密钥。

[Authing React 快速开始](https://docs.authing.cn/v2/quickstarts/spa/react.html) · [oauth4webapi](https://github.com/panva/oauth4webapi)
