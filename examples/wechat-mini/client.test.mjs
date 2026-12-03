import test from "node:test";
import assert from "node:assert/strict";
import { createAntAuthMiniClient } from "./client.js";

test("mini program login keeps cookies in memory and binds wx code to the AntAuth flow", async () => {
  let authenticated = false;
  const calls = [];
  globalThis.wx = {
    login({ success }) { success({ code: "test-wx-code" }); },
    setStorage() { throw new Error("Credentials must not be persisted"); },
    request(options) {
      calls.push(options);
      if (options.url.includes("mini-login")) {
        assert.equal(options.header["X-CSRF-Token"], "flow-csrf");
        assert.match(options.header.Cookie, /flow_cookie=anonymous/);
        assert.equal(options.data.login_code, "test-wx-code");
        assert.equal(options.data.flow_id, "flow-id");
        authenticated = true;
        options.success({ statusCode: 200, cookies: ["session_cookie=authenticated; HttpOnly; Secure"], data: { message: "done" } });
      } else {
        options.success({ statusCode: 200, cookies: ["flow_cookie=anonymous; HttpOnly; Secure"], data: { flow_id: "flow-id", csrf_token: "flow-csrf", user: authenticated ? { sub: "user-id" } : null } });
      }
    },
  };
  try {
    const client = createAntAuthMiniClient({ origin: "https://auth-api.example.test", applicationId: "app", connectionId: "source" });
    const context = await client.login();
    assert.equal(context.user.sub, "user-id");
    assert.match(calls[2].header.Cookie, /session_cookie=authenticated/);
    assert(!JSON.stringify(calls.map((call) => call.data)).includes("AppSecret"));
    client.clear();
    await client.refresh();
    assert.equal(calls.at(-1).header.Cookie, undefined);
  } finally { delete globalThis.wx; }
});

test("mini program login does not expose raw network errors and rejects URL credentials", async () => {
  assert.throws(() => createAntAuthMiniClient({ origin: "https://user:secret@example.test", applicationId: "app", connectionId: "source" }));
  globalThis.wx = { request(options) { options.fail({ errMsg: "sensitive-network-detail" }); } };
  try {
    const client = createAntAuthMiniClient({ origin: "https://auth-api.example.test", applicationId: "app", connectionId: "source" });
    await assert.rejects(client.refresh(), (error) => !error.message.includes("sensitive-network-detail"));
  } finally { delete globalThis.wx; }
});

test("mini program keeps pending account choice through native proof and explicit confirmation", async () => {
  const calls = [];
  let pending = null, user = null, proven = false, fail = true;
  globalThis.wx = {
    login({ success }) { success({ code: "isolated-mini-choice" }); },
    request(options) {
      calls.push(options);
      if (options.method === "POST") {
        assert.equal(options.data.flow_id, "same-flow");
        assert.equal(options.header["X-CSRF-Token"], "same-csrf");
        assert.match(options.header.Cookie, /flow_cookie=original/);
        if (options.url.includes("mini-login")) pending = { request_id: "request-1", decision: "choice", can_confirm: false };
        else if (options.url.endsWith("/login")) proven = true;
        else {
          assert.match(options.url, /identity-choices\/request-1$/);
          if (fail) {
            fail = false;
            return options.fail({ errMsg: "private network detail" });
          }
          if (options.data.action === "existing") pending.decision = "authenticate";
          else if (options.data.action === "confirm") {
            assert.equal(proven, true);
            pending = null;
            user = { sub: "original-user" };
          } else assert.fail("Unexpected choice");
        }
        return options.success({ statusCode: 200, data: { message: "done" } });
      }
      options.success({ statusCode: 200, cookies: ["flow_cookie=original; HttpOnly; Secure"], data: {
        flow_id: "same-flow", csrf_token: "same-csrf", user,
        account_link_pending: pending ? { ...pending, can_confirm: proven } : null,
      } });
    },
  };
  try {
    const client = createAntAuthMiniClient({ origin: "https://auth-api.example.test", applicationId: "app", connectionId: "mini" });
    let current = await client.login();
    assert.equal(current.user, null);
    assert.equal(current.account_link_pending.decision, "choice");
    await assert.rejects(client.chooseAccountLink("existing"), /Authentication network request failed/);
    current = await client.chooseAccountLink("existing");
    assert.equal(current.account_link_pending.decision, "authenticate");
    await client.request("/login", "POST", { flow_id: current.flow_id, identifier: "existing", password: "isolated-example-password" });
    current = await client.refresh();
    assert.equal(current.account_link_pending.can_confirm, true);
    current = await client.chooseAccountLink("confirm");
    assert.equal(current.user.sub, "original-user");
    assert.equal(current.account_link_pending, null);
    const before = calls.length;
    await assert.rejects(client.chooseAccountLink("merge"), /Unknown account-link choice/);
    assert.equal(calls.length, before);
    await assert.rejects(client.chooseAccountLink("confirm"), /No account-link choice is pending/);
  } finally { delete globalThis.wx; }
});

test("pair approval resolves the application and sends the authorization codes without storing them", async () => {
  const { createWechatPairClient } = await import("./client.js");
  const scene = "a".repeat(24);
  const requests = [];
  globalThis.wx = {
    login({ success }) { success({ code: "login-fixture" }); },
    request(options) {
      requests.push(options);
      assert.equal(options.data.scene, scene);
      const data = options.url.endsWith("/application") ? { application_id: "application" }
        : options.url.endsWith("/info") ? { confirmation: "012345", phone_required: true }
        : { message: "done" };
      options.success({ statusCode: 200, data });
    },
  };
  const pair = await createWechatPairClient({ origin: "https://example.test", scene });
  assert.equal(pair.info.confirmation, "012345");
  await pair.approve("phone-fixture");
  assert.deepEqual(requests[2].data, { scene, login_code: "login-fixture", phone_code: "phone-fixture" });
  assert.match(requests[2].url, /\/api\/auth\/apps\/application\/wechat\/pairs\/exchange$/);
  assert.equal(requests[2].header.Cookie, undefined);
});
