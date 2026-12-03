"""Interactive AntAuth sign-in using the local system browser."""

import argparse
from base64 import b64encode
from hashlib import sha256
import hmac
import json
import secrets
import sys
import time
import webbrowser
from html import escape
from http.server import BaseHTTPRequestHandler, HTTPServer
from urllib.parse import parse_qs, urlsplit

import httpx
from authlib.integrations.httpx_client import OAuth2Client

from examples.oidc import read_metadata, verified_user

HOST = "127.0.0.1"
# Register http://127.0.0.1:5188/callback once; native IP loopback
# authorization permits the OS to allocate the actual listening port.
PORT = 0
CALLBACK_PATH = "/callback"
TIMEOUT = 180
CLEAR_CALLBACK = 'history.replaceState(null, "", location.pathname)'
CLEAR_CALLBACK_HASH = b64encode(sha256(CLEAR_CALLBACK.encode()).digest()).decode()


class LoginError(Exception):
    pass


class CallbackHandler(BaseHTTPRequestHandler):
    def setup(self):
        self.request.settimeout(2)
        super().setup()

    def log_message(self, *_):
        # The request line contains the short-lived authorization code.
        pass

    def do_GET(self):
        if self.headers.get_all("Host") != [f"{HOST}:{self.server.server_port}"]:
            self.reply(400, "回调主机校验失败。")
            return
        target = urlsplit(self.path)
        if target.path != CALLBACK_PATH:
            self.reply(404, "页面不存在。")
            return
        fields = parse_qs(target.query, keep_blank_values=True)
        if (
            any(len(values) != 1 for values in fields.values())
            or not hmac.compare_digest(
                fields.get("state", [""])[0].encode(), self.server.state.encode()
            )
            or fields.get("iss") != [self.server.issuer]
        ):
            self.reply(400, "回调校验失败。请完成终端发起的登录。")
            return
        error = fields.get("error", [""])[0]
        code = fields.get("code", [""])[0]
        if bool(error) == bool(code):
            self.reply(400, "回调缺少有效的授权结果。")
            return
        self.server.result = code, error
        self.reply(200, "已收到登录响应。请返回终端查看结果。")

    def reply(self, status, message):
        body = (
            '<!doctype html><meta charset="utf-8"><title>AntAuth CLI</title>'
            f"<p>{escape(message)}</p>"
            f"<script>{CLEAR_CALLBACK}</script>"
        ).encode()
        self.send_response(status)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("Referrer-Policy", "no-referrer")
        self.send_header(
            "Content-Security-Policy",
            f"default-src 'none'; script-src 'sha256-{CLEAR_CALLBACK_HASH}'; "
            "base-uri 'none'; frame-ancestors 'none'",
        )
        self.end_headers()
        self.wfile.write(body)


class CallbackServer(HTTPServer):
    def __init__(self, state, issuer):
        super().__init__((HOST, PORT), CallbackHandler)
        self.state = state
        self.issuer = issuer
        self.result = None

    def handle_error(self, *_):
        # A disconnected browser should not log request details.
        pass

    def wait(self, seconds):
        deadline = time.monotonic() + seconds
        while self.result is None:
            self.timeout = deadline - time.monotonic()
            if self.timeout <= 0:
                raise LoginError("登录超时，请重新运行命令。")
            self.handle_request()
        return self.result


def login(issuer, client_id, *, timeout=TIMEOUT, open_browser=webbrowser.open):
    state, nonce, verifier = (secrets.token_urlsafe(48) for _ in range(3))
    try:
        callback = CallbackServer(state, issuer)
    except OSError:
        raise LoginError("无法监听本机回环地址。请检查端口是否占用或被系统阻止。") from None

    with callback, httpx.Client(timeout=10, trust_env=False) as http, OAuth2Client(
        client_id=client_id,
        redirect_uri=f"http://{HOST}:{callback.server_port}{CALLBACK_PATH}",
        scope="openid profile email",
        code_challenge_method="S256",
        token_endpoint_auth_method="none",
        timeout=10,
        trust_env=False,
    ) as client:
        metadata = read_metadata(http, issuer)
        url, _ = client.create_authorization_url(
            metadata["authorization_endpoint"], state=state, nonce=nonce, code_verifier=verifier
        )
        if not open_browser(url):
            raise LoginError("无法打开系统浏览器。请检查默认浏览器设置。")
        code, error = callback.wait(timeout)
        if error:
            raise LoginError("授权已取消或被拒绝。请检查用户的应用访问权限。")
        callback.server_close()
        tokens = client.fetch_token(
            metadata["token_endpoint"],
            grant_type="authorization_code",
            code=code,
            code_verifier=verifier,
        )
        _, user = verified_user(http, metadata, client_id, nonce, tokens)
        return user["sub"]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--issuer", required=True)
    parser.add_argument("--client-id", required=True)
    args = parser.parse_args()
    try:
        subject = login(args.issuer.rstrip("/"), args.client_id)
    except KeyboardInterrupt:
        print("已取消登录。", file=sys.stderr)
        return 130
    except LoginError as exc:
        print(str(exc), file=sys.stderr)
        return 1
    except Exception:
        print("无法验证登录。请检查 AntAuth 配置与网络后重新登录。", file=sys.stderr)
        return 1
    print("已验证的用户 ID " + json.dumps(subject, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
