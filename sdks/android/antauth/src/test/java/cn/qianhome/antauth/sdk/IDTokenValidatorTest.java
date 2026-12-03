package cn.qianhome.antauth.sdk;

import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import org.json.JSONObject;
import org.json.JSONArray;
import org.junit.Test;
import static org.junit.Assert.*;

public class IDTokenValidatorTest {
    private JSONObject fixture() throws Exception {
        try (InputStream input = getClass().getClassLoader().getResourceAsStream("id-tokens.json")) {
            assertNotNull(input);
            return new JSONObject(new String(input.readAllBytes(), StandardCharsets.UTF_8));
        }
    }

    @Test public void validatesRealRsaSignaturesAndBoundClaims() throws Exception {
        JSONObject fixture = fixture();
        JSONArray cases = fixture.getJSONArray("cases");
        for (int i = 0; i < cases.length(); i++) {
            JSONObject value = cases.getJSONObject(i);
            String nonce = value.isNull("nonce") ? null : value.getString("nonce");
            String subject = value.isNull("expectedSubject") ? null : value.getString("expectedSubject");
            try {
                JSONObject claims = IDTokenValidator.validate(value.getString("token"), fixture.getString("accessToken"), fixture.getString("issuer"), fixture.getString("clientId"), nonce, subject, fixture.getJSONObject("jwks"), fixture.getLong("now"));
                assertTrue(value.getString("name"), value.getBoolean("valid"));
                assertEquals(fixture.getString("subject"), claims.getString("sub"));
            } catch (Exception error) {
                if (value.getBoolean("valid")) throw new AssertionError(value.getString("name"), error);
            }
        }
    }

    @Test public void rejectsDuplicateKidAndWrongUserInfoSubject() throws Exception {
        JSONObject fixture = fixture(), keys = fixture.getJSONObject("jwks");
        keys.getJSONArray("keys").put(new JSONObject(keys.getJSONArray("keys").getJSONObject(0).toString()));
        String token = fixture.getJSONArray("cases").getJSONObject(0).getString("token");
        assertThrows(Exception.class, () -> IDTokenValidator.validate(token, fixture.getString("accessToken"), fixture.getString("issuer"), fixture.getString("clientId"), "fixture-nonce", null, keys, fixture.getLong("now")));
        IDTokenValidator.validateUserInfo("fixture-subject", new JSONObject().put("sub", "fixture-subject"));
        assertThrows(Exception.class, () -> IDTokenValidator.validateUserInfo("fixture-subject", new JSONObject().put("sub", "other")));
    }
}
