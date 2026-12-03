/* WeChat Mini Program client. Configure only public AntAuth IDs here.
 * Register the HTTPS origin in the Mini Program request-domain allowlist.
 * Cookies stay in this closure's memory. No credentials go into wx storage.
 */
export function createAntAuthMiniClient({
  origin,
  applicationId,
  connectionId,
}) {
  if (!/^https:\/\/[a-zA-Z0-9.-]+(?::[0-9]{1,5})?$/.test(origin)) {
    throw new Error("Use an HTTPS AntAuth origin without a trailing slash");
  }
  const cookies = new Map();
  const root = `/api/auth/apps/${encodeURIComponent(applicationId)}`;
  let context = null;
  function request(path, method = "GET", data) {
    return new Promise((resolve, reject) => {
      wx.request({
        url: origin + root + path,
        method,
        data,
        header: {
          "Content-Type": "application/json",
          ...(cookies.size
            ? {
                Cookie: [...cookies]
                  .map(([name, value]) => `${name}=${value}`)
                  .join("; "),
              }
            : {}),
          ...(context ? { "X-CSRF-Token": context.csrf_token } : {}),
        },
        success(response) {
          for (const cookie of response.cookies || []) {
            const pair = cookie.split(";", 1)[0],
              index = pair.indexOf("=");
            if (index > 0)
              cookies.set(pair.slice(0, index), pair.slice(index + 1));
          }
          if (response.statusCode < 200 || response.statusCode >= 300) {
            // Never log the wx code, response headers, cookies or request body.
            reject(
              new Error(
                typeof response.data?.detail === "string"
                  ? response.data.detail
                  : "AntAuth request failed",
              ),
            );
          } else resolve(response.data);
        },
        fail() {
          reject(new Error("Authentication network request failed"));
        },
      });
    });
  }
  async function refresh() {
    context = await request(
      "/context" +
        (context ? "?flow_id=" + encodeURIComponent(context.flow_id) : ""),
    );
    return context;
  }
  async function login({ captcha = {}, phoneCode } = {}) {
    await refresh();
    const code = await fetchWechatCode();
    await request(
      `/social/${encodeURIComponent(connectionId)}/mini-login`,
      "POST",
      {
        flow_id: context.flow_id,
        login_code: code,
        ...(phoneCode ? { phone_code: phoneCode } : {}),
        ...(captcha.captcha_challenge_id
          ? {
              captcha_challenge_id: captcha.captcha_challenge_id,
              captcha_token: captcha.captcha_token,
            }
          : {}),
      },
    );
    // A successful exchange may be awaiting an explicit account choice.
    // Render account_link_pending, MFA, agreements and profile gates before
    // requesting application authorization. They are enforced on the server.
    return refresh();
  }
  async function chooseAccountLink(action, { captcha = {} } = {}) {
    if (!["existing", "create", "confirm", "cancel"].includes(action)) {
      throw new Error("Unknown account-link choice");
    }
    await refresh();
    const pending = context.account_link_pending;
    if (!pending) throw new Error("No account-link choice is pending");
    await request(
      `/identity-choices/${encodeURIComponent(pending.request_id)}`,
      "POST",
      {
        flow_id: context.flow_id,
        action,
        ...(action === "create" && captcha.captcha_challenge_id
          ? {
              captcha_challenge_id: captcha.captcha_challenge_id,
              captcha_token: captcha.captcha_token,
            }
          : {}),
      },
    );
    return refresh();
  }
  async function verifyGroup(token) {
    await refresh();
    return request("/wechat/group-proof", "POST", { flow_id: context.flow_id, token });
  }
  return {
    login,
    chooseAccountLink,
    verifyGroup,
    refresh,
    request,
    clear() {
      context = null;
      cookies.clear();
    },
  };
}

function fetchWechatCode() {
  return new Promise((resolve, reject) =>
      wx.login({
        success: (value) =>
          value.code
            ? resolve(value.code)
            : reject(new Error("wx.login did not return a code")),
        fail: () => reject(new Error("wx.login failed")),
      }),
    );
}

export async function createWechatPairClient({ origin, scene }) {
  if (!/^https:\/\/[a-zA-Z0-9.-]+(?::[0-9]{1,5})?$/.test(origin) || !/^[A-Za-z0-9_-]{24}$/.test(scene)) {
    throw new Error("微信扫码参数无效");
  }
  function post(path, body) {
    return new Promise((resolve, reject) => wx.request({
      url: origin + path, method: "POST", data: body,
      header: { "Content-Type": "application/json" },
      success: ({ statusCode, data }) => statusCode === 200 ? resolve(data)
        : reject(new Error(typeof data?.detail === "string" ? data.detail : "微信登录请求不可用")),
      fail: () => reject(new Error("认证网络请求失败")),
    }));
  }
  const { application_id } = await post("/api/social/wechat/pairs/application", { scene });
  const path = "/api/auth/apps/" + encodeURIComponent(application_id) + "/wechat/pairs";
  const info = await post(path + "/info", { scene });
  return {
    info,
    async approve(phoneCode) {
      return post(path + "/exchange", {
        scene, login_code: await fetchWechatCode(), ...(phoneCode ? { phone_code: phoneCode } : {}),
      });
    },

  };
}
