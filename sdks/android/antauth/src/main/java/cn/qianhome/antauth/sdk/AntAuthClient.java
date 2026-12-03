package cn.qianhome.antauth.sdk;

import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Handler;
import android.os.Looper;
import android.util.Base64;
import com.tencent.mm.opensdk.modelbase.BaseResp;
import com.tencent.mm.opensdk.modelmsg.SendAuth;
import com.tencent.mm.opensdk.modelbiz.WXLaunchMiniProgram;
import com.tencent.mm.opensdk.openapi.WXAPIFactory;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.util.Collections;
import cn.qianhome.antauth.internal.appauth.*;
import cn.qianhome.antauth.internal.appauth.connectivity.ConnectionBuilder;
import cn.qianhome.antauth.internal.appauth.connectivity.DefaultConnectionBuilder;
import org.json.JSONObject;
import java.net.HttpURLConnection;
import java.net.URL;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/** One process-wide controller; all state transitions happen on the main thread. */
public final class AntAuthClient {
    public static AntAuthClient active;
    public final NativeTransactions nativeAuth;
    public final AntAuthConfiguration configuration;
    final java.util.Map<String,String> apiOrigins;
    final String scope;
    JSONObject verifiedUser;
    public JSONObject getUserInfo() { try { return verifiedUser == null ? null : new JSONObject(verifiedUser.toString()); } catch(Exception ignored){ return null; } }
    public String getGrantedScope() { return isAuthenticated() ? state.getScope() : ""; }
    static String normalizeScope(String value) { java.util.LinkedHashSet<String> items = new java.util.LinkedHashSet<>(java.util.Arrays.asList(value.trim().split("\\s+"))); if(!items.contains("openid"))throw new IllegalArgumentException("scope must include openid"); return String.join(" ", items); }
    public interface RequestCallback { void completed(JSONObject response); void failed(String code, String message); }
    public void request(String apiName, String path, JSONObject options, RequestCallback callback) { BusinessRequests.send(this, apiName, path, options, callback); }
    public interface View { void show(String text, boolean busy); }
    static final String COMPLETE = "cn.qianhome.antauth.COMPLETE";
    static final String CANCEL = "cn.qianhome.antauth.CANCEL";
    final Context context;
    final AuthorizationService service;
    final ConnectionBuilder connections;
    final SecureStore store;
    final Handler main = new Handler(Looper.getMainLooper());
    final ExecutorService network = Executors.newSingleThreadExecutor();
    JSONObject saved = new JSONObject();
    AuthState state;
    String validatedSubject;
    boolean busy;
    String message = "请登录";
    public View view;
    public JSONObject transaction;
    String transactionToken;
    AuthorizationRequest nativeRequest;
    public String failureCode;
    public String message() { return message; }
    public boolean isBusy() { return busy || (!saved.optBoolean("native_wechat") && java.util.Arrays.asList("authorizing", "exchanging").contains(saved.optString("phase"))); }
    public boolean isAuthenticated() { return state != null && validatedSubject != null; }

