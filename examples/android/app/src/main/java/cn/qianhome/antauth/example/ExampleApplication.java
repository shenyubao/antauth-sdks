package cn.qianhome.antauth.example;
import cn.qianhome.antauth.sdk.*;
public final class ExampleApplication extends android.app.Application {
    public AntAuthClient auth;
    @Override public void onCreate() { super.onCreate(); auth = new AntAuthClient(this, new AntAuthConfiguration(BuildConfig.ISSUER, BuildConfig.CLIENT_ID, BuildConfig.AUTHORIZATION_ORIGIN, BuildConfig.REDIRECT_URI, BuildConfig.NATIVE_CLIENT_ID, BuildConfig.WECHAT_APP_ID)); }
}
