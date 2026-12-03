用 Python 为交互式命令行工具添加 AntAuth 登录。用户通过同一台机器的系统浏览器完成登录，结果通过本机回环地址返回 CLI。

## 创建应用并授权用户 {#configure}

按[接入准备](/docs#prepare)创建「原生应用」，使用公共客户端 `none`。登记下面的精确回调，向测试业务用户授予访问权限，并在「快速开始」复制 Client ID 和 Issuer。

```text
http://127.0.0.1:5188/callback
```

## 运行示例 {#run}

[下载 CLI 示例](/docs/downloads/cli.tar.gz)并解压。在压缩包根目录运行，使用 Python 3.12 或更高版本：

<!-- quickstart:run cli -->
```sh
python3 -m venv .venv
.venv/bin/python -m pip install -r examples/cli/requirements.txt
.venv/bin/python -m examples.cli.login \
  --issuer https://YOUR_ISSUER_HOST/oidc/YOUR_CLIENT_ID \
  --client-id YOUR_CLIENT_ID
```

登记端口用于标识允许的回调；原生应用授权时允许仅端口变化。示例先监听系统分配的可用端口，再打开系统浏览器，换码时保持本次完整回调不变。

命令打开系统浏览器并等待约三分钟。登录后浏览器提示返回终端，终端显示经验证的用户 ID。示例在进程内存中完成授权码交换、ID Token 验证和 UserInfo 请求。

## 排查与取消 {#troubleshooting}

- **无法监听**：检查系统是否允许本机回环监听。无需释放 5188 端口；确认控制台登记的是原生应用、`127.0.0.1` 和 `/callback`。
- **没有打开浏览器**：检查系统默认浏览器设置，然后重新运行。示例适用于能从同一台机器打开浏览器的桌面终端。
- **取消或超时**：在托管页面取消授权，或在终端按 Ctrl+C。再次运行会创建新登录请求。
- **身份校验失败**：再次核对 Issuer、Client ID 和回调。回调校验无误后，使用拥有访问权限的业务用户重试。

[OAuth 2.0 原生应用回环回调](https://www.rfc-editor.org/rfc/rfc8252.html#section-7.3)