    public AntAuthClient(Context context, AntAuthConfiguration configuration) {
        if (active != null) throw new IllegalStateException("AntAuth supports one configured client per process; use configure() to reuse it.");
        this.context = context.getApplicationContext();
        this.scope = normalizeScope(configuration.scope); this.configuration = configuration; apiOrigins = java.util.Collections.unmodifiableMap(new java.util.HashMap<>(configuration.apis)); active = this;
        nativeAuth = new NativeTransactions(this);
        connections = uri -> {
            Uri expected = Uri.parse(configuration.issuer);
            if (!"https".equals(uri.getScheme()) || uri.getUserInfo() != null || uri.getFragment() != null
                || !expected.getAuthority().equals(uri.getAuthority()) || !uri.getPath().startsWith(expected.getPath() + "/"))
                throw new java.io.IOException("Unexpected authentication endpoint");
            HttpURLConnection conn = new SafeConnection(new URL(uri.toString()));
            conn.setInstanceFollowRedirects(false);
            return conn;
        };
        service = new AuthorizationService(context, new AppAuthConfiguration.Builder().setConnectionBuilder(connections).build());
        store = new SecureStore(context, configuration.issuer + "|" + configuration.clientId);
        try {
            saved = store.read();
            if (saved.has("phase") && (!saved.optString("issuer").equals(configuration.issuer) || !saved.optString("client").equals(configuration.clientId))) throw new IllegalStateException();
            // A killed process cannot know if a rotating request reached the server.
            if (saved.optString("phase").equals("ready")) {
                if (!saved.getString("issuer").equals(configuration.issuer) || !saved.getString("client").equals(configuration.clientId)) throw new IllegalStateException();
                state = AuthState.jsonDeserialize(saved.getString("state"));
                validatedSubject = saved.optString("validated_sub", null);
                if (validatedSubject == null || validatedSubject.isEmpty()) throw new IllegalStateException();
                message = "登录已恢复，可读取资料验证状态";
            } else if (saved.optBoolean("native_wechat")) { clear("上次原生授权已中断，请重新登录");
            } else if (saved.optString("phase").equals("authorizing") && saved.optLong("deadline") > System.currentTimeMillis()) {
                message = "等待系统浏览器返回";
            } else clear("上次操作未完成，请重新登录");
        } catch (Exception ignored) { clear("安全存储不可用或已失效，请重新登录"); }
    }
    public static synchronized AntAuthClient configure(Context context, AntAuthConfiguration config) {
        if (active == null) return new AntAuthClient(context, config);
        AntAuthConfiguration old = active.configuration;
        if (!active.scope.equals(normalizeScope(config.scope)) || !active.apiOrigins.equals(config.apis) || !old.issuer.equals(config.issuer) || !old.clientId.equals(config.clientId) || !old.redirectUri.equals(config.redirectUri) || !old.authorizationOrigin.equals(config.authorizationOrigin) || !java.util.Objects.equals(old.nativeClientId, config.nativeClientId)) throw new IllegalStateException("A different AntAuth client is already configured.");
        return active;
    }
    public void startBrowserLogout() {
        if (state == null || state.getIdToken() == null) { show("请先登录应用。"); return; }
        Uri url = Uri.parse(configuration.authorizationOrigin + "/oidc/" + configuration.clientId + "/logout").buildUpon().appendQueryParameter("client_id", configuration.clientId).build();
        try { context.startActivity(new Intent(Intent.ACTION_VIEW, url).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); show("已打开认证中心退出确认；请在浏览器选择范围并确认。此处尚未确认服务端退出。"); }
        catch (Exception ignored) { show("无法打开系统浏览器，请稍后重试。"); }
    }
    public void present(android.app.Activity activity) { activity.startActivity(new Intent(activity, AntAuthActivity.class)); }
    public void start() { nativeAuth.start(); }
    public void restart() { if(busy||state!=null)return;transaction=null;nativeAuth.token=null;nativeAuth.request=null;nativeAuth.wechatPair=null;nativeAuth.wechatConfirmation=null;nativeAuth.start(); }
    public void submit(String action, JSONObject input) { nativeAuth.submit(action, input); }
    public void refreshTransaction() { nativeAuth.refresh(); }
    public void logout() { revoke(); }
    public void signInWithPasskey(android.app.Activity activity, boolean register) { nativeAuth.passkeyActivity = activity; nativeAuth.passkeyRegister = register; JSONObject input = new JSONObject(); try { if(register)input.put("name", "此设备"); } catch(Exception ignored){} submit(register ? "passkey.register.options" : "passkey.login.options", input); }
    public void consumeEmailLink(String link, String password) { EmailLinks.consume(this, link, password); }
    public void render() { if (view != null) view.show(message, busy); }
    void show(String text) { message = text; render(); }
    void clear(String text) { verifiedUser = null; state = null; validatedSubject = null; saved = new JSONObject(); transaction = null; nativeAuth.token = null; nativeAuth.request = null;
        if(store.clear()) show(text); else { failureCode = "secure_storage_unavailable"; show("无法确认本机安全存储清理。仅内存登录已清除，请解锁设备后重试。"); }
    }
    void persist(String phase) throws Exception {
        saved.put("phase", phase).put("issuer", configuration.issuer).put("client", configuration.clientId);
        if (state != null) saved.put("state", state.jsonSerializeString());
        if (validatedSubject != null) saved.put("validated_sub", validatedSubject);
        store.write(saved);
    }
    public boolean wechatAvailable() { return configuration.wechatAppId.matches("wx[A-Za-z0-9]{16}"); }
    public void login() { login(false); }
    public void login(boolean wechat) {
        if (busy) return;
        if (configuration.clientId.equals("UNCONFIGURED") || !configuration.issuer.startsWith("https://") || configuration.issuer.contains("example.invalid")) {
            show("请先填写公开的应用与 HTTPS 回调配置"); return;
        }
        if (state != null) { show("请先撤销当前应用登录"); return; }
        if (wechat && !wechatAvailable()) return;
        busy = true; show("正在发现认证服务");
        AuthorizationServiceConfiguration.fetchFromIssuer(Uri.parse(configuration.issuer), (config, error) -> {
            if (config == null || config.discoveryDoc == null || !config.discoveryDoc.getIssuer().toString().equals(configuration.issuer)
                || !config.authorizationEndpoint.toString().equals(configuration.authorizationOrigin + "/oidc/" + configuration.clientId + "/authorize")
                || !config.tokenEndpoint.toString().equals(configuration.issuer + "/token")) {
                busy = false; show("无法连接认证服务，请稍后重试"); return;
            }
            try {
                AuthorizationRequest.Builder builder = new AuthorizationRequest.Builder(config, configuration.clientId, ResponseTypeValues.CODE, Uri.parse(configuration.redirectUri))
                    .setScope(scope).setPrompt("consent");
                String verifier = null;
                if (wechat) {
                    byte[] random = new byte[32];
                    new SecureRandom().nextBytes(random);
                    verifier = urlBase64(random);
                    String challenge = urlBase64(MessageDigest.getInstance("SHA-256").digest(verifier.getBytes(StandardCharsets.US_ASCII)));
                    builder.setAdditionalParameters(Collections.singletonMap("wechat_challenge", challenge));
                }
                AuthorizationRequest request = builder.build();
                saved = new JSONObject().put("request", request.jsonSerializeString()).put("deadline", System.currentTimeMillis() + 600_000);
                if (verifier != null) saved.put("wechat_verifier", verifier);
                persist("authorizing");
                int flags = PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_MUTABLE;
                Intent complete = new Intent(context, AntAuthActivity.class).setAction(COMPLETE).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
                Intent cancel = new Intent(context, AntAuthActivity.class).setAction(CANCEL).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
                service.performAuthorizationRequest(request, PendingIntent.getActivity(context, 1, complete, flags), PendingIntent.getActivity(context, 2, cancel, flags));
                show("等待系统浏览器返回");
            } catch (Exception ignored) { clear("无法开始登录，请重试"); }
            busy = false; render();
        }, connections);
    }
    public void accept(Intent intent) {
        if (busy || intent == null || !saved.optString("phase").equals("authorizing")) return;
        if (Intent.ACTION_VIEW.equals(intent.getAction())) { beginWechat(intent.getData()); return; }
        if (CANCEL.equals(intent.getAction())) { clear("已取消登录"); return; }
        if (!COMPLETE.equals(intent.getAction())) return;
        try {
            AuthorizationResponse response = AuthorizationResponse.fromIntent(intent);
            if (response == null || saved.optLong("deadline") < System.currentTimeMillis()
                || !saved.getString("request").equals(response.request.jsonSerializeString())
                || !response.request.state.equals(response.state)) {
                clear("登录回调无效或已过期，请重新登录"); return;
            }
            state = new AuthState(response, null);
            persist("exchanging");
            busy = true; show("正在完成登录");
            service.performTokenRequest(response.createTokenExchangeRequest(), (token, error) -> {
                try {
                    if (token == null || (java.util.Arrays.asList(scope.split(" ")).contains("offline_access") && token.refreshToken == null)) throw new IllegalStateException();
                    state.update(token, null);
                    saved.remove("request"); saved.remove("deadline"); saved.remove("wechat_verifier"); saved.remove("wechat_scene"); saved.remove("wechat_provider");
                    verifyIdentity(response.request.nonce, null, () -> show("登录成功，可读取资料"));
                    return;
                } catch (Exception ignored) { clear("登录结果未能安全保存，请重新登录"); }
                busy = false; render();
            });
        } catch (Exception ignored) { busy = false; clear("无法完成登录，请重新登录"); }
    }
    static String urlBase64(byte[] data) {
        return Base64.encodeToString(data, Base64.URL_SAFE | Base64.NO_WRAP | Base64.NO_PADDING);
    }

