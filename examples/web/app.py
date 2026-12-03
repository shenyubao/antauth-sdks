"""Independent OIDC relying party. Tokens and PKCE state stay encrypted on the server."""

import hashlib
import hmac
import json
import os
import secrets
import sqlite3
import time
from pathlib import Path
from urllib.parse import urlencode, urlsplit
import httpx
import jwt
from authlib.integrations.httpx_client import OAuth2Client
from cryptography.fernet import Fernet
from fastapi import FastAPI, Request, HTTPException, Form
from fastapi.exceptions import RequestValidationError
from fastapi.responses import RedirectResponse, FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field, ConfigDict

from examples.oidc import read_metadata, verified_user

app = FastAPI(docs_url=None, redoc_url=None, openapi_url=None)
ROOT = Path(__file__).resolve().parents[2]
COOKIE = "antauth_example_" + os.environ.get("ANTAUTH_EXAMPLE_CLIENT_ID", "default")


@app.exception_handler(RequestValidationError)
async def invalid_request(request, exc):
    return JSONResponse({"detail": "请求参数无效"}, status_code=422)


def settings():
    issuer = os.environ.get("ANTAUTH_EXAMPLE_ISSUER", "").rstrip("/")
    client = os.environ.get("ANTAUTH_EXAMPLE_CLIENT_ID", "")
    base = os.environ.get("ANTAUTH_EXAMPLE_ORIGIN", "http://127.0.0.1:5186").rstrip("/")
    if not issuer or not client:
        raise HTTPException(503, "请设置示例应用的 Issuer 和 Client ID")
    return issuer, client, base


