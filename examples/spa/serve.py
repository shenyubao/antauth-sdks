"""Serve the compiled SPA demo on the callback origin from the guide."""

from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

DIST = Path(__file__).resolve().parent / "dist"


class DemoHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DIST, **kwargs)

    def do_GET(self):
        if urlsplit(self.path).path == "/callback":
            self.path = "/index.html"
        super().do_GET()

    def end_headers(self):
        self.send_header("Referrer-Policy", "no-referrer")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Cache-Control", "no-store")
        self.send_header(
            "Content-Security-Policy",
            "default-src 'self'; connect-src 'self' https: http://localhost:* http://127.0.0.1:*; "
            "base-uri 'none'; frame-ancestors 'none'",
        )
        super().end_headers()

    def log_message(self, *_):
        # Callback URLs carry authorization codes.
        pass


if __name__ == "__main__":
    if not (DIST / "index.html").is_file():
        raise SystemExit("缺少 SPA 构建产物，请先构建或重新下载示例。")
    with ThreadingHTTPServer(("127.0.0.1", 5187), DemoHandler) as server:
        print("AntAuth SPA 示例已启动：http://localhost:5187", flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
