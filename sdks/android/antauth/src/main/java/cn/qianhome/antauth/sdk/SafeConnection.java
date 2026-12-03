package cn.qianhome.antauth.sdk;
import java.net.*;
import java.io.*;
import java.util.*;
import java.util.concurrent.TimeUnit;
import okhttp3.*;

/** HttpURLConnection adapter for AppAuth with a private no-cookie, no-cache, no-redirect transport. */
final class SafeConnection extends HttpURLConnection {
    static final OkHttpClient HTTP = new OkHttpClient.Builder().cookieJar(CookieJar.NO_COOKIES).followRedirects(false).followSslRedirects(false).cache(null).build();
    final ByteArrayOutputStream output = new ByteArrayOutputStream();
    final Map<String,String> requestHeaders = new LinkedHashMap<>();
    Response response;
    SafeConnection(URL url) { super(url); }
    @Override public void connect() throws IOException {
        if (response != null) return;
        if (!url.getProtocol().equals("https") || url.getUserInfo() != null) throw new IOException("Invalid authentication endpoint");
        Request.Builder builder = new Request.Builder().url(url);
        for (Map.Entry<String,String> header: requestHeaders.entrySet()) if (!header.getKey().equalsIgnoreCase("Cookie")) builder.header(header.getKey(),header.getValue());
        builder.header("Cache-Control","no-store");
        RequestBody body = method.equals("GET") || method.equals("HEAD") ? null : RequestBody.create(output.toByteArray(), MediaType.parse(requestHeaders.getOrDefault("Content-Type","application/x-www-form-urlencoded")));
        builder.method(method,body);
        response = HTTP.newBuilder().connectTimeout(getConnectTimeout()>0?getConnectTimeout():10000,TimeUnit.MILLISECONDS).readTimeout(getReadTimeout()>0?getReadTimeout():10000,TimeUnit.MILLISECONDS).build().newCall(builder.build()).execute();
        connected = true;
    }
    @Override public void disconnect(){if(response!=null){response.close();response=null;}connected=false;}
    @Override public boolean usingProxy(){return false;}
    @Override public OutputStream getOutputStream(){doOutput=true;return output;}
    @Override public InputStream getInputStream()throws IOException{connect();if(response.code()>=400)throw new FileNotFoundException("Request rejected");return response.body()==null?new ByteArrayInputStream(new byte[0]):response.body().byteStream();}
    @Override public InputStream getErrorStream(){try{connect();return response.body()==null?null:response.body().byteStream();}catch(IOException ignored){return null;}}
    @Override public int getResponseCode()throws IOException{connect();return response.code();}
    @Override public String getResponseMessage()throws IOException{connect();return response.message();}
    @Override public void setRequestProperty(String key,String value){requestHeaders.put(key,value);}
    @Override public void addRequestProperty(String key,String value){requestHeaders.put(key,value);}
    @Override public String getRequestProperty(String key){return requestHeaders.get(key);}
    @Override public Map<String,List<String>> getHeaderFields(){try{connect();return response.headers().toMultimap();}catch(IOException ignored){return Collections.emptyMap();}}
    @Override public String getHeaderField(String key){try{connect();return response.header(key);}catch(IOException ignored){return null;}}
}
