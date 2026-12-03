package cn.qianhome.antauth.sdk;
import android.net.Uri;
import org.json.JSONObject;
final class EmailLinks {
    static void consume(AntAuthClient client,String link,String password){try{
        Uri url=Uri.parse(link.trim()),source=Uri.parse(client.configuration.authorizationOrigin);
        if(!"https".equals(url.getScheme())||!source.getAuthority().equals(url.getAuthority())||url.getUserInfo()!=null||!("/auth/"+client.configuration.clientId).equals(url.getPath())||url.getFragment()==null)throw new IllegalArgumentException();
        Uri fragment=Uri.parse("https://mail.invalid/?"+url.getFragment());String purpose=fragment.getQueryParameter("action"),token=fragment.getQueryParameter("token");
        if(fragment.getQueryParameters("action").size()!=1||fragment.getQueryParameters("token").size()!=1||(!"verify".equals(purpose)&&!"reset".equals(purpose))||token==null||token.length()<32||token.length()>200)throw new IllegalArgumentException();
        JSONObject input=new JSONObject().put("purpose",purpose).put("token",token);if(purpose.equals("reset")){if(password==null||password.isEmpty())throw new IllegalArgumentException();input.put("password",password);}client.submit("email.consume",input);
    }catch(Exception ignored){client.nativeAuth.fail("invalid_email_link","请粘贴当前应用完整邮件链接；找回时填写新密码。");}}
}