def store():
    directory = Path(
        os.environ.get("ANTAUTH_EXAMPLE_DATA_DIR", str(ROOT / ".local/example"))
    )
    directory.mkdir(parents=True, mode=0o700, exist_ok=True)
    key = directory / "key"
    try:
        fd = os.open(key, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
        with os.fdopen(fd, "wb") as stream:
            stream.write(Fernet.generate_key())
    except FileExistsError:
        pass
    database = directory / "sessions.sqlite3"
    connection = sqlite3.connect(database)
    connection.execute("BEGIN IMMEDIATE")
    connection.execute(
        "CREATE TABLE IF NOT EXISTS sessions (id TEXT PRIMARY KEY, expires REAL NOT NULL, payload TEXT NOT NULL)"
    )
    columns = {row[1] for row in connection.execute("PRAGMA table_info(sessions)")}
    for column in ("sid", "subject"):
        if column not in columns:
            connection.execute(f"ALTER TABLE sessions ADD COLUMN {column} TEXT")
    connection.execute("CREATE INDEX IF NOT EXISTS ix_sessions_sid ON sessions(sid)")
    connection.execute(
        "CREATE TABLE IF NOT EXISTS logout_ids (jti TEXT PRIMARY KEY, expires REAL NOT NULL)"
    )
    connection.execute(
        "CREATE TABLE IF NOT EXISTS revoked_sessions (sid TEXT NOT NULL, subject TEXT NOT NULL, expires REAL NOT NULL, PRIMARY KEY(sid,subject))"
    )
    connection.commit()
    os.chmod(database, 0o600)
    return connection, Fernet(key.read_bytes())


def read(request):
    raw = request.cookies.get(COOKIE, "")
    db, cipher = store()
    try:
        row = db.execute(
            "SELECT expires,payload FROM sessions WHERE id=?",
            (hashlib.sha256(raw.encode()).hexdigest(),),
        ).fetchone()
        return (
            json.loads(cipher.decrypt(row[1].encode()))
            if row and row[0] > time.time()
            else None
        )
    finally:
        db.close()


def write(payload, response, old=None):
    raw = secrets.token_urlsafe(48)
    db, cipher = store()
    try:
        db.execute("BEGIN IMMEDIATE")
        sid = payload.get("op_sid")
        subject = payload.get("user", {}).get("sub")
        if (
            sid
            and db.execute(
                "SELECT 1 FROM revoked_sessions WHERE sid=? AND subject=? AND expires>?",
                (sid, subject, time.time()),
            ).fetchone()
        ):
            raise HTTPException(400, "平台会话已退出，请重新登录")
        if old:
            db.execute(
                "DELETE FROM sessions WHERE id=?",
                (hashlib.sha256(old.encode()).hexdigest(),),
            )
        db.execute("DELETE FROM sessions WHERE expires < ?", (time.time(),))
        db.execute(
            "INSERT INTO sessions(id,expires,payload,sid,subject) VALUES (?,?,?,?,?)",
            (
                hashlib.sha256(raw.encode()).hexdigest(),
                time.time() + 43200,
                cipher.encrypt(json.dumps(payload).encode()).decode(),
                sid,
                subject,
            ),
        )
        db.commit()
    finally:
        db.close()
    response.set_cookie(
        COOKIE,
        raw,
        max_age=43200,
        httponly=True,
        samesite="lax",
        secure=os.environ.get("ANTAUTH_SECURE_COOKIES", "0") == "1",
    )


def delete(request, response):
    db, _ = store()
    try:
        db.execute(
            "DELETE FROM sessions WHERE id=?",
            (hashlib.sha256(request.cookies.get(COOKIE, "").encode()).hexdigest(),),
        )
        db.commit()
    finally:
        db.close()
    response.delete_cookie(COOKIE)


def metadata():
    issuer, _, _ = settings()
    try:
        with httpx.Client(timeout=10, trust_env=False) as http:
            return read_metadata(http, issuer, with_logout=True)
    except Exception:
        raise HTTPException(503, "无法读取与 Issuer 匹配的发现文档") from None


def oauth(**kwargs):
    issuer, client, base = settings()
    secret = os.environ.get("ANTAUTH_EXAMPLE_CLIENT_SECRET")
    return OAuth2Client(
        client_id=client,
        client_secret=secret,
        redirect_uri=base + "/callback",
        scope="openid profile email rbac",
        code_challenge_method="S256",
        token_endpoint_auth_method="client_secret_basic" if secret else "none",
        timeout=10,
        trust_env=False,
        **kwargs,
    )


def csrf(request, payload):
    if not payload or not hmac.compare_digest(
        request.headers.get("x-csrf-token", ""), payload.get("csrf", "")
    ):
        raise HTTPException(403, "请求校验失败")
    origin = request.headers.get("origin")
    if origin and origin != settings()[2]:
        raise HTTPException(403, "请求来源错误")


@app.middleware("http")
async def headers(request, call_next):
    response = await call_next(request)
    response.headers["Cache-Control"] = "no-store"
    response.headers["Referrer-Policy"] = "no-referrer"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["X-Content-Type-Options"] = "nosniff"
    return response


@app.get("/")
def home():
    return FileResponse(ROOT / "dist/example.html")


@app.get("/login")
def login(request: Request):
    data = metadata()
    verifier = secrets.token_urlsafe(48)
    nonce = secrets.token_urlsafe(32)
    with oauth() as client:
        url, state = client.create_authorization_url(
            data["authorization_endpoint"], code_verifier=verifier, nonce=nonce
        )
    response = RedirectResponse(url, status_code=303)
    write(
        {
            "state": state,
            "nonce": nonce,
            "verifier": verifier,
            "csrf": secrets.token_hex(32),
            "started": time.time(),
        },
        response,
        request.cookies.get(COOKIE),
    )
    return response


@app.get("/callback")
def callback(request: Request):
    pending = read(request)
    query = request.query_params
    if (
        not pending
        or "verifier" not in pending
        or time.time() - pending["started"] > 600
        or len(query.multi_items()) != len(query)
        or not hmac.compare_digest(query.get("state", "").encode(), pending["state"].encode())
    ):
        raise HTTPException(400, "登录状态不匹配或已失效")
    # Consume RP state before exchanging: a concurrent or replayed callback cannot reuse it.
    db, _ = store()
    try:
        result = db.execute(
            "DELETE FROM sessions WHERE id=?",
            (hashlib.sha256(request.cookies.get(COOKIE, "").encode()).hexdigest(),),
        )
        db.commit()
        if result.rowcount != 1:
            raise HTTPException(400, "登录响应已使用")
    finally:
        db.close()
    if query.get("error"):
        raise HTTPException(400, "应用授权已取消")
    data = metadata()
    issuer, client_id, base = settings()
    if query.get("iss") != issuer:
        raise HTTPException(400, "授权响应来源不匹配")
    try:
        with oauth(state=pending["state"]) as client:
            tokens = client.fetch_token(
                data["token_endpoint"],
                authorization_response=str(request.url),
                code_verifier=pending["verifier"],
            )
        with httpx.Client(timeout=10, trust_env=False) as http:
            claims, user = verified_user(http, data, client_id, pending["nonce"], tokens)
    except Exception:
        raise HTTPException(400, "无法验证登录响应，请重新登录")
    response = RedirectResponse("/", status_code=303)
    write(
        {
            "tokens": dict(tokens),
            "user": user,
            "op_sid": claims["sid"],
            "csrf": secrets.token_hex(32),
        },
        response,
    )
    return response


@app.post("/backchannel-logout")
def backchannel_logout(logout_token: str = Form(..., max_length=12000)):
    issuer, client_id, _ = settings()
    try:
        header = jwt.get_unverified_header(logout_token)
        if header.get("alg") != "RS256" or header.get("typ") != "logout+jwt":
            raise ValueError()
        with httpx.Client(timeout=5, trust_env=False) as http:
            response = http.get(metadata()["jwks_uri"])
            response.raise_for_status()
            key = next(k for k in response.json()["keys"] if k["kid"] == header["kid"])
        claims = jwt.decode(
            logout_token,
            jwt.PyJWK.from_dict(key).key,
            algorithms=["RS256"],
            audience=client_id,
            issuer=issuer,
            options={
                "require": ["iss", "aud", "iat", "exp", "jti", "sub", "sid", "events"]
            },
        )
        if (
            claims["events"]
            != {"http://schemas.openid.net/event/backchannel-logout": {}}
            or "nonce" in claims
        ):
            raise ValueError()
        if any(
            not isinstance(claims[k], str) or not claims[k]
            for k in ("sid", "sub", "jti")
        ):
            raise ValueError()
        if time.time() - claims["iat"] > 120:
            raise ValueError()
    except Exception:
        raise HTTPException(400, "登出通知验证失败")
    db, _ = store()
    try:
        db.execute("BEGIN IMMEDIATE")
        db.execute("DELETE FROM logout_ids WHERE expires < ?", (time.time(),))
        db.execute("DELETE FROM revoked_sessions WHERE expires < ?", (time.time(),))
        # Persist a tombstone before deleting: a late callback cannot restore it.
        db.execute(
            "INSERT OR IGNORE INTO logout_ids VALUES (?,?)",
            (claims["jti"], claims["exp"]),
        )
        db.execute(
            "INSERT OR REPLACE INTO revoked_sessions VALUES (?,?,?)",
            (claims["sid"], claims["sub"], time.time() + 86400),
        )
        db.execute(
            "DELETE FROM sessions WHERE sid=? AND subject=?",
            (claims["sid"], claims["sub"]),
        )
        db.commit()
    finally:
        db.close()
    return {}


@app.get("/api/example/session")
def session(request: Request):
    payload = read(request)
    if not payload or "tokens" not in payload:
        return {
            "authenticated": False,
            "client_id": settings()[1],
            "issuer": settings()[0],
        }
    try:
        with httpx.Client(timeout=10, trust_env=False) as http:
            response = http.get(
                metadata()["userinfo_endpoint"],
                headers={
                    "Authorization": "Bearer " + payload["tokens"]["access_token"]
                },
            )
            response.raise_for_status()
            user = response.json()
    except Exception:
        response = JSONResponse(
            {
                "authenticated": False,
                "client_id": settings()[1],
                "issuer": settings()[0],
            }
        )
        delete(request, response)
        return response
    return {
        "authenticated": True,
        "user": user,
        "csrf_token": payload["csrf"],
        "client_id": settings()[1],
        "issuer": settings()[0],
    }


class Check(BaseModel):
    model_config = ConfigDict(extra="forbid")
    namespace: str = Field(min_length=1, max_length=100)
    resource: str = Field(min_length=1, max_length=100)
    operation: str = Field(min_length=1, max_length=100)


@app.post("/api/example/check")
def check(body: Check, request: Request):
    payload = read(request)
    csrf(request, payload)
    if "tokens" not in payload:
        raise HTTPException(401, "请先登录")
    issuer, client, base = settings()
    api_origin = issuer.split("/oidc/")[0]
    with httpx.Client(timeout=10, trust_env=False) as http:
        result = http.post(
            api_origin + "/api/auth/apps/" + client + "/authorization/check",
            json=body.model_dump(),
            headers={"Authorization": "Bearer " + payload["tokens"]["access_token"]},
        )
    if result.status_code != 200:
        raise HTTPException(401, "业务会话已失效，请重新登录")
    return result.json()


@app.post("/api/example/logout")
def logout(request: Request):
    payload = read(request)
    csrf(request, payload)
    if "tokens" not in payload:
        raise HTTPException(401, "请先登录")
    issuer, client, base = settings()
    state = secrets.token_urlsafe(32)
    target = (
        metadata()["end_session_endpoint"]
        + "?"
        + urlencode(
            {
                "client_id": client,
                "post_logout_redirect_uri": base + "/logged-out",
                "state": state,
            }
        )
    )
    response = JSONResponse({"redirect_to": target})
    write(
        {"logout_state": state, "csrf": secrets.token_hex(32)},
        response,
        request.cookies.get(COOKIE),
    )
    return response


@app.get("/logged-out")
def logged_out(request: Request):
    pending = read(request)
    if not pending or not hmac.compare_digest(
        pending.get("logout_state", ""), request.query_params.get("state", "")
    ):
        raise HTTPException(400, "登出状态不匹配")
    response = RedirectResponse("/", status_code=303)
    delete(request, response)
    return response


if (ROOT / "dist/assets").is_dir():
    app.mount("/assets", StaticFiles(directory=ROOT / "dist/assets"), name="assets")