    void beginWechat(Uri url) {
        Uri redirect = Uri.parse(configuration.redirectUri);
        if (!wechatAvailable() || url == null || !"https".equals(url.getScheme())
            || !redirect.getAuthority().equals(url.getAuthority()) || !"/mobile/android/wechat".equals(url.getPath())
            || url.getQuery() != null || url.getFragment() == null || url.getFragment().length() > 800
            || !saved.has("wechat_verifier") || saved.optLong("deadline") <= System.currentTimeMillis()) return;
        try {
            JSONObject config = new JSONObject(new String(Base64.decode(url.getFragment(), Base64.URL_SAFE), StandardCharsets.UTF_8));
            String scene = config.getString("scene");
            String provider = config.getString("provider");
            if (!configuration.wechatAppId.equals(config.getString("appid"))
                || !scene.matches("[A-Za-z0-9_-]{24}")) return;
            var api = WXAPIFactory.createWXAPI(context, configuration.wechatAppId, true);
            if (!api.isWXAppInstalled() || !api.registerApp(configuration.wechatAppId)) {
                show("请安装微信后重试"); return;
            }
            saved.put("wechat_scene", scene).put("wechat_provider", provider);
            persist("authorizing");
            boolean sent;
            if ("wechat_mobile".equals(provider)) {
                SendAuth.Req req = new SendAuth.Req();
                req.scope = "snsapi_userinfo";
                req.state = scene;
                sent = api.sendReq(req);
            } else if ("wechat_mini_launch".equals(provider)) {
                String original = config.getString("original_id");
                String path = config.getString("page");
                if (!original.matches("gh_[A-Za-z0-9]{12}") || !path.matches("[A-Za-z0-9_/-]+")) return;
                WXLaunchMiniProgram.Req req = new WXLaunchMiniProgram.Req();
                req.userName = original;
                req.path = path + "?fromApp=1&scene=" + scene;
                req.miniprogramType = switch (config.getString("version")) {
                    case "develop" -> 1;
                    case "trial" -> 2;
                    default -> 0;
                };
                sent = api.sendReq(req);
            } else return;
            show(sent ? "完成微信授权后返回系统浏览器" : "无法打开微信，请返回系统浏览器重试");
        } catch (Exception ignored) {
            show("无法开始微信授权，请返回系统浏览器重试");
        }
    }

