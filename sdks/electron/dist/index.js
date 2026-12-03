// src/index.ts
import { createHash, randomUUID as randomUUID2 } from "node:crypto";
import { join as join2 } from "node:path";
import * as oauth from "oauth4webapi";

// src/storage.ts
import { randomUUID } from "node:crypto";
import { mkdir, readFile, open, rename, unlink } from "node:fs/promises";
import { join } from "node:path";
var EncryptedSessionStore = class {
  constructor(directory, encryption, namespace) {
    this.directory = directory;
    this.encryption = encryption;
    if (!/^[a-f0-9]{64}$/.test(namespace)) throw new Error("Invalid store namespace");
    this.file = join(directory, namespace + ".session");
  }
  file;
  async ready() {
    if (!await this.encryption.isAsyncEncryptionAvailable()) throw new Error("secure_storage_unavailable");
    if (process.platform === "linux" && ["basic_text", "unknown", void 0].includes(this.encryption.getSelectedStorageBackend?.()))
      throw new Error("secure_storage_unavailable");
    await mkdir(this.directory, { recursive: true, mode: 448 });
  }
  async read() {
    await this.ready();
    let raw;
    try {
      raw = await readFile(this.file);
    } catch (error) {
      if (error.code === "ENOENT") return null;
      throw error;
    }
    const result = await this.encryption.decryptStringAsync(raw);
    const value = JSON.parse(result.result);
    if (result.shouldReEncrypt) await this.write(value);
    return value;
  }
  async write(value) {
    await this.ready();
    const encrypted = await this.encryption.encryptStringAsync(JSON.stringify(value));
    const temporary = this.file + "." + randomUUID() + ".tmp";
    try {
      const descriptor = await open(temporary, "wx", 384);
      try {
        await descriptor.writeFile(encrypted);
        await descriptor.sync();
      } finally {
        await descriptor.close();
      }
      await rename(temporary, this.file);
      if (process.platform !== "win32") {
        const dir = await open(this.directory, "r");
        try {
          await dir.sync();
        } finally {
          await dir.close();
        }
      }
    } finally {
      await unlink(temporary).catch(() => {
      });
    }
  }
  async clear() {
    await unlink(this.file).catch((error) => {
      if (error.code !== "ENOENT") throw error;
    });
  }
};

// src/loopback.ts
import { createServer } from "node:http";
import { timingSafeEqual } from "node:crypto";
var same = (a, b) => Buffer.byteLength(a) === Buffer.byteLength(b) && timingSafeEqual(Buffer.from(a), Buffer.from(b));
var Loopback = class {
  server;
  finish;
  fail;
  timer;
  settled = false;
  handoff = "";
  uri = "";
  async listen(template, privateState, issuer, kind = "oidc") {
    const url = new URL(template);
    if (url.protocol !== "http:" || url.hostname !== "127.0.0.1" || url.search || url.hash || url.username || url.password) throw new Error("invalid_loopback");
    this.server = createServer(async (request, response) => {
      const reply = (status, body, type = "text/plain; charset=utf-8") => {
        response.writeHead(status, { "Content-Type": type, "Cache-Control": "no-store", "Referrer-Policy": "no-referrer", "Content-Security-Policy": "default-src 'none'; script-src 'unsafe-inline'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'" });
        response.end(body);
      };
      const target = new URL(request.url || "/", this.uri);
      if (request.headers.host !== new URL(this.uri).host || target.pathname !== url.pathname) {
        reply(404, "\u9875\u9762\u4E0D\u5B58\u5728");
        return;
      }
      let fields;
      if (kind === "handoff" && request.method === "GET") {
        reply(200, `<!doctype html><meta charset="utf-8"><title>AntAuth</title><p id="status">\u6B63\u5728\u8FD4\u56DE\u5E94\u7528\u2026</p><script>const value=location.hash.slice(1);history.replaceState(null,'',location.pathname);fetch(location.pathname,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:value}).then(r=>{document.getElementById('status').textContent=r.ok?'\u5DF2\u8FD4\u56DE\u5E94\u7528\uFF0C\u53EF\u4EE5\u5173\u95ED\u6B64\u9875\u3002':'\u56DE\u8C03\u672A\u9A8C\u8BC1\uFF0C\u8BF7\u8FD4\u56DE\u5E94\u7528\u91CD\u8BD5\u3002'});</script>`, "text/html; charset=utf-8");
        return;
      }
      if (kind === "handoff" && request.method === "POST") {
        if (request.headers.origin !== new URL(this.uri).origin || request.headers["content-type"] !== "application/x-www-form-urlencoded") {
          reply(400, "\u56DE\u8C03\u65E0\u6548");
          return;
        }
        let raw = "";
        for await (const part of request) {
          raw += part;
          if (raw.length > 16384) {
            reply(413, "\u56DE\u8C03\u8FC7\u957F");
            return;
          }
        }
        fields = new URLSearchParams(raw);
      } else if (request.method === "GET") fields = target.searchParams;
      else {
        reply(405, "\u8BF7\u6C42\u65B9\u6CD5\u4E0D\u652F\u6301");
        return;
      }
      const keys = [...fields.keys()];
      if (this.settled || new Set(keys).size !== keys.length || !same(fields.get("state") || "", privateState) || kind === "oidc" && (fields.get("iss") !== issuer || Boolean(fields.get("code")) === Boolean(fields.get("error"))) || kind === "handoff" && (!this.finish || fields.get("handoff_id") !== this.handoff || !fields.get("receipt"))) {
        reply(400, "\u56DE\u8C03\u6821\u9A8C\u5931\u8D25");
        return;
      }
      const value = Object.fromEntries(fields);
      this.settled = true;
      reply(200, `<!doctype html><meta charset="utf-8"><p>\u5DF2\u8FD4\u56DE\u5E94\u7528\uFF0C\u53EF\u4EE5\u5173\u95ED\u6B64\u9875\u3002</p><script>history.replaceState(null,'',location.pathname)</script>`, "text/html; charset=utf-8");
      clearTimeout(this.timer);
      this.finish?.(value);
      this.finish = void 0;
      if (kind !== "handoff") this.server?.close();
    });
    this.server.requestTimeout = 3e3;
    this.server.headersTimeout = 3e3;
    await new Promise((resolve, reject) => {
      this.server.once("error", reject);
      this.server.listen(0, "127.0.0.1", resolve);
    });
    const address = this.server.address();
    if (!address || typeof address === "string") throw new Error("invalid_loopback");
    url.port = String(address.port);
    this.uri = url.href;
    return this;
  }
  wait(timeout = 18e4, handoff = "") {
    this.settled = false;
    this.handoff = handoff;
    return new Promise((resolve, reject) => {
      this.finish = resolve;
      this.fail = reject;
      this.timer = setTimeout(() => {
        this.close();
        reject(new Error("browser_timeout"));
      }, timeout);
    });
  }
  close() {
    clearTimeout(this.timer);
    this.server?.close();
    if (!this.settled) {
      this.settled = true;
      this.fail?.(new Error("cancelled"));
    }
  }
};

