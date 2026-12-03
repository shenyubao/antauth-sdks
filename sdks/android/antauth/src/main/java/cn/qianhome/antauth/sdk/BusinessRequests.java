package cn.qianhome.antauth.sdk;
import android.net.Uri;
import java.net.*;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.*;
import org.json.*;

final class BusinessRequests {
    static void send(AntAuthClient client,String name,String path,JSONObject options,AntAuthClient.RequestCallback callback) {
        if(client.busy||!client.isAuthenticated()){callback.failed("invalid_state","请先完成登录并等待当前操作。");return;}
        try {
            String raw=client.apiOrigins.get(name);if(raw==null)throw new IllegalArgumentException();Uri origin=Uri.parse(raw),url=Uri.parse(raw.replaceAll("/+$","")+path);
            String method=options.optString("method","GET").toUpperCase(Locale.ROOT);JSONObject headers=options.optJSONObject("headers");
            if(!"https".equals(origin.getScheme())||origin.getUserInfo()!=null||origin.getQuery()!=null||origin.getFragment()!=null||(!origin.getPath().isEmpty()&&!origin.getPath().equals("/"))||!path.startsWith("/")||path.startsWith("//")||path.contains("\\")||!origin.getAuthority().equals(url.getAuthority())||!Arrays.asList("GET","POST","PUT","PATCH","DELETE").contains(method))throw new IllegalArgumentException();
            if(headers!=null)for(Iterator<String>it=headers.keys();it.hasNext();)if(Arrays.asList("authorization","cookie","host","referer").contains(it.next().toLowerCase(Locale.ROOT)))throw new IllegalArgumentException();
            byte[] body=options.has("body")?options.get("body").toString().getBytes(StandardCharsets.UTF_8):null;if(body!=null&&body.length>1_048_576)throw new IllegalArgumentException();
            client.busy=true;client.persist("refreshing");
            Runnable request=()->{
                try{client.persist("ready");}catch(Exception ignored){client.busy=false;client.clear("安全存储不可用，请重新登录。");callback.failed("secure_storage_unavailable","安全存储不可用。");return;}
                String access=client.state.getAccessToken();client.network.execute(()->{JSONObject output=null;try{
                    HttpURLConnection connection=AntAuthClient.connection(url.toString());connection.setUseCaches(false);
                    try{connection.setRequestMethod(method);connection.setRequestProperty("Authorization","Bearer "+access);if(headers!=null)for(Iterator<String>it=headers.keys();it.hasNext();){String key=it.next();connection.setRequestProperty(key,headers.getString(key));}
                        if(body!=null){connection.setDoOutput(true);connection.setRequestProperty("Content-Type","application/json");connection.getOutputStream().write(body);}
                        int status=connection.getResponseCode();if(status>=300&&status<400)throw new IllegalStateException();InputStream stream=status>=400?connection.getErrorStream():connection.getInputStream();ByteArrayOutputStream bytes=new ByteArrayOutputStream();if(stream!=null){byte[] block=new byte[4096];int size;while((size=stream.read(block))!=-1){if(bytes.size()+size>2_097_152)throw new IllegalStateException();bytes.write(block,0,size);}}
                        String text=bytes.toString("UTF-8");Object value=JSONObject.NULL;if(!text.isEmpty()){try{value=new JSONTokener(text).nextValue();}catch(Exception ignored){value=text;}}
                        output=new JSONObject().put("status",status).put("data",value);
                    }finally{connection.disconnect();}
                }catch(Exception ignored){}final JSONObject value=output;client.main.post(()->{client.busy=false;if(value==null)callback.failed("request_failed","业务服务请求未完成。");else{if(value.optInt("status")==401)client.clear("应用授权已失效，请重新登录。");callback.completed(value);}});});
            };
            if(client.state.getNeedsTokenRefresh())client.service.performTokenRequest(client.state.createTokenRefreshRequest(),(token,error)->{if(token==null){client.busy=false;client.clear("刷新结果未确定，请重新登录。");callback.failed("restart_required","请重新登录。");}else{client.state.update(token,null);client.verifyIdentity(null,client.validatedSubject,()->{client.busy=true;request.run();});}});else request.run();
        }catch(Exception ignored){client.busy=false;callback.failed("invalid_request","业务请求不在已配置范围内。");}
    }
}