    public void wechatResponse(BaseResp response) {
        if (nativeAuth.wechatPair != null) { nativeAuth.wechatResponse(response); return; }
        if (!saved.optString("phase").equals("authorizing") || !saved.has("wechat_verifier")
            || saved.optLong("deadline") <= System.currentTimeMillis()) return;
        if (response.errCode != BaseResp.ErrCode.ERR_OK) {
            show("微信授权已取消，请返回系统浏览器"); return;
        }
        String scene = saved.optString("wechat_scene");
        if (scene.isEmpty()) return;
        try {
            JSONObject body = new JSONObject().put("scene", scene);
            String action;
            if (response instanceof SendAuth.Resp result && "wechat_mobile".equals(saved.optString("wechat_provider")) && scene.equals(result.state)) {
                if (result.code == null || result.code.isEmpty()) return;
                body.put("login_code", result.code).put("native_state", result.state)
                    .put("native_verifier", saved.getString("wechat_verifier"));
                action = "exchange";
            } else if (response instanceof WXLaunchMiniProgram.Resp result && "wechat_mini_launch".equals(saved.optString("wechat_provider"))) {
                if (result.extMsg != null && !result.extMsg.isEmpty()) {
                    String returned = new JSONObject(result.extMsg).optString("wechatScene");
                    if (!scene.equals(returned)) return;
                }
                body.put("verifier", saved.getString("wechat_verifier"));
                action = "native-return";
            } else return;
            String encoded = body.toString();
            network.execute(() -> {
                boolean ok = sendWechat(action, encoded);
                main.post(() -> {
                    if (scene.equals(saved.optString("wechat_scene"))) {
                        show(ok ? "微信授权已完成，请返回系统浏览器确认" : "微信授权未完成，请返回系统浏览器重试");
                    }
                });
            });
        } catch (Exception ignored) {
            show("微信授权未完成，请返回系统浏览器重试");
        }
    }