// src/index.ts
var SafeError = class extends Error {
  constructor(code, message, retryAfter) {
    super(message);
    this.code = code;
    this.retryAfter = retryAfter;
  }
};
var endpoint = (value) => {
  const url = new URL(value);
  if (url.protocol !== "https:" && !(url.protocol === "http:" && ["127.0.0.1", "localhost", "[::1]"].includes(url.hostname)) || url.username || url.password || url.search || url.hash) throw new SafeError("configuration", "\u8BF7\u8F93\u5165\u5B8C\u6574\u7684 HTTPS \u8BA4\u8BC1\u914D\u7F6E\u3002");
  return url;
};
var instances = /* @__PURE__ */ new Set();
var AntAuthClient = class {
  constructor(config, host) {
    this.config = config;
    this.host = host;
    endpoint(config.issuer);
    endpoint(config.authorizationOrigin);
    this.scope = [...new Set((config.scope ?? "openid profile email offline_access").trim().split(/\s+/))].join(" ");
    if (!this.scope.split(" ").includes("openid") || !this.scope.split(" ").every((value) => /^[\x21\x23-\x5B\x5D-\x7E]+$/.test(value))) throw new SafeError("configuration", "scope \u5FC5\u987B\u5305\u542B openid\uFF0C\u4E14\u4EC5\u4F7F\u7528\u6709\u6548\u7684\u8303\u56F4\u540D\u79F0\u3002");
    if (!config.clientId || /YOUR_|UNCONFIGURED|example\.invalid/i.test(JSON.stringify(config))) throw new SafeError("configuration", "\u8BF7\u5148\u586B\u5199\u5B9E\u9645\u7684\u516C\u5F00\u5E94\u7528\u914D\u7F6E\u3002");
    const origin = endpoint(config.authorizationOrigin);
    if (origin.pathname !== "/") throw new SafeError("configuration", "authorizationOrigin \u53EA\u586B\u5199\u534F\u8BAE\u548C\u4E3B\u673A\u3002");
    const callback = endpoint(config.redirectUri);
    if (callback.protocol !== "http:" || callback.hostname !== "127.0.0.1") throw new SafeError("configuration", "\u684C\u9762\u793A\u4F8B\u9700\u8981 127.0.0.1 \u56DE\u73AF\u56DE\u8C03\u3002");
    if (!host.singleInstanceLock) throw new SafeError("session_in_use", "\u5BBF\u4E3B\u5FC5\u987B\u5148\u53D6\u5F97\u7CFB\u7EDF\u5355\u5B9E\u4F8B\u9501\u3002");
    for (const api of Object.values(config.apis || {})) {
      const value = endpoint(api);
      if (value.protocol !== "https:" || value.pathname !== "/") throw new SafeError("configuration", "\u4E1A\u52A1 API \u5FC5\u987B\u914D\u7F6E\u56FA\u5B9A\u7684 HTTPS \u6765\u6E90\u3002");
    }
    this.namespace = createHash("sha256").update(config.issuer + "\0" + config.clientId).digest("hex");
    if (instances.has(this.namespace)) throw new SafeError("session_in_use", "\u540C\u4E00\u5E94\u7528\u7684\u8BA4\u8BC1\u5BA2\u6237\u7AEF\u5DF2\u5B58\u5728\u3002");
    instances.add(this.namespace);
    this.store = new EncryptedSessionStore(join2(host.dataDirectory, "antauth"), host.encryption, this.namespace);
  }
  state = { status: "signed_out", busy: false };
  listeners = /* @__PURE__ */ new Set();
  queue = Promise.resolve();
  server;
  saved;
  transaction;
  transactionToken = "";
  verifier = "";
  expectedState = "";
  nonce = "";
  redirect = "";
  loopback;
  captchaProof = {};
  captchaAction = "";
  pendingSms = {};
  smsRegistrationCaptcha = false;
  store;
  namespace;
  disposed = false;
  disposal = new AbortController();
  scope;
  async getState() {
    return structuredClone(this.state);
  }
  subscribe(listener) {
    this.listeners.add(listener);
    listener(structuredClone(this.state));
    return () => this.listeners.delete(listener);
  }
  publish(value) {
    this.state = { ...this.state, ...value };
    for (const listener of this.listeners) {
      try {
        listener(structuredClone(this.state));
      } catch {
      }
    }
    return structuredClone(this.state);
  }
  run(operation) {
    const result = this.queue.then(async () => {
      if (this.disposed) throw new SafeError("disposed", "\u8BA4\u8BC1\u5BA2\u6237\u7AEF\u5DF2\u5173\u95ED\u3002");
      this.publish({ busy: true, error: void 0 });
      try {
        return await operation();
      } catch (error) {
        if (this.transaction?.step.type === "complete") {
          this.clearTransaction();
          this.publish({ status: "signed_out", step: void 0, session: void 0 });
        }
        if (!this.transaction && this.state.status !== "authenticated") {
          this.clearTransaction();
          this.publish({ status: "signed_out", step: void 0, session: void 0 });
        }
        const safe = error instanceof SafeError ? error : new SafeError("authentication_failed", "\u8BA4\u8BC1\u672A\u5B8C\u6210\uFF0C\u8BF7\u68C0\u67E5\u7F51\u7EDC\u548C\u5E94\u7528\u914D\u7F6E\u540E\u91CD\u8BD5\u3002");
        this.publish({ error: { code: safe.code, message: safe.message, ...safe.retryAfter ? { retryAfter: safe.retryAfter } : {} } });
        throw safe;
      } finally {
        this.publish({ busy: false });
      }
    });
    this.queue = result.catch(() => {
    });
    return result;
  }
  signal() {
    return AbortSignal.any([AbortSignal.timeout(15e3), this.disposal.signal]);
  }
  network() {
    return { [oauth.allowInsecureRequests]: new URL(this.config.issuer).protocol === "http:", signal: this.signal() };
  }
  async metadata() {
    if (this.server) return this.server;
    const issuer = endpoint(this.config.issuer);
    const response = await oauth.discoveryRequest(issuer, this.network());
    const server = await oauth.processDiscoveryResponse(issuer, response);
    for (const [name, suffix] of [["token_endpoint", "token"], ["userinfo_endpoint", "userinfo"], ["jwks_uri", "jwks"], ["revocation_endpoint", "revoke"]])
      if (server[name] !== issuer.href + "/" + suffix) throw new SafeError("discovery_mismatch", "\u53D1\u73B0\u6587\u6863\u4E0E Issuer \u4E0D\u5339\u914D\u3002");
    const authorization = endpoint(String(server.authorization_endpoint));
    if (authorization.origin !== new URL(this.config.authorizationOrigin).origin || authorization.pathname !== issuer.pathname + "/authorize") throw new SafeError("discovery_mismatch", "\u6388\u6743\u7AEF\u70B9\u4E0E\u5DF2\u914D\u7F6E\u7684\u8BA4\u8BC1\u6765\u6E90\u4E0D\u5339\u914D\u3002");
    this.server = server;
    return server;
  }
  client() {
    return { client_id: this.config.clientId, id_token_signed_response_alg: "RS256" };
  }
  transactionURL() {
    return this.config.authorizationOrigin.replace(/\/$/, "") + "/api/auth/native/v1/apps/" + encodeURIComponent(this.config.clientId) + "/transactions";
  }
  async api(path, body) {
    const response = await fetch(this.transactionURL() + path, { method: body === void 0 ? "GET" : "POST", headers: { "Content-Type": "application/json", ...this.transactionToken ? { Authorization: "Bearer " + this.transactionToken } : {} }, body: body === void 0 ? void 0 : JSON.stringify(body), redirect: "error", signal: this.signal() });
    if (!response.ok) {
      if (response.status === 409 && this.transaction && body !== void 0) {
        let latest;
        try {
          latest = await this.api("/" + this.transaction.transaction_id);
        } catch {
          this.clearTransaction();
          this.publish({ status: "signed_out", step: void 0, session: void 0 });
          throw new SafeError("transaction_invalidated", "\u5E94\u7528\u8BA4\u8BC1\u914D\u7F6E\u5DF2\u66F4\u65B0\uFF0C\u8BF7\u91CD\u65B0\u5F00\u59CB\u767B\u5F55\u3002");
        }
        if (latest.step.type === "complete") {
          this.clearTransaction();
          this.publish({ status: "signed_out", step: void 0, session: void 0 });
          throw new SafeError("reauthentication_required", "\u6388\u6743\u54CD\u5E94\u672A\u80FD\u786E\u8BA4\uFF0C\u8BF7\u91CD\u65B0\u5F00\u59CB\u767B\u5F55\u3002");
        }
        this.accept(latest);
        throw new SafeError("revision_conflict", "\u8BA4\u8BC1\u72B6\u6001\u5DF2\u66F4\u65B0\uFF0C\u8BF7\u6838\u5BF9\u5F53\u524D\u6B65\u9AA4\u540E\u91CD\u65B0\u64CD\u4F5C\u3002");
      }
      const retry = Number(response.headers.get("retry-after"));
      throw new SafeError(response.status === 429 ? "rate_limited" : "action_rejected", response.status === 429 ? "\u64CD\u4F5C\u8FC7\u4E8E\u9891\u7E41\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002" : "\u6B64\u64CD\u4F5C\u672A\u5B8C\u6210\uFF0C\u8BF7\u6838\u5BF9\u5F53\u524D\u6B65\u9AA4\u4E0E\u8F93\u5165\u3002", Number.isFinite(retry) && retry > 0 ? retry : void 0);
    }
    return response.json();
  }
  accept(value) {
    this.transaction = { transaction_id: value.transaction_id, expires_at: value.expires_at, revision: value.revision, step: value.step };
    if (value.transaction_token) this.transactionToken = value.transaction_token;
    const publicStep = structuredClone(value.step);
    const publicResult = publicStep.data.result;
    if (publicResult && typeof publicResult === "object" && !Array.isArray(publicResult)) {
      delete publicResult.launch_url;
      delete publicResult.challenge_url;
    }
    if (value.step.type === "cancelled") this.clearTransaction();
    return this.publish({ status: value.step.type === "cancelled" ? "signed_out" : "authenticating", step: publicStep, session: void 0 });
  }
  async exchange(value) {
    const server = await this.metadata();
    if (value.state !== this.expectedState || value.iss !== server.issuer || value.redirect_uri !== this.redirect) throw new SafeError("invalid_response", "\u6388\u6743\u54CD\u5E94\u672A\u901A\u8FC7\u6821\u9A8C\u3002");
    const callback = new URL(this.redirect);
    callback.search = new URLSearchParams({ code: value.code, state: value.state, iss: value.iss }).toString();
    const parameters = oauth.validateAuthResponse(server, this.client(), callback, this.expectedState);
    const response = await oauth.authorizationCodeGrantRequest(server, this.client(), oauth.None(), parameters, this.redirect, this.verifier, this.network());
    const tokens = await oauth.processAuthorizationCodeResponse(server, this.client(), response, { expectedNonce: this.nonce, requireIdToken: true });
    await oauth.validateApplicationLevelSignature(server, response, this.network());
    await this.saveVerified(tokens);
    this.clearTransaction();
    return this.state;
  }
  async saveVerified(tokens, previousSub, previousScope) {
    const server = await this.metadata();
    const claims = oauth.getValidatedIdTokenClaims(tokens);
    if (!claims || typeof claims.sub !== "string" || previousSub && claims.sub !== previousSub) throw new SafeError("invalid_identity", "\u767B\u5F55\u8EAB\u4EFD\u672A\u901A\u8FC7\u9A8C\u8BC1\u3002");
    const hash = createHash("sha256").update(tokens.access_token).digest().subarray(0, 16).toString("base64url");
    if (claims.at_hash !== hash) throw new SafeError("invalid_identity", "\u4EE4\u724C\u5173\u8054\u6821\u9A8C\u5931\u8D25\u3002");
    const response = await oauth.userInfoRequest(server, this.client(), tokens.access_token, this.network());
    const user = await oauth.processUserInfoResponse(server, this.client(), claims.sub, response);
    const saved = { version: 1, issuer: this.config.issuer, clientId: this.config.clientId, tokens: tokens.scope === void 0 && previousScope !== void 0 ? { ...tokens, scope: previousScope } : tokens, sub: claims.sub, user, expiresAt: Date.now() + Number(tokens.expires_in || 0) * 1e3, phase: "ready" };
    if (this.disposed) throw new SafeError("disposed", "\u8BA4\u8BC1\u5BA2\u6237\u7AEF\u5DF2\u5173\u95ED\u3002");
    try {
      await this.store.write(saved);
    } catch {
      await this.store.clear();
      this.saved = void 0;
      throw new SafeError("storage_failed", "\u5B89\u5168\u4FDD\u5B58\u5931\u8D25\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55\u3002");
    }
    this.saved = saved;
    this.publishSession();
  }
  publishSession() {
    const saved = this.saved;
    return this.publish({ status: "authenticated", step: void 0, session: { handle: this.namespace, sub: saved.sub, scope: typeof saved.tokens.scope === "string" ? saved.tokens.scope : "", user: saved.user, expiresAt: saved.expiresAt } });
  }
  clearTransaction() {
    this.transaction = void 0;
    this.transactionToken = "";
    this.verifier = "";
    this.nonce = "";
    this.expectedState = "";
    this.captchaProof = {};
    this.captchaAction = "";
    this.pendingSms = {};
    this.smsRegistrationCaptcha = false;
    this.loopback?.close();
    this.loopback = void 0;
  }
  async start(mode = "native") {
    return this.run(async () => {
      if (this.saved) throw new SafeError("session_present", "\u8BF7\u5148\u64A4\u9500\u5F53\u524D\u8BBE\u5907\u767B\u5F55\uFF0C\u518D\u767B\u5F55\u5176\u4ED6\u8D26\u6237\u3002");
      if (this.transaction) throw new SafeError("transaction_in_progress", "\u8BF7\u5148\u5B8C\u6210\u6216\u53D6\u6D88\u5F53\u524D\u8BA4\u8BC1\u3002");
      await this.metadata();
      this.verifier = oauth.generateRandomCodeVerifier();
      this.expectedState = oauth.generateRandomState();
      this.nonce = oauth.generateRandomNonce();
      this.redirect = this.config.redirectUri;
      const challenge = await oauth.calculatePKCECodeChallenge(this.verifier);
      if (mode === "browser") {
        this.loopback = await new Loopback().listen(this.config.redirectUri, this.expectedState, this.server.issuer, "oidc");
        this.redirect = this.loopback.uri;
        const url = new URL(this.server.authorization_endpoint);
        url.search = new URLSearchParams({ client_id: this.config.clientId, redirect_uri: this.redirect, response_type: "code", scope: this.scope, prompt: "consent", state: this.expectedState, nonce: this.nonce, code_challenge: challenge, code_challenge_method: "S256" }).toString();
        this.publish({ status: "authenticating", session: void 0, step: void 0 });
        const waiting = this.loopback.wait();
        try {
          await this.host.openExternal(url.href);
          const result = await waiting;
          if (result.error) throw new SafeError("cancelled", "\u6388\u6743\u5DF2\u53D6\u6D88\u3002");
          await this.exchange({ code: result.code, state: result.state, iss: result.iss, redirect_uri: this.redirect });
        } finally {
          this.loopback?.close();
        }
      } else {
        this.loopback = await new Loopback().listen(this.config.redirectUri, this.expectedState, this.server.issuer, "handoff");
        this.redirect = this.loopback.uri;
        const result = await this.api("", { client_id: this.config.clientId, redirect_uri: this.redirect, scope: this.scope, state: this.expectedState, nonce: this.nonce, code_challenge: challenge, code_challenge_method: "S256", prompt: "consent", ...this.config.nativeClientId ? { native_client_id: this.config.nativeClientId } : {} });
        this.accept(result);
      }
      return structuredClone(this.state);
    });
  }
  async action(action, input = {}) {
    const tx = this.transaction;
    if (!tx || !tx.step.allowed_actions.includes(action)) throw new SafeError("action_unavailable", "\u5F53\u524D\u6B65\u9AA4\u4E0D\u5141\u8BB8\u6B64\u64CD\u4F5C\u3002");
    if (action === "identity.choose") {
      const context = tx.step.data.context;
      const pending = context?.account_link_pending;
      if (!pending || typeof pending.request_id !== "string") throw new SafeError("action_unavailable", "\u5F53\u524D\u6CA1\u6709\u5F85\u786E\u8BA4\u7684\u8D26\u6237\u5173\u8054\u3002");
      input = { ...input, choice_id: pending.request_id };
    }
    if (action === "email.consume") {
      if (typeof input.link !== "string" || typeof input.purpose !== "string") throw new SafeError("invalid_email_link", "\u8BF7\u7C98\u8D34\u90AE\u4EF6\u4E2D\u7684\u5B8C\u6574\u9A8C\u8BC1\u6216\u627E\u56DE\u94FE\u63A5\u3002");
      let link;
      try {
        link = new URL(input.link);
      } catch {
        throw new SafeError("invalid_email_link", "\u90AE\u4EF6\u94FE\u63A5\u683C\u5F0F\u65E0\u6548\u3002");
      }
      const fragment = new URLSearchParams(link.hash.slice(1));
      if (link.origin !== new URL(this.config.authorizationOrigin).origin || link.pathname !== "/auth/" + this.config.clientId || link.search || link.username || link.password || new Set(fragment.keys()).size !== [...fragment.keys()].length || fragment.get("action") !== input.purpose || !fragment.get("token") || fragment.get("token").length > 200 || !["verify", "reset"].includes(input.purpose)) throw new SafeError("invalid_email_link", "\u90AE\u4EF6\u94FE\u63A5\u7684\u6765\u6E90\u3001\u5E94\u7528\u6216\u7528\u9014\u4E0D\u5339\u914D\u3002");
      const { link: _, ...rest } = input;
      input = { ...rest, token: fragment.get("token") };
    }
    if (action === "sms.login") input = { ...this.pendingSms, ...input, ...typeof this.pendingSms.challenge_id === "string" ? { challenge_id: this.pendingSms.challenge_id } : {} };
    const proofActions = ["password.login", "register.email", "email.request", "email.otp.request", "sms.request", "passkey.login.options"];
    let proof = {};
    if (action === "sms.login" && this.smsRegistrationCaptcha && this.captchaAction === "register") proof = { registration_captcha_challenge_id: this.captchaProof.captcha_challenge_id, registration_captcha_token: this.captchaProof.captcha_token };
    else if (proofActions.includes(action) || action === "identity.choose" && input.action === "create") proof = this.captchaProof;
    if (action === "sms.login") this.pendingSms = { challenge_id: input.challenge_id, verification_code: input.verification_code };
    if (Object.keys(proof).length) {
      this.captchaProof = {};
      this.captchaAction = "";
    }
    const result = await this.api("/" + tx.transaction_id + "/actions", { request_id: randomUUID2(), expected_revision: tx.revision, action, input: { ...proof, ...input } });
    if (action === "sms.request") {
      const receipt = result.step.data.result;
      if (typeof receipt?.challenge_id === "string") this.pendingSms = { challenge_id: receipt.challenge_id };
    }
    if (action === "sms.login") this.smsRegistrationCaptcha = !!result.step.data.result?.registration_captcha_required;
    if (Object.keys(proof).length) {
      this.captchaProof = {};
      this.captchaAction = "";
    }
    this.accept(result);
    if (result.authorization_response) await this.exchange(result.authorization_response);
    return structuredClone(this.state);
  }
  async act(action, input = {}) {
    return this.run(async () => {
      if (action === "browser.start") return this.handoff(input);
      const context = this.transaction?.step.data.context;
      const captcha = context?.captcha;
      const purpose = action === "register.email" || action === "identity.choose" && input.action === "create" ? "register" : action === "email.request" ? "email" : action === "sms.request" && typeof input.purpose === "string" ? input.purpose === "register" ? "register" : "login" : "login";
      if (this.host.captcha && (["password.login", "register.email", "email.request", "email.otp.request", "sms.request", "passkey.login.options"].includes(action) || action === "identity.choose" && input.action === "create") && Array.isArray(captcha?.actions) && captcha.actions.includes(purpose) && this.captchaAction !== purpose) await this.captcha(purpose);
      const state = await this.action(action, input);
      if (action === "sms.login" && this.smsRegistrationCaptcha && this.host.captcha) {
        await this.captcha("register");
        return this.action("sms.login", {});
      }
      return state;
    });
  }
  async handoff(input) {
    const handoffVerifier = oauth.generateRandomCodeVerifier();
    if (!this.loopback) throw new SafeError("transaction_unavailable", "\u8BF7\u91CD\u65B0\u5F00\u59CB\u8BA4\u8BC1\u3002");
    await this.action("browser.start", { ...input, code_challenge: await oauth.calculatePKCECodeChallenge(handoffVerifier) });
    const result = this.transaction.step.data.result;
    if (!result || typeof result.launch_url !== "string" || typeof result.handoff_id !== "string" || new URL(result.launch_url).origin !== new URL(this.config.authorizationOrigin).origin)
      throw new SafeError("invalid_handoff", "\u7CFB\u7EDF\u6D4F\u89C8\u5668\u63A5\u7EED\u6765\u6E90\u65E0\u6548\u3002");
    const waiting = this.loopback.wait(18e4, result.handoff_id);
    try {
      await this.host.openExternal(result.launch_url);
      const receipt = await waiting;
      if (receipt.handoff_id !== result.handoff_id) throw new SafeError("invalid_handoff", "\u6D4F\u89C8\u5668\u63A5\u7EED\u672A\u901A\u8FC7\u6821\u9A8C\u3002");
      return this.action("browser.complete", { handoff_id: result.handoff_id, receipt: receipt.receipt, verifier: handoffVerifier });
    } finally {
    }
  }
  async performPasskey() {
    return this.run(async () => {
      if (!this.host.passkey) {
        return this.handoff({ purpose: "passkey" });
      }
      const context = this.transaction?.step.data.context;
      const captcha = context?.captcha;
      if (this.host.captcha && Array.isArray(captcha?.actions) && captcha.actions.includes("login") && this.captchaAction !== "login") await this.captcha("login");
      await this.action("passkey.login.options");
      const result = this.transaction.step.data.result;
      if (!result || typeof result.challenge_id !== "string" || !result.options || typeof result.options !== "object") throw new SafeError("invalid_options", "Passkey \u6311\u6218\u65E0\u6548\u3002");
      const credential = await this.host.passkey(result.options, false);
      return this.action("passkey.login.verify", { challenge_id: result.challenge_id, credential });
    });
  }
  async captcha(action) {
    if (!this.host.captcha) throw new SafeError("captcha_unavailable", "\u5BBF\u4E3B\u672A\u914D\u7F6E\u9694\u79BB\u7684\u5B89\u5168\u9A8C\u8BC1\u7A97\u53E3\u3002");
    await this.action("captcha.challenge", { action });
    const result = this.transaction.step.data.result;
    const value = result?.challenge_url;
    if (typeof value !== "string") throw new SafeError("invalid_challenge", "\u5B89\u5168\u9A8C\u8BC1\u6765\u6E90\u65E0\u6548\u3002");
    const challengeURL = new URL(value);
    if (challengeURL.origin !== new URL(this.config.authorizationOrigin).origin || challengeURL.pathname !== "/native/captcha" || challengeURL.search || !challengeURL.hash || challengeURL.username || challengeURL.password) throw new SafeError("invalid_challenge", "\u5B89\u5168\u9A8C\u8BC1\u6765\u6E90\u65E0\u6548\u3002");
    const proof = await this.host.captcha(value);
    if (!proof.challenge_id || !proof.token || proof.token.length > 8192) throw new SafeError("invalid_challenge", "\u5B89\u5168\u9A8C\u8BC1\u672A\u5B8C\u6210\u3002");
    this.captchaProof = { captcha_challenge_id: proof.challenge_id, captcha_token: proof.token };
    this.captchaAction = action;
    return structuredClone(this.state);
  }
  async performCaptcha(action = "login") {
    return this.run(() => this.captcha(action));
  }
  async cancel() {
    this.loopback?.close();
    this.host.cancelPasskey?.();
    return this.run(async () => {
      try {
        if (this.transaction?.step.allowed_actions.includes("cancel")) await this.action("cancel");
      } finally {
        this.clearTransaction();
      }
      return this.publish({ status: "signed_out", step: void 0, session: void 0 });
    });
  }
  async restore() {
    return this.run(async () => {
      let saved;
      try {
        saved = await this.store.read();
      } catch {
        throw new SafeError("secure_storage_unavailable", "\u6682\u65F6\u65E0\u6CD5\u8BFB\u53D6\u7CFB\u7EDF\u5B89\u5168\u5B58\u50A8\uFF0C\u8BF7\u89E3\u9501\u540E\u91CD\u8BD5\u3002");
      }
      if (!saved) return this.publish({ status: "signed_out", session: void 0 });
      if (saved.version !== 1 || saved.issuer !== this.config.issuer || saved.clientId !== this.config.clientId || saved.phase !== "ready") {
        await this.store.clear();
        throw new SafeError("reauthentication_required", "\u4E0A\u6B21\u8BA4\u8BC1\u672A\u5B89\u5168\u5B8C\u6210\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55\u3002");
      }
      this.saved = saved;
      if (saved.expiresAt <= Date.now() + 3e4) await this.refreshCurrent();
      else this.publishSession();
      return structuredClone(this.state);
    });
  }
  async refreshCurrent() {
    const saved = this.saved;
    if (!saved?.tokens.refresh_token) {
      if (saved && saved.expiresAt <= Date.now() + 3e4) {
        this.saved = void 0;
        await this.store.clear();
        this.publish({ status: "signed_out", session: void 0 });
      }
      throw new SafeError("reauthentication_required", "\u6B64\u4F1A\u8BDD\u6CA1\u6709\u5237\u65B0\u51ED\u636E\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55\u3002");
    }
    const server = await this.metadata();
    await this.store.write({ ...saved, phase: "refreshing" });
    try {
      const response = await oauth.refreshTokenGrantRequest(server, this.client(), oauth.None(), saved.tokens.refresh_token, this.network());
      const tokens = await oauth.processRefreshTokenResponse(server, this.client(), response);
      await oauth.validateApplicationLevelSignature(server, response, this.network());
      if (!tokens.refresh_token) throw new Error("missing_rotation");
      await this.saveVerified(tokens, saved.sub, saved.tokens.scope);
    } catch {
      this.saved = void 0;
      await this.store.clear();
      this.publish({ status: "signed_out", session: void 0 });
      throw new SafeError("reauthentication_required", "\u5237\u65B0\u7ED3\u679C\u672A\u786E\u8BA4\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55\u3002\u65E7\u5237\u65B0\u51ED\u636E\u4E0D\u4F1A\u91CD\u8BD5\u3002");
    }
  }
  async refresh() {
    return this.run(async () => {
      await this.refreshCurrent();
      return structuredClone(this.state);
    });
  }
  async getUserInfo() {
    return this.run(async () => {
      if (!this.saved) throw new SafeError("reauthentication_required", "\u8BF7\u5148\u767B\u5F55\u3002");
      if (this.saved.expiresAt <= Date.now() + 3e4) await this.refreshCurrent();
      const response = await oauth.userInfoRequest(await this.metadata(), this.client(), this.saved.tokens.access_token, this.network());
      const user = await oauth.processUserInfoResponse(this.server, this.client(), this.saved.sub, response);
      this.saved.user = user;
      await this.store.write(this.saved);
      return this.publishSession();
    });
  }
  async request(apiName, path, options = {}) {
    return this.run(async () => {
      const origin = this.config.apis?.[apiName];
      if (!origin || !path.startsWith("/") || path.startsWith("//") || path.includes("\\") || /[\r\n]/.test(path)) throw new SafeError("api_not_allowed", "\u4E1A\u52A1\u8BF7\u6C42\u76EE\u6807\u672A\u5728\u5BBF\u4E3B\u914D\u7F6E\u4E2D\u767B\u8BB0\u3002");
      const url = new URL(path, origin);
      if (url.origin !== new URL(origin).origin || url.username || url.password) throw new SafeError("api_not_allowed", "\u4E1A\u52A1\u8BF7\u6C42\u76EE\u6807\u65E0\u6548\u3002");
      const method = options.method || "GET";
      if (!["GET", "HEAD", "POST", "PUT", "PATCH", "DELETE"].includes(method)) throw new SafeError("invalid_input", "\u8BF7\u6C42\u65B9\u6CD5\u4E0D\u652F\u6301\u3002");
      const headers = new Headers();
      for (const [key, value] of Object.entries(options.headers || {})) {
        if (["authorization", "cookie", "host", "origin", "proxy-authorization", "connection", "content-length"].includes(key.toLowerCase())) throw new SafeError("api_not_allowed", "\u4E0D\u53EF\u8986\u76D6\u8BA4\u8BC1\u6216\u8FDE\u63A5\u8BF7\u6C42\u5934\u3002");
        headers.set(key, value);
      }
      if (!this.saved) throw new SafeError("reauthentication_required", "\u8BF7\u5148\u767B\u5F55\u3002");
      if (this.saved.expiresAt <= Date.now() + 3e4) await this.refreshCurrent();
      headers.set("Authorization", "Bearer " + this.saved.tokens.access_token);
      const body = options.body === void 0 ? void 0 : JSON.stringify(options.body);
      if (body && body.length > 1e5) throw new SafeError("invalid_input", "\u8BF7\u6C42\u5185\u5BB9\u8FC7\u957F\u3002");
      if (body) headers.set("Content-Type", "application/json");
      const response = await fetch(url, { method, headers, body, redirect: "error", signal: this.signal() });
      const text = await response.text();
      if (text.length > 1e6) throw new SafeError("invalid_response", "\u4E1A\u52A1\u54CD\u5E94\u8FC7\u957F\u3002");
      let data = text;
      try {
        data = text ? JSON.parse(text) : null;
      } catch {
      }
      return { status: response.status, data };
    });
  }
  async openAgreement(agreementId) {
    return this.run(async () => {
      const context = this.transaction?.step.data.context;
      const branding = context?.branding;
      const terms = branding?.terms;
      const term = Array.isArray(terms) ? terms.find((value2) => value2 && typeof value2 === "object" && !Array.isArray(value2) && value2.id === agreementId) : void 0;
      if (!term) throw new SafeError("action_unavailable", "\u6B64\u534F\u8BAE\u4E0D\u5C5E\u4E8E\u5F53\u524D\u8BA4\u8BC1\u6B65\u9AA4\u3002");
      const translations = term.translations;
      const localized = translations?.["zh-CN"];
      const value = localized?.url || term.url;
      if (typeof value !== "string") throw new SafeError("invalid_link", "\u534F\u8BAE\u94FE\u63A5\u4E0D\u53EF\u7528\u3002");
      const url = new URL(value);
      if (url.protocol !== "https:" || url.username || url.password) throw new SafeError("invalid_link", "\u534F\u8BAE\u94FE\u63A5\u4E0D\u53EF\u7528\u3002");
      await this.host.openExternal(url.href);
    });
  }
  async revokeSession() {
    return this.run(async () => {
      let serverRevoked = false;
      try {
        if (this.saved) {
          const response = await oauth.revocationRequest(await this.metadata(), this.client(), oauth.None(), this.saved.tokens.refresh_token || this.saved.tokens.access_token, this.network());
          serverRevoked = response.ok;
        }
      } catch {
      } finally {
        this.saved = void 0;
        this.clearTransaction();
        await this.store.clear();
        this.publish({ status: "signed_out", session: void 0, step: void 0 });
      }
      return { serverRevoked };
    });
  }
  async signOut() {
    return this.run(async () => {
      const server = await this.metadata();
      const logout = endpoint(String(server.end_session_endpoint));
      if (logout.origin !== new URL(this.config.authorizationOrigin).origin) throw new SafeError("discovery_mismatch", "\u9000\u51FA\u7AEF\u70B9\u6765\u6E90\u65E0\u6548\u3002");
      logout.search = new URLSearchParams({ client_id: this.config.clientId }).toString();
      await this.host.openExternal(logout.href);
      return this.publish({ error: { code: "browser_logout_unconfirmed", message: "\u5DF2\u6253\u5F00\u7CFB\u7EDF\u6D4F\u89C8\u5668\u9000\u51FA\u786E\u8BA4\u9875\uFF1B\u6B64\u5E94\u7528\u5C1A\u672A\u786E\u8BA4\u9000\u51FA\u7ED3\u679C\u3002\u53EF\u53E6\u884C\u64A4\u9500\u6B64\u8BBE\u5907\u767B\u5F55\u3002" } });
    });
  }
  dispose() {
    this.disposed = true;
    this.disposal.abort();
    this.host.cancelPasskey?.();
    this.loopback?.close();
    this.clearTransaction();
    this.listeners.clear();
    void this.queue.finally(() => instances.delete(this.namespace));
  }
};
export {
  AntAuthClient,
  EncryptedSessionStore,
  Loopback
};
