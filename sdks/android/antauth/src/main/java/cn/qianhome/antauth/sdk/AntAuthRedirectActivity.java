package cn.qianhome.antauth.sdk;
import android.app.Activity;
import android.content.Intent;
import android.os.Bundle;
public final class AntAuthRedirectActivity extends Activity {
    @Override public void onCreate(Bundle state) {
        super.onCreate(state); AntAuthClient client = AntAuthClient.active;
        if (client != null && client.nativeAuth.acceptBrowser(getIntent().getData())) { startActivity(new Intent(this, AntAuthActivity.class).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP)); }
        else startActivity(new Intent(this, cn.qianhome.antauth.internal.appauth.RedirectUriReceiverActivity.class).setData(getIntent().getData()));
        finish();
    }
}