    public void wechatMiniReturned(String message) {
        var response = new WXLaunchMiniProgram.Resp(new android.os.Bundle());
        response.extMsg = message;
        response.errCode = BaseResp.ErrCode.ERR_OK;
        wechatResponse(response);
    }

    boolean sendWechat(String action, String body) {
        HttpURLConnection connection = null;
        try {
            Uri issuer = Uri.parse(configuration.authorizationOrigin);
            Uri url = issuer.buildUpon().path("/api/auth/apps/" + configuration.clientId + "/wechat/pairs/" + action)
                .clearQuery().fragment(null).build();
            connection = connection(url.toString());
            connection.setInstanceFollowRedirects(false);
            connection.setConnectTimeout(8000);
            connection.setReadTimeout(8000);
            connection.setRequestMethod("POST");
            connection.setRequestProperty("Content-Type", "application/json");
            connection.setDoOutput(true);
            try (var output = connection.getOutputStream()) { output.write(body.getBytes(StandardCharsets.UTF_8)); }
            return connection.getResponseCode() == 200;
        } catch (Exception ignored) {
            return false;
        } finally {
            if (connection != null) connection.disconnect();
        }
    }

    public void profile(boolean forceRefresh) {
        if (busy) return;
        if (state == null) { show("请先登录"); return; }
        if(forceRefresh && state.getRefreshToken()==null){show("此短期登录没有刷新授权，请重新登录。");return;}
        failureCode = null; busy = true; show("正在验证登录状态");
        if (forceRefresh || state.getNeedsTokenRefresh()) {
            try { persist("refreshing"); }
            catch (Exception ignored) { busy = false; clear("安全存储不可用，请重新登录"); return; }
            service.performTokenRequest(state.createTokenRefreshRequest(), (token, error) -> {
                try {
                    if (token == null || (java.util.Arrays.asList(scope.split(" ")).contains("offline_access") && token.refreshToken == null)) throw new IllegalStateException();
                    state.update(token, null); verifyIdentity(null, validatedSubject, this::fetchProfile);
                } catch (Exception ignored) { busy = false; clear("刷新结果未确定或授权已失效，请重新登录"); }
            });
        } else fetchProfile();
    }
    void fetchProfile() {
        String access = state.getAccessToken();
        network.execute(() -> {
            String text = null; JSONObject profile = null;
            boolean invalid = false;
            try {
                HttpURLConnection conn = connection(configuration.issuer + "/userinfo");
                try {
                    conn.setRequestProperty("Authorization", "Bearer " + access);
                    int status = conn.getResponseCode();
                    invalid = status == 401 || status == 403;
                    if (status != 200) throw new IllegalStateException();
                    java.io.ByteArrayOutputStream bytes = new java.io.ByteArrayOutputStream();
                    byte[] chunk = new byte[4096];
                    int size;
                    while ((size = conn.getInputStream().read(chunk)) != -1) {
                        if (bytes.size() + size > 65_536) throw new IllegalStateException();
                        bytes.write(chunk, 0, size);
                    }
                    JSONObject user = new JSONObject(new String(bytes.toByteArray(), StandardCharsets.UTF_8));
                    if(!validatedSubject.equals(user.optString("sub"))){invalid=true;throw new IllegalStateException();}
                    IDTokenValidator.validateUserInfo(validatedSubject, user); profile = user;
                    text = "已验证身份：" + user.optString("name", user.getString("sub"));
                } finally { conn.disconnect(); }
            } catch (Exception ignored) { /* Never display URLs, exception bodies or tokens. */ }
            final String result = text; final JSONObject user = profile; final boolean revoked = invalid;
            main.post(() -> { busy = false; if (revoked) clear("应用登录已失效，请重新登录"); else { if(user!=null)verifiedUser=user; show(result != null ? result : "无法读取资料，请检查网络后重试"); } });
        });
    }
    void verifyIdentity(String nonce, String expectedSubject, Runnable done) {
        busy = true;
        network.execute(() -> {
            JSONObject claims = null;
            try { claims = IDTokenValidator.validate(state.getIdToken(), state.getAccessToken(), configuration.issuer, configuration.clientId, nonce, expectedSubject); } catch (Exception ignored) { }
            final JSONObject verified = claims;
            main.post(() -> {
                try { if (verified == null) throw new IllegalStateException(); validatedSubject = verified.getString("sub"); persist("ready"); busy = false; done.run(); }
                catch (Exception ignored) { busy = false; clear("身份校验失败，请重新登录。"); }
            });
        });
    }
    public void revoke() {
        if (busy) return;
        if (state == null) { clear("已清除本机登录"); return; }
        String token = state.getRefreshToken() != null ? state.getRefreshToken() : state.getAccessToken();
        try { persist("revoking"); }
        catch (Exception ignored) { clear("已清除本机登录；请在控制台检查服务端授权"); return; }
        busy = true; show("正在撤销应用登录");
        network.execute(() -> {
            boolean done = false;
            try {
                HttpURLConnection conn = connection(configuration.issuer + "/revoke");
                try {
                    conn.setRequestMethod("POST"); conn.setDoOutput(true);
                    conn.setRequestProperty("Content-Type", "application/x-www-form-urlencoded");
                    String body = "client_id=" + URLEncoder.encode(configuration.clientId, "UTF-8") + "&token=" + URLEncoder.encode(token, "UTF-8");
                    conn.getOutputStream().write(body.getBytes(StandardCharsets.UTF_8));
                    done = conn.getResponseCode() == 200;
                } finally { conn.disconnect(); }
            } catch (Exception ignored) { }
            final boolean success = done;
            main.post(() -> { busy = false; clear(success ? "应用登录已撤销；系统浏览器的共享登录由认证中心管理" : "本机已退出，服务端撤销未确认；请在控制台撤销长期授权"); });
        });
    }
    static HttpURLConnection connection(String url) throws Exception {
        HttpURLConnection conn = new SafeConnection(new URL(url));
        conn.setUseCaches(false); conn.setRequestProperty("Cache-Control", "no-store"); conn.setConnectTimeout(10_000); conn.setReadTimeout(10_000); conn.setInstanceFollowRedirects(false);
        return conn;
    }
}
