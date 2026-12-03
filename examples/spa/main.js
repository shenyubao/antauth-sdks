import * as oauth from "oauth4webapi";
import "./style.css";

const origin = location.origin;
const redirectUri = origin + "/callback";
const messageType = "antauth-spa-callback";
const form = document.querySelector("#login");
const submit = form.querySelector("button");
const output = document.querySelector("#result");
const clear = document.querySelector("#clear");

class SignInError extends Error {}

function localHttp(url) {
  return url.protocol === "http:" && ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
}

function endpoint(value) {
  const url = new URL(value);
  if ((!localHttp(url) && url.protocol !== "https:") || url.username || url.password || url.search || url.hash) {
    throw new SignInError("请输入有效的 HTTPS Issuer。本机测试可用回环 HTTP。");
  }
  return url;
}

function authorizationResponse(popup, authorizationUrl) {
  return new Promise((resolve, reject) => {
    function finish(error, url) {
      clearInterval(watch);
      clearTimeout(timeout);
      window.removeEventListener("message", receive);
      if (error) reject(error);
      else resolve(url);
    }
    function receive(event) {
      if (event.origin === origin && event.source === popup && event.data?.type === messageType &&
          typeof event.data.url === "string") {
        const url = new URL(event.data.url, origin);
        if (url.origin === origin && url.pathname === "/callback") finish(null, url);
      }
    }
    window.addEventListener("message", receive);
    const watch = setInterval(() => {
      if (popup.closed) finish(new SignInError("登录窗口已关闭。"));
    }, 250);
    const timeout = setTimeout(() => finish(new SignInError("登录超时，请重新打开登录窗口。")), 180_000);
    try {
      popup.location.replace(authorizationUrl.href);
    } catch {
      finish(new SignInError("无法打开登录窗口，请重试。"));
    }
  });
}

async function signIn(popup, issuerValue, clientId) {
  const issuer = endpoint(issuerValue.replace(/\/$/, ""));
  const client = { client_id: clientId, id_token_signed_response_alg: "RS256" };
  const network = () => ({
    [oauth.allowInsecureRequests]: localHttp(issuer),
    signal: AbortSignal.timeout(10_000),
  });
  const discovery = await oauth.discoveryRequest(issuer, network());
  const server = await oauth.processDiscoveryResponse(issuer, discovery);
  const authorize = endpoint(server.authorization_endpoint);
  if (authorize.pathname !== issuer.pathname + "/authorize" ||
      server.token_endpoint !== issuer.href + "/token" ||
      server.jwks_uri !== issuer.href + "/jwks" ||
      server.userinfo_endpoint !== issuer.href + "/userinfo") {
    throw new SignInError("发现文档与配置的 Issuer 不匹配。");
  }

  const verifier = oauth.generateRandomCodeVerifier();
  const state = oauth.generateRandomState();
  const nonce = oauth.generateRandomNonce();
  const challenge = await oauth.calculatePKCECodeChallenge(verifier);
  authorize.search = new URLSearchParams({
    client_id: clientId, redirect_uri: redirectUri, response_type: "code",
    scope: "openid profile email", state, nonce, code_challenge: challenge,
    code_challenge_method: "S256",
  });
  const callback = await authorizationResponse(popup, authorize);
  popup.close();
  if (callback.searchParams.get("iss") !== server.issuer) throw new SignInError("授权结果的 Issuer 不匹配。");
  const parameters = oauth.validateAuthResponse(server, client, callback, state);
  const response = await oauth.authorizationCodeGrantRequest(
    server, client, oauth.None(), parameters, redirectUri, verifier, network(),
  );
  const token = await oauth.processAuthorizationCodeResponse(server, client, response, { expectedNonce: nonce, requireIdToken: true });
  await oauth.validateApplicationLevelSignature(server, response, network());
  const identity = oauth.getValidatedIdTokenClaims(token);
  const info = await oauth.userInfoRequest(server, client, token.access_token, network());
  return oauth.processUserInfoResponse(server, client, identity.sub, info);
}

if (location.pathname === "/callback") {
  form.hidden = true;
  const callback = location.href;
  history.replaceState(null, "", "/callback");
  window.opener?.postMessage({ type: messageType, url: callback }, origin);
  output.textContent = "已收到登录响应。请返回原窗口。";
} else {
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const values = new FormData(form);
    clear.hidden = true;
    const popup = window.open("about:blank", "_blank", "popup");
    if (!popup) {
      output.textContent = "浏览器阻止了弹窗。允许此页面打开弹窗后重试。";
      return;
    }
    submit.disabled = true;
    output.textContent = "等待在新窗口完成登录…";
    try {
      const user = await signIn(popup, values.get("issuer").trim(), values.get("client").trim());
      output.textContent = "已验证的用户 ID " + user.sub;
      clear.hidden = false;
    } catch (error) {
      output.textContent = error instanceof SignInError ? error.message :
        "登录未完成。请检查访问授权、回调地址、Issuer 和浏览器网络。";
    } finally {
      popup.close();
      submit.disabled = false;
    }
  });
  clear.addEventListener("click", () => {
    output.textContent = "已清除此页登录状态。";
    clear.hidden = true;
  });
}
