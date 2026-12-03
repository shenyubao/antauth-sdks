package cn.qianhome.antauth.sdk;
import org.junit.Test;
import org.json.*;
import java.util.*;
import static org.junit.Assert.*;
public final class FormSemanticsTest {
    JSONObject fixture() throws Exception { return new JSONObject("{\"step\":{\"data\":{\"context\":{\"agreement_position\":\"login\",\"branding\":{\"terms\":[{\"id\":\"login\",\"positions\":[\"login\"],\"required\":true},{\"id\":\"registration\",\"positions\":[\"register\"],\"required\":true}]}},\"profile\":{\"directory_version\":19,\"can_skip\":false,\"fields\":[{\"key\":\"age\",\"label\":\"年龄\",\"profile\":true,\"data_type\":\"number\",\"rules\":{\"minimum\":18}}]},\"result\":{\"directory_version\":0}}}}"); }
    @Test public void profileUsesDedicatedSnapshotRatherThanLastAction() throws Exception { assertEquals(19,FormSemantics.profile(fixture()).getInt("directory_version")); assertFalse(FormSemantics.profile(fixture()).getBoolean("can_skip")); assertEquals("age",FormSemantics.fields(fixture(),"profile.update").getJSONObject(0).getString("key")); }
    @Test public void agreementPositionsAndRequiredConsentAreEnforced() throws Exception { JSONArray login=FormSemantics.terms(fixture(),"agreements.accept");assertEquals("login",login.getJSONObject(0).getString("id"));assertFalse(FormSemantics.requiredAccepted(login,Collections.emptySet()));assertTrue(FormSemantics.requiredAccepted(login,Collections.singleton("login")));assertEquals("registration",FormSemantics.terms(fixture(),"register.email").getJSONObject(0).getString("id")); }
    @Test public void valuesPreserveBooleanAndNumberTypes() throws Exception { assertEquals(Boolean.FALSE,FormSemantics.typed("false",new JSONObject("{\"data_type\":\"boolean\"}")));assertEquals(21.0,FormSemantics.typed("21",FormSemantics.fields(fixture(),"profile.update").getJSONObject(0))); }
    @Test(expected=IllegalArgumentException.class) public void rejectNumberBelowPolicyMinimum() throws Exception { FormSemantics.typed("10",FormSemantics.fields(fixture(),"profile.update").getJSONObject(0)); }
    @Test(expected=IllegalArgumentException.class) public void rejectUnknownEnumOption() throws Exception { FormSemantics.typed("admin",new JSONObject("{\"data_type\":\"enum\",\"rules\":{\"options\":[\"member\"]}}")); }
    @Test public void namespaceUsesSha256RatherThanCollidingJavaHashes() { assertEquals("Aa".hashCode(),"BB".hashCode()); assertNotEquals(SecureStore.namespaceId("Aa"),SecureStore.namespaceId("BB")); assertEquals(64,SecureStore.namespaceId("Aa").length()); }
    @Test public void dateFieldsRetainISOValues() throws Exception { assertEquals("2026-12-03",FormSemantics.typed("2026-12-03",new JSONObject("{\"data_type\":\"date\"}"))); }
}
