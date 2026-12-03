"""Validation shared by the independent Web and CLI relying parties."""

import base64
import hashlib
import hmac
from urllib.parse import urlsplit

import httpx
import jwt


def validate_endpoint(url):
    parsed = urlsplit(url)
    if (
        not parsed.hostname
        or parsed.username is not None
        or parsed.password is not None
        or parsed.query
        or parsed.fragment
        or (
            parsed.scheme != "https"
            and not (
                parsed.scheme == "http"
                and parsed.hostname in {"127.0.0.1", "localhost", "::1"}
            )
        )
    ):
        raise ValueError("Invalid OIDC endpoint")
    return parsed


def read_metadata(http, issuer, *, with_logout=False):
    issuer_url = validate_endpoint(issuer)
    response = http.get(issuer + "/.well-known/openid-configuration")
    response.raise_for_status()
    data = response.json()
    if data["issuer"] != issuer or any(
        data[field] != issuer + "/" + suffix
        for field, suffix in (
            ("token_endpoint", "token"),
            ("userinfo_endpoint", "userinfo"),
            ("jwks_uri", "jwks"),
        )
    ):
        raise ValueError("Discovery does not match issuer")

    # An application can use its own issuer host with centralized browser login.
    browser_endpoints = [("authorization_endpoint", "authorize")]
    if with_logout:
        browser_endpoints.append(("end_session_endpoint", "logout"))
    for field, suffix in browser_endpoints:
        if validate_endpoint(data[field]).path != issuer_url.path + "/" + suffix:
            raise ValueError("Invalid browser endpoint in discovery")
    return data


def verified_user(http: httpx.Client, data, client_id, nonce, tokens):
    response = http.get(data["jwks_uri"])
    response.raise_for_status()
    keys = response.json()["keys"]
    header = jwt.get_unverified_header(tokens["id_token"])
    key = next(k for k in keys if k["kid"] == header["kid"])
    claims = jwt.decode(
        tokens["id_token"],
        jwt.PyJWK.from_dict(key).key,
        algorithms=["RS256"],
        audience=client_id,
        issuer=data["issuer"],
        options={"require": ["iss", "sub", "aud", "exp", "iat", "nonce", "sid", "at_hash"]},
    )
    expected_hash = base64.urlsafe_b64encode(
        hashlib.sha256(tokens["access_token"].encode()).digest()[:16]
    ).decode().rstrip("=")
    if not hmac.compare_digest(claims["nonce"], nonce) or not hmac.compare_digest(
        claims["at_hash"], expected_hash
    ):
        raise ValueError("ID token does not match the authentication request")

    response = http.get(
        data["userinfo_endpoint"],
        headers={"Authorization": "Bearer " + tokens["access_token"]},
    )
    response.raise_for_status()
    user = response.json()
    if user["sub"] != claims["sub"]:
        raise ValueError("UserInfo subject does not match the ID token")
    return claims, user
