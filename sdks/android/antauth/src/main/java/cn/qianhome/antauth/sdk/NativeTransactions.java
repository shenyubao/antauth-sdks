package cn.qianhome.antauth.sdk;

import android.net.Uri;
import java.io.ByteArrayOutputStream;
import java.net.HttpURLConnection;
import java.nio.charset.StandardCharsets;
import java.util.UUID;
import java.util.Arrays;
import cn.qianhome.antauth.internal.appauth.*;
import org.json.*;

/** Native flow bearer and one-time authorization response stay in this controller. */
public final class NativeTransactions {
    final AntAuthClient client;
    String token;
    AuthorizationRequest request;
    String handoffVerifier, handoffId;
    String wechatPair, wechatConfirmation, pendingWechat;
    JSONObject pendingEmail, pendingSMS, emailReceipt, smsReceipt; String smsChallengeId, lastAction;
    android.app.Activity passkeyActivity; boolean passkeyRegister;
    NativeTransactions(AntAuthClient client) { this.client = client; }
    public JSONObject snapshot() { return client.transaction; }
    public void start() {
        if (client.busy || client.state != null) return;
        if (!client.configuration.issuer.startsWith("https://") || client.configuration.issuer.contains("example.invalid")) { fail("invalid_configuration", "请先填写实际HTTPS应用配置。"); return; }
        client.busy = true; client.failureCode = null; pendingEmail = null; pendingSMS = null; emailReceipt = null; smsReceipt = null; smsChallengeId = null; client.show("正在开始认证");
        AuthorizationServiceConfiguration.fetchFromIssuer(Uri.parse(client.configuration.issuer), (config, error) -> {
            if (config == null || config.discoveryDoc == null || !config.discoveryDoc.getIssuer().toString().equals(client.configuration.issuer)
                || !config.authorizationEndpoint.toString().equals(client.configuration.authorizationOrigin + "/oidc/" + client.configuration.clientId + "/authorize")
                || !config.tokenEndpoint.toString().equals(client.configuration.issuer + "/token")) { fail("invalid_configuration", "认证服务配置不匹配。"); return; }
            request = new AuthorizationRequest.Builder(config, client.configuration.clientId, ResponseTypeValues.CODE, Uri.parse(client.configuration.redirectUri)).setScope(client.scope).setPrompt("consent").build();
            try {
                JSONObject body = new JSONObject().put("client_id", client.configuration.clientId).put("redirect_uri", client.configuration.redirectUri)
                    .put("scope", client.scope).put("state", request.state).put("nonce", request.nonce)
                    .put("code_challenge", request.codeVerifierChallenge).put("code_challenge_method", "S256").put("prompt", "consent");
                if (client.configuration.nativeClientId != null && !client.configuration.nativeClientId.isEmpty()) body.put("native_client_id", client.configuration.nativeClientId);
                send("", "POST", body);
            } catch (Exception ignored) { fail("invalid_configuration", "无法开始认证。"); }
        }, client.connections);
    }
    public void submit(String action, JSONObject input) {
        if (client.busy || client.transaction == null) return;
        JSONArray allowed = client.transaction.optJSONObject("step").optJSONArray("allowed_actions");
        boolean found = false; if (allowed != null) for (int i = 0; i < allowed.length(); i++) if (action.equals(allowed.optString(i))) found = true;
        if (!found) { fail("policy_changed", "当前步骤不允许此操作，请刷新流程。"); return; }
        try {
            prepareInput(action, input); lastAction = action;
            if (action.equals("browser.start")) {
                handoffVerifier = java.util.UUID.randomUUID().toString().replace("-", "") + java.util.UUID.randomUUID().toString().replace("-", "");
                input.put("code_challenge", android.util.Base64.encodeToString(java.security.MessageDigest.getInstance("SHA-256").digest(handoffVerifier.getBytes(StandardCharsets.US_ASCII)), android.util.Base64.URL_SAFE | android.util.Base64.NO_WRAP | android.util.Base64.NO_PADDING));
            }
            JSONObject body = new JSONObject().put("request_id", UUID.randomUUID().toString()).put("expected_revision", client.transaction.getInt("revision")).put("action", action).put("input", input);
            client.busy = true; client.failureCode = null; client.show("正在处理认证");
            send("/" + client.transaction.getString("transaction_id") + "/actions", "POST", body);
        } catch (Exception ignored) { fail("invalid_input", "认证输入无效。"); }
    }
    public void refresh() {
        if (client.busy || client.transaction == null) return;
        client.busy = true; send("/" + client.transaction.optString("transaction_id"), "GET", null);
    }
    void send(String path, String method, JSONObject body) {
        client.network.execute(() -> {
            JSONObject result = null; int status = 0;
            try {
                Uri issuer = Uri.parse(client.configuration.authorizationOrigin);
                String endpoint = issuer.buildUpon().path("/api/auth/native/v1/apps/" + client.configuration.clientId + "/transactions" + path).clearQuery().fragment(null).build().toString();
                HttpURLConnection connection = AntAuthClient.connection(endpoint);
                try {
                    connection.setRequestMethod(method); connection.setRequestProperty("Content-Type", "application/json");
                    if (!path.isEmpty() && token != null) connection.setRequestProperty("Authorization", "Bearer " + token);
                    if (body != null) { connection.setDoOutput(true); connection.getOutputStream().write(body.toString().getBytes(StandardCharsets.UTF_8)); }
                    status = connection.getResponseCode();
                    if (status >= 200 && status < 300) {
                        ByteArrayOutputStream bytes = new ByteArrayOutputStream(); byte[] block = new byte[4096]; int size;
                        while ((size = connection.getInputStream().read(block)) != -1) { if (bytes.size() + size > 1_048_576) throw new IllegalStateException(); bytes.write(block, 0, size); }
                        result = new JSONObject(bytes.toString("UTF-8"));
                    }
                } finally { connection.disconnect(); }
            } catch (Exception ignored) { }
            final JSONObject value = result; final int responseStatus = status;
            client.main.post(() -> {
                if (value == null) { if(responseStatus==400||responseStatus==422){if("email.otp.request".equals(lastAction))pendingEmail=null;if("sms.request".equals(lastAction))pendingSMS=null;} fail(responseStatus == 409 ? "policy_changed" : responseStatus == 429 ? "rate_limited" : "operation_unknown", responseStatus == 409 ? "流程已更新，请刷新。原操作不会自动重试。" : "操作未确认，请检查网络并确认原请求。"); return; }
                accept(value);
            });
        });
    }
    void accept(JSONObject value) {
        try {
            if (value.has("transaction_token")) { token = value.getString("transaction_token"); value.remove("transaction_token"); }
            JSONObject authorization = value.optJSONObject("authorization_response"); value.remove("authorization_response");
            client.transaction = value; client.failureCode = null;
            JSONObject actionResult = value.optJSONObject("step").optJSONObject("data").optJSONObject("result");
            if ("sms.request".equals(lastAction) && actionResult != null && actionResult.has("challenge_id")) { smsChallengeId = actionResult.optString("challenge_id"); smsReceipt = actionResult; }
            if ("email.otp.request".equals(lastAction) && actionResult != null && actionResult.has("request_id")) emailReceipt = actionResult;
            if ("email.otp.cancel".equals(lastAction)) { pendingEmail = null; emailReceipt = null; }
            if ("sms.cancel".equals(lastAction)) { pendingSMS = null; smsReceipt = null; smsChallengeId = null; }
            if (authorization != null) {
                if (request == null || !request.state.equals(authorization.getString("state")) || !client.configuration.issuer.equals(authorization.getString("iss")) || !client.configuration.redirectUri.equals(authorization.getString("redirect_uri"))) throw new IllegalStateException();
                AuthorizationResponse response = new AuthorizationResponse.Builder(request).setAuthorizationCode(authorization.getString("code")).setState(request.state).build();
                request = null; token = null; client.state = new AuthState(response, null); client.persist("exchanging");
                client.service.performTokenRequest(response.createTokenExchangeRequest(), (result, error) -> {
                    try { if (result == null || (java.util.Arrays.asList(client.scope.split(" ")).contains("offline_access") && result.refreshToken == null)) throw new IllegalStateException(); client.state.update(result, null); client.verifyIdentity(response.request.nonce, null, () -> client.show("登录成功，可读取资料")); }
                    catch (Exception ignored) { client.busy = false; client.clear("登录结果未确定，请重新登录。"); }
                });
            } else {
                client.busy = false; client.show("请完成当前认证步骤");
                if(passkeyActivity!=null){android.app.Activity activity=passkeyActivity;passkeyActivity=null;NativePasskey.start(activity,client,passkeyRegister);}
                JSONObject result = value.optJSONObject("step").optJSONObject("data").optJSONObject("result");
                if ("exchange".equals(pendingWechat)) { pendingWechat = null; pendingWechat = "status"; submit("wechat.status", new JSONObject().put("pair_id", wechatPair)); }
                else if ("status".equals(pendingWechat) && result != null) { pendingWechat = null; wechatConfirmation = result.optString("confirmation", null); client.show("微信授权已完成，请核对并确认登录。"); }
                else if ("confirm".equals(pendingWechat)) { pendingWechat = null; wechatPair = null; wechatConfirmation = null; }
            }
        } catch (Exception ignored) { token = null; request = null; fail("restart_required", "登录结果无效，请重新登录。"); }
    }
    void prepareInput(String action, JSONObject input) throws Exception {
        JSONObject data = client.transaction.optJSONObject("step").optJSONObject("data"), forms = data.optJSONObject("actions");
        JSONObject descriptor = forms == null ? null : forms.optJSONObject(action); JSONArray fields = descriptor == null ? null : descriptor.optJSONArray("fields");
        if(fields!=null)for(int i=0;i<fields.length();i++){JSONObject field=fields.optJSONObject(i);if(field!=null&&field.optBoolean("automatic")&&field.has("value")&&!field.isNull("value"))input.put(field.getString("name"),field.get("value"));}
        if(action.equals("email.otp.request")){if(pendingEmail!=null)copy(pendingEmail,input);else{if(!input.has("request_id"))input.put("request_id",UUID.randomUUID().toString());pendingEmail=new JSONObject(input.toString());pendingEmail.remove("captcha_token");pendingEmail.remove("captcha_challenge_id");}}
        else if(pendingEmail!=null&&Arrays.asList("email.otp.verify","email.otp.cancel").contains(action)){input.put("request_id",pendingEmail.get("request_id"));if(action.endsWith("cancel"))input.put("email",pendingEmail.get("email"));}
        if(action.equals("sms.request")){if(pendingSMS!=null)copy(pendingSMS,input);else{if(!input.has("request_id"))input.put("request_id",UUID.randomUUID().toString());if(!input.has("issued_at"))input.put("issued_at",java.time.Instant.now().toString());pendingSMS=new JSONObject(input.toString());pendingSMS.remove("captcha_token");pendingSMS.remove("captcha_challenge_id");}}
        else if(action.equals("sms.cancel")&&pendingSMS!=null)copy(pendingSMS,input);
        if(Arrays.asList("sms.login","sms.register","sms.password.reset").contains(action)&&smsChallengeId!=null)input.put("challenge_id",smsChallengeId);
    }
    static void copy(JSONObject source,JSONObject target)throws Exception{for(java.util.Iterator<String> keys=source.keys();keys.hasNext();){String key=keys.next();target.put(key,source.get(key));}}
    public void startWechat(String sourceId) {
        if (wechatPair != null) { client.show("请先完成或取消当前微信授权。"); return; }
        try { String verifier = UUID.randomUUID().toString().replace("-", "") + UUID.randomUUID().toString().replace("-", "");
            client.saved = new JSONObject().put("wechat_verifier", verifier).put("deadline", System.currentTimeMillis() + 600_000).put("native_wechat", true);
            String challenge = AntAuthClient.urlBase64(java.security.MessageDigest.getInstance("SHA-256").digest(verifier.getBytes(StandardCharsets.US_ASCII)));
            submit("wechat.start", new JSONObject().put("source_id", sourceId).put("code_challenge", challenge));
        } catch (Exception ignored) { fail("invalid_configuration", "无法开始微信登录。"); }
    }
    void openWechat() {
        JSONObject result = client.transaction.optJSONObject("step").optJSONObject("data").optJSONObject("result");
        if (result == null || !result.has("native_url")) return;
        wechatPair = result.optString("id"); client.beginWechat(Uri.parse(result.optString("native_url")));
    }
    void wechatResponse(com.tencent.mm.opensdk.modelbase.BaseResp response) {
        if (response.errCode != 0) { try { submit("wechat.cancel", new JSONObject().put("pair_id", wechatPair)); } catch (Exception ignored) { } wechatPair = null; client.show("微信授权已取消。"); return; }
        if (response instanceof com.tencent.mm.opensdk.modelmsg.SendAuth.Resp value && client.saved.optString("wechat_scene").equals(value.state)) {
            try { pendingWechat = "exchange"; submit("wechat.exchange", new JSONObject().put("scene", value.state).put("login_code", value.code).put("native_verifier", client.saved.getString("wechat_verifier")).put("native_state", value.state)); } catch (Exception ignored) { fail("invalid_challenge", "微信返回结果无效。"); }
        } else if (response instanceof com.tencent.mm.opensdk.modelbiz.WXLaunchMiniProgram.Resp value) wechatMiniReturned(value.extMsg);
    }
    void wechatMiniReturned(String raw) {
        try { JSONObject value = new JSONObject(raw); if (!client.saved.optString("wechat_scene").equals(value.optString("wechatScene"))) return;
            pendingWechat = "exchange"; submit("wechat.native.return", new JSONObject().put("scene", value.getString("wechatScene")).put("verifier", client.saved.getString("wechat_verifier")));
        } catch (Exception ignored) { fail("invalid_challenge", "微信小程序返回结果无效。"); }
    }
    void confirmWechat() {
        if (wechatPair == null || wechatConfirmation == null) return;
        try { pendingWechat = "confirm"; submit("wechat.confirm", new JSONObject().put("pair_id", wechatPair).put("confirmation", wechatConfirmation)); }
        catch (Exception ignored) { fail("invalid_challenge", "微信确认已失效。"); }
    }
    public boolean acceptBrowser(Uri callback) {
        if (callback == null || handoffVerifier == null || handoffId == null || request == null) return false;
        try {
            Uri target = Uri.parse(client.configuration.redirectUri);
            if (!target.getScheme().equals(callback.getScheme()) || !target.getAuthority().equals(callback.getAuthority()) || !target.getPath().equals(callback.getPath()) || callback.getQuery() != null || callback.getFragment() == null) return false;
            Uri fragment = Uri.parse("https://callback.invalid/?" + callback.getFragment());
            if (!request.state.equals(fragment.getQueryParameter("state")) || !handoffId.equals(fragment.getQueryParameter("handoff_id")) || fragment.getQueryParameters("receipt").size() != 1) return false;
            JSONObject input = new JSONObject().put("handoff_id", handoffId).put("receipt", fragment.getQueryParameter("receipt")).put("verifier", handoffVerifier);
            handoffId = null; handoffVerifier = null; submit("browser.complete", input); return true;
        } catch (Exception ignored) { return false; }
    }
    void openBrowser(android.app.Activity activity) {
        JSONObject result = client.transaction.optJSONObject("step").optJSONObject("data").optJSONObject("result");
        if (result == null || !result.has("launch_url")) return;
        Uri url = Uri.parse(result.optString("launch_url")); Uri expected = Uri.parse(client.configuration.authorizationOrigin);
        if (!"https".equals(url.getScheme()) || !expected.getAuthority().equals(url.getAuthority())) { fail("invalid_configuration", "浏览器接续地址不匹配。"); return; }
        handoffId = result.optString("handoff_id"); activity.startActivity(new android.content.Intent(android.content.Intent.ACTION_VIEW, url));
    }
    void fail(String code, String message) { client.busy = false; client.failureCode = code; client.show(message); }
}
