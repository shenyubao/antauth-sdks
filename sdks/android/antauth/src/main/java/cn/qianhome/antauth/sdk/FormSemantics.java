package cn.qianhome.antauth.sdk;
import org.json.*;
import java.time.*;
import java.util.*;
/** Platform-independent form policy, also exercised by JVM fixture tests. */
public final class FormSemantics {
    static JSONObject object(JSONObject source,String key){JSONObject value=source.optJSONObject(key);return value==null?new JSONObject():value;}
    public static JSONObject profile(JSONObject transaction){return object(object(object(transaction,"step"),"data"),"profile");}
    public static JSONArray terms(JSONObject transaction,String action){JSONObject context=object(object(object(transaction,"step"),"data"),"context");String position=action.contains("register")?"register":context.optString("agreement_position","login");JSONArray raw=object(context,"branding").optJSONArray("terms"),out=new JSONArray();if(raw!=null)for(int i=0;i<raw.length();i++){JSONObject term=raw.optJSONObject(i);JSONArray positions=term==null?null:term.optJSONArray("positions");if(positions!=null)for(int j=0;j<positions.length();j++)if(position.equals(positions.optString(j))){out.put(term);break;}}return out;}
    public static JSONArray fields(JSONObject transaction,String action){boolean registration=action.contains("register");JSONObject data=object(object(transaction,"step"),"data");JSONArray raw=registration?object(data,"context").optJSONArray("public_fields"):profile(transaction).optJSONArray("fields"),out=new JSONArray();if(raw!=null)for(int i=0;i<raw.length();i++){JSONObject field=raw.optJSONObject(i);if(field!=null&&field.optBoolean(registration?"registration":"profile"))out.put(field);}return out;}
    public static Object typed(String value,JSONObject field)throws Exception{JSONObject rules=object(field,"rules");switch(field.optString("data_type","string")){
        case "boolean":if(!value.equals("true")&&!value.equals("false"))throw new IllegalArgumentException();return Boolean.parseBoolean(value);
        case "number":double number=Double.parseDouble(value);if(!Double.isFinite(number)||number<rules.optDouble("minimum",Double.NEGATIVE_INFINITY)||number>rules.optDouble("maximum",Double.POSITIVE_INFINITY))throw new IllegalArgumentException();return number;
        case "enum":JSONArray options=rules.optJSONArray("options");if(options!=null)for(int i=0;i<options.length();i++)if(value.equals(options.optString(i)))return value;throw new IllegalArgumentException();
        case "date":LocalDate.parse(value);return value;
        case "datetime":OffsetDateTime.parse(value);return value;
        default:if(value.length()<rules.optInt("min_length",0)||value.length()>rules.optInt("max_length",4000))throw new IllegalArgumentException();return value;
    }}
    public static boolean requiredAccepted(JSONArray terms,Set<String> accepted){for(int i=0;i<terms.length();i++){JSONObject term=terms.optJSONObject(i);if(term!=null&&term.optBoolean("required")&&!accepted.contains(term.optString("id")))return false;}return true;}
}
