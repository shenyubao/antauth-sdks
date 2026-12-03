package cn.qianhome.antauth.sdk;
import android.app.Activity;
import androidx.credentials.*;
import androidx.credentials.exceptions.*;
import java.util.concurrent.Executors;
import org.json.JSONObject;

final class NativePasskey {
    static void start(Activity activity, AntAuthClient client, boolean register) {
        JSONObject data = client.transaction.optJSONObject("step").optJSONObject("data");
        JSONObject result = data.optJSONObject("result");
        if (result == null || result.optJSONObject("options") == null) return;
        client.busy=true; client.render();
        String challenge = result.optString("challenge_id");
        CredentialManager manager = CredentialManager.create(activity);
        if (register) {
            manager.createCredentialAsync(activity, new CreatePublicKeyCredentialRequest(result.optJSONObject("options").toString()), null, activity.getMainExecutor(), new CredentialManagerCallback<CreateCredentialResponse, CreateCredentialException>() {
                public void onResult(CreateCredentialResponse response) { if (response instanceof CreatePublicKeyCredentialResponse value) finish(client, "passkey.register.verify", challenge, value.getRegistrationResponseJson()); }
                public void onError(CreateCredentialException ignored) { client.nativeAuth.fail("user_cancelled", "Passkey创建已取消或不可用。"); }
            });
        } else {
            GetCredentialRequest request = new GetCredentialRequest.Builder().addCredentialOption(new GetPublicKeyCredentialOption(result.optJSONObject("options").toString())).build();
            manager.getCredentialAsync(activity, request, null, activity.getMainExecutor(), new CredentialManagerCallback<GetCredentialResponse, GetCredentialException>() {
                public void onResult(GetCredentialResponse response) { if (response.getCredential() instanceof PublicKeyCredential value) finish(client, "passkey.login.verify", challenge, value.getAuthenticationResponseJson()); }
                public void onError(GetCredentialException ignored) { client.nativeAuth.fail("user_cancelled", "Passkey验证已取消或不可用。"); }
            });
        }
    }
    static void finish(AntAuthClient client, String action, String challenge, String json) {
        try { client.busy=false; client.submit(action, new JSONObject().put("challenge_id", challenge).put("credential", new JSONObject(json))); }
        catch (Exception ignored) { client.nativeAuth.fail("invalid_challenge", "Passkey结果无效。"); }
    }
}
