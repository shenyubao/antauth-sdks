package cn.qianhome.antauth.reactnative;
import com.facebook.react.bridge.*;
import cn.qianhome.antauth.sdk.*;
import org.json.*;
public final class AntAuthModule extends NativeAntAuthSpec {
    AntAuthClient client;
    AntAuthModule(ReactApplicationContext context) { super(context); }
    @Override public String getName() { return "NativeAntAuth"; }
    @Override public void configure(String json, Promise promise) {
        getReactApplicationContext().runOnUiQueueThread(() -> { try { JSONObject value=new JSONObject(json); AntAuthConfiguration configuration=new AntAuthConfiguration(value.getString("issuer"),value.getString("clientId"),value.optString("authorizationOrigin"),value.getString("redirectUri"),value.optString("nativeClientId"),value.optString("wechatAppId"));configuration.scope=value.optString("scope", "openid profile email offline_access");JSONObject apis=value.optJSONObject("apis");if(apis!=null)for(java.util.Iterator<String> keys=apis.keys();keys.hasNext();){String key=keys.next();configuration.apis.put(key,apis.getString(key));}client=AntAuthClient.configure(getReactApplicationContext(),configuration);promise.resolve(null); } catch(Exception ignored){promise.reject("invalid_configuration","应用配置无效。");} });
    }
    String state() { try { JSONObject value=new JSONObject().put("status",client.message()).put("authenticated",client.isAuthenticated()).put("busy",client.isBusy()).put("scope",client.getGrantedScope());if(client.getUserInfo()!=null)value.put("user",client.getUserInfo());if(client.transaction!=null){JSONObject transaction=new JSONObject(client.transaction.toString());JSONObject step=transaction.optJSONObject("step"),data=step==null?null:step.optJSONObject("data");if(data!=null)data.remove("result");value.put("transaction",transaction);}if(client.failureCode!=null)value.put("error",new JSONObject().put("code",client.failureCode).put("message",client.message()));return value.toString();}catch(Exception ignored){return "{}";} }
    void waitForResult(Promise promise,long deadline){
        if(!client.isBusy()){if(client.failureCode!=null)promise.reject(client.failureCode,client.message());else promise.resolve(state());return;}
        if(android.os.SystemClock.elapsedRealtime()>deadline){promise.reject("operation_unknown","操作尚未确认，请读取当前状态；不要自动重试原请求。");return;}
        new android.os.Handler(android.os.Looper.getMainLooper()).postDelayed(()->waitForResult(promise,deadline),50);
    }
    void run(Promise promise,Runnable action){getReactApplicationContext().runOnUiQueueThread(()->{if(client==null){promise.reject("invalid_configuration","请先配置AntAuth。");return;}if(client.isBusy()){promise.reject("operation_in_progress","请等待当前操作完成。");return;}try{action.run();waitForResult(promise,android.os.SystemClock.elapsedRealtime()+60000);}catch(Exception ignored){promise.reject("invalid_input","操作输入无效。");}});}
    @Override public void present(Promise promise){getReactApplicationContext().runOnUiQueueThread(()->{if(client==null||getCurrentActivity()==null){promise.reject("invalid_state","应用不在前台。");return;}client.present(getCurrentActivity());promise.resolve(null);});}
    @Override public void start(Promise promise){run(promise,()->client.start());}
    @Override public void getState(Promise promise){getReactApplicationContext().runOnUiQueueThread(()->{if(client==null)promise.reject("invalid_configuration","请先配置AntAuth。");else promise.resolve(state());});}
    @Override public void submit(String action,String input,Promise promise){run(promise,()->{try{client.submit(action,new JSONObject(input));}catch(Exception ignored){throw new IllegalArgumentException();}});}
    @Override public void refreshTransaction(Promise promise){run(promise,()->client.refreshTransaction());}
    @Override public void readProfile(Promise promise){run(promise,()->client.profile(false));}
    @Override public void refreshSession(Promise promise){run(promise,()->client.profile(true));}
    @Override public void revoke(Promise promise){run(promise,()->client.revoke());}
    @Override public void startBrowserLogout(Promise promise){run(promise,()->client.startBrowserLogout());}
    @Override public void signInWithBrowser(Promise promise){run(promise,()->client.login());}
    @Override public void signInWithPasskey(boolean register,Promise promise){run(promise,()->{if(getCurrentActivity()==null)throw new IllegalStateException();client.signInWithPasskey(getCurrentActivity(),register);});}
    @Override public void request(String apiName,String path,String options,Promise promise){getReactApplicationContext().runOnUiQueueThread(()->{if(client==null){promise.reject("invalid_state","请先配置AntAuth。");return;}try{client.request(apiName,path,new JSONObject(options),new AntAuthClient.RequestCallback(){public void completed(JSONObject response){promise.resolve(response.toString());}public void failed(String code,String message){promise.reject(code,message);}});}catch(Exception ignored){promise.reject("invalid_request","请求无效。");}});}
    @Override public void cancel(Promise promise){run(promise,()->client.submit("cancel",new JSONObject()));}
}
