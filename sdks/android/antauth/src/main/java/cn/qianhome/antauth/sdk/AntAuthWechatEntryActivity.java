package cn.qianhome.antauth.sdk;

import android.app.Activity;
import android.content.Intent;
import android.os.Bundle;
import com.tencent.mm.opensdk.modelbase.BaseReq;
import com.tencent.mm.opensdk.modelbase.BaseResp;
import com.tencent.mm.opensdk.modelmsg.ShowMessageFromWX;
import com.tencent.mm.opensdk.openapi.IWXAPIEventHandler;
import com.tencent.mm.opensdk.openapi.WXAPIFactory;

public final class AntAuthWechatEntryActivity extends Activity implements IWXAPIEventHandler {
    @Override public void onCreate(Bundle saved) {
        super.onCreate(saved);
        receive(getIntent());
    }

    @Override protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        receive(intent);
    }

    private void receive(Intent intent) {
        if (AntAuthClient.active == null || AntAuthClient.active.configuration.wechatAppId.isEmpty() || !WXAPIFactory
            .createWXAPI(this, AntAuthClient.active.configuration.wechatAppId, true).handleIntent(intent, this)) finish();
    }

    @Override public void onReq(BaseReq request) {
        if (request instanceof ShowMessageFromWX.Req shown && shown.message != null && shown.message.messageExt != null) {
            AntAuthClient.active.wechatMiniReturned(shown.message.messageExt);
        }
        finish();
    }

    @Override public void onResp(BaseResp response) {
        AntAuthClient.active.wechatResponse(response);
        finish();
    }
}
