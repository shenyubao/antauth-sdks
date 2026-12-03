package cn.qianhome.antauth.sdk;
import android.net.Uri;
/** Public configuration only. Native clients never contain a client secret. */
public final class AntAuthConfiguration {
    public String scope = "openid profile email offline_access";
    public final java.util.Map<String,String> apis = new java.util.HashMap<>();
    public final String issuer, clientId, authorizationOrigin, redirectUri, nativeClientId, wechatAppId;
    public AntAuthConfiguration(String issuer, String clientId, String authorizationOrigin, String redirectUri, String nativeClientId) { this(issuer, clientId, authorizationOrigin, redirectUri, nativeClientId, ""); }
    public AntAuthConfiguration(String issuer, String clientId, String authorizationOrigin, String redirectUri, String nativeClientId, String wechatAppId) {
        this.issuer = issuer; this.clientId = clientId; this.redirectUri = redirectUri; this.nativeClientId = nativeClientId; this.wechatAppId = wechatAppId == null ? "" : wechatAppId;
        Uri source = Uri.parse(issuer);
        this.authorizationOrigin = authorizationOrigin == null || authorizationOrigin.isEmpty() ? source.getScheme() + "://" + source.getAuthority() : authorizationOrigin;
    }
}
