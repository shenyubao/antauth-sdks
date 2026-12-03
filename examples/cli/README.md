# AntAuth CLI 示例

在压缩包或仓库根目录运行。控制台创建独立原生公共客户端，登记
`http://127.0.0.1:5188/callback`，给测试业务用户授予访问权限。

```sh
python3 -m venv .venv
.venv/bin/python -m pip install -r examples/cli/requirements.txt
.venv/bin/python -m examples.cli.login --issuer https://ISSUER_HOST/oidc/CLIENT_ID --client-id CLIENT_ID
```

用同一台机器上的浏览器完成登录。成功后终端显示经验证的用户 ID。
