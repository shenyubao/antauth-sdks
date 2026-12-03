package cn.qianhome.antauth.sdk;
import android.app.*;
import android.net.Uri;
import android.webkit.*;
import androidx.webkit.*;
import java.util.Collections;
import org.json.JSONObject;

/** A fresh isolated WebView used exclusively for the server's CAPTCHA page. */
final class CaptchaDialog {
    interface Result { void done(JSONObject proof); }
    static void show(Activity activity, AntAuthClient client, String raw, Result callback) {
        Uri url = Uri.parse(raw), issuer = Uri.parse(client.configuration.issuer), auth = Uri.parse(client.configuration.authorizationOrigin);
        if (!"https".equals(url.getScheme()) || url.getUserInfo() != null || (!url.getAuthority().equals(issuer.getAuthority()) && !url.getAuthority().equals(auth.getAuthority())) || !WebViewFeature.isFeatureSupported(WebViewFeature.WEB_MESSAGE_LISTENER) || !WebViewFeature.isFeatureSupported(WebViewFeature.MULTI_PROFILE)) { client.nativeAuth.fail("unsupported_capability", "此设备无法打开安全人机验证。"); return; }
        String profileName = "antauth-captcha-" + java.util.UUID.randomUUID();
        WebView view = new WebView(activity); WebViewCompat.setProfile(view, profileName); view.getSettings().setJavaScriptEnabled(true);
        view.getSettings().setAllowFileAccess(false); view.getSettings().setAllowContentAccess(false);
        view.getSettings().setSaveFormData(false); view.getSettings().setDomStorageEnabled(false);
        view.getSettings().setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        CookieManager.getInstance().setAcceptThirdPartyCookies(view, false);
        Dialog dialog = new Dialog(activity); dialog.setTitle("人机验证"); dialog.setContentView(view);
        WebViewCompat.addWebMessageListener(view, "AntAuthCaptcha", Collections.singleton("https://" + url.getAuthority()), (web, message, origin, mainFrame, reply) -> {
            if (!mainFrame || !origin.getAuthority().equals(url.getAuthority())) return;
            try { JSONObject value = new JSONObject(message.getData()); String token = value.getString("token"); if (token.isEmpty() || token.length() > 2048) return;
                JSONObject proof = new JSONObject().put("captcha_challenge_id", value.getString("challenge_id")).put("captcha_token", token);
                dialog.dismiss(); callback.done(proof);
            } catch (Exception ignored) { }
        });
        view.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView web, WebResourceRequest request) { Uri target = request.getUrl(); return !"https".equals(target.getScheme()) || (request.isForMainFrame() && (!url.getAuthority().equals(target.getAuthority()) || !url.getPath().equals(target.getPath()))); }
        });
        dialog.setOnDismissListener(ignored -> { view.stopLoading(); WebViewCompat.removeWebMessageListener(view, "AntAuthCaptcha"); view.destroy(); try { ProfileStore.getInstance().deleteProfile(profileName); } catch (IllegalStateException ignoredFailure) { /* Isolated profile contains no business credentials. */ } });
        dialog.show(); dialog.getWindow().setLayout(-1, -1); view.loadUrl(raw);
    }
}
