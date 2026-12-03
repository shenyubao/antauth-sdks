package cn.qianhome.antauth.sdk;
import android.app.Activity;
import android.os.Bundle;
/** Host-configured App Link entry for optional system-browser WeChat handoff. */
public final class AntAuthWechatLinkActivity extends Activity {
    @Override public void onCreate(Bundle state) { super.onCreate(state); AntAuthClient client = AntAuthClient.active; if(client!=null){client.accept(getIntent());client.present(this);}finish(); }
}
