# AntAuth 服务端 Web 示例

登记 `http://127.0.0.1:5186/callback` 和 `http://127.0.0.1:5186/logged-out`，给测试业务用户授予访问权限。使用标准 Web 应用。在压缩包根目录运行：

```sh
python3 -m venv .venv
.venv/bin/python -m pip install -r examples/web/requirements.txt
ANTAUTH_EXAMPLE_ISSUER=https://ISSUER_HOST/oidc/CLIENT_ID \
ANTAUTH_EXAMPLE_CLIENT_ID=CLIENT_ID \
.venv/bin/python -m uvicorn examples.web.app:app --host 127.0.0.1 --port 5186 --no-access-log
```

打开 http://127.0.0.1:5186。标准 Web 应用配置为机密客户端时，通过服务端环境安全注入 `ANTAUTH_EXAMPLE_CLIENT_SECRET`。
