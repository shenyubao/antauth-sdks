package cn.qianhome.antauth.sdk;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.math.BigInteger;
import java.net.HttpURLConnection;
import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.KeyFactory;
import java.security.MessageDigest;
import java.security.Signature;
import java.security.spec.RSAPublicKeySpec;
import java.util.Base64;
import org.json.JSONArray;
import org.json.JSONObject;

/** Independent RS256 validation; no token is trusted merely because AppAuth parsed it. */
public final class IDTokenValidator {
    private IDTokenValidator() {}
    private static GeneralSecurityException invalid() { return new GeneralSecurityException("Identity verification failed"); }

    public static JSONObject validate(String idToken, String accessToken, String issuer, String clientId, String nonce) throws Exception {
        return validate(idToken, accessToken, issuer, clientId, nonce, null);
    }

    public static JSONObject validate(String idToken, String accessToken, String issuer, String clientId, String nonce, String expectedSubject) throws Exception {
        URI origin = new URI(issuer);
        if (!"https".equals(origin.getScheme()) || origin.getHost() == null || origin.getUserInfo() != null || origin.getQuery() != null || origin.getFragment() != null || !origin.getPath().equals("/oidc/" + clientId)) throw invalid();
        HttpURLConnection connection = AntAuthClient.connection(issuer + "/jwks");
        try {
            connection.setInstanceFollowRedirects(false);
            connection.setUseCaches(false);
            connection.setRequestProperty("Cache-Control", "no-store");
            if (connection.getResponseCode() != 200) throw invalid();
            ByteArrayOutputStream body = new ByteArrayOutputStream();
            byte[] block = new byte[4096]; int count;
            try (InputStream input = connection.getInputStream()) {
                while ((count = input.read(block)) != -1) {
                    if (body.size() + count > 1_048_576) throw invalid();
                    body.write(block, 0, count);
                }
            }
            return validate(idToken, accessToken, issuer, clientId, nonce, expectedSubject, new JSONObject(body.toString("UTF-8")), System.currentTimeMillis() / 1000L);
        } finally { connection.disconnect(); }
    }

    /** Pure validation overload for deterministic signed-fixture tests. */
    public static JSONObject validate(String idToken, String accessToken, String issuer, String clientId, String nonce, String expectedSubject, JSONObject jwks, long now) throws Exception {
        if (idToken == null || idToken.length() > 16_384 || accessToken == null || accessToken.isEmpty() || issuer == null || clientId == null || clientId.isEmpty()) throw invalid();
        String[] parts = idToken.split("\\.", -1);
        if (parts.length != 3) throw invalid();
        JSONObject header = new JSONObject(new String(decode(parts[0]), StandardCharsets.UTF_8));
        JSONObject claims = new JSONObject(new String(decode(parts[1]), StandardCharsets.UTF_8));
        if (!"RS256".equals(header.opt("alg")) || !(header.opt("kid") instanceof String) || header.getString("kid").isEmpty() || header.has("crit") || header.has("b64") || header.has("jwk") || header.has("jku") || header.has("x5u")) throw invalid();
        if (header.has("typ") && !"JWT".equals(header.opt("typ"))) throw invalid();
        JSONArray keys = jwks.getJSONArray("keys");
        if (keys.length() > 32) throw invalid();
        JSONObject key = null;
        for (int i = 0; i < keys.length(); i++) {
            JSONObject candidate = keys.getJSONObject(i);
            if (header.getString("kid").equals(candidate.opt("kid"))) {
                if (key != null) throw invalid();
                key = candidate;
            }
        }
        if (key == null || !"RSA".equals(key.opt("kty")) || key.has("alg") && !"RS256".equals(key.opt("alg")) || key.has("use") && !"sig".equals(key.opt("use"))) throw invalid();
        if (key.has("key_ops")) {
            JSONArray operations = key.getJSONArray("key_ops"); boolean verify = false;
            for (int i = 0; i < operations.length(); i++) if ("verify".equals(operations.get(i))) verify = true;
            if (!verify) throw invalid();
        }
        BigInteger modulus = new BigInteger(1, decode(key.getString("n"))), exponent = new BigInteger(1, decode(key.getString("e")));
        if (modulus.bitLength() < 2048 || modulus.bitLength() > 8192 || exponent.bitLength() > 32 || exponent.compareTo(BigInteger.valueOf(3)) < 0 || !exponent.testBit(0)) throw invalid();
        Signature signature = Signature.getInstance("SHA256withRSA");
        signature.initVerify(KeyFactory.getInstance("RSA").generatePublic(new RSAPublicKeySpec(modulus, exponent)));
        signature.update((parts[0] + "." + parts[1]).getBytes(StandardCharsets.US_ASCII));
        if (!signature.verify(decode(parts[2]))) throw invalid();
        if (!issuer.equals(claims.opt("iss"))) throw invalid();
        Object audience = claims.opt("aud"); int audienceCount = 0; boolean matches = false;
        if (audience instanceof String) { audienceCount = 1; matches = clientId.equals(audience); }
        else if (audience instanceof JSONArray) {
            JSONArray values = (JSONArray) audience; audienceCount = values.length();
            for (int i = 0; i < values.length(); i++) { if (!(values.get(i) instanceof String)) throw invalid(); if (clientId.equals(values.get(i))) matches = true; }
        }
        if (!matches || audienceCount == 0 || audienceCount > 1 && !clientId.equals(claims.opt("azp")) || claims.has("azp") && !clientId.equals(claims.opt("azp"))) throw invalid();
        double expiration = numeric(claims, "exp"), issued = numeric(claims, "iat");
        if (expiration <= now - 30 || issued > now + 30 || issued > expiration || claims.has("nbf") && numeric(claims, "nbf") > now + 30) throw invalid();
        Object subject = claims.opt("sub");
        if (!(subject instanceof String) || ((String) subject).isEmpty() || ((String) subject).length() > 1024 || expectedSubject != null && !expectedSubject.equals(subject)) throw invalid();
        if (nonce != null && (nonce.isEmpty() || !constantEquals(nonce, claims.opt("nonce")))) throw invalid();
        byte[] accessHash = MessageDigest.getInstance("SHA-256").digest(accessToken.getBytes(StandardCharsets.US_ASCII));
        byte[] half = java.util.Arrays.copyOf(accessHash, accessHash.length / 2);
        if (!constantEquals(Base64.getUrlEncoder().withoutPadding().encodeToString(half), claims.opt("at_hash"))) throw invalid();
        return claims;
    }

    public static void validateUserInfo(String subject, JSONObject userInfo) throws Exception {
        if (subject == null || subject.isEmpty() || !subject.equals(userInfo.opt("sub"))) throw invalid();
    }

    private static byte[] decode(String value) throws Exception {
        if (value == null || value.isEmpty() || !value.matches("[A-Za-z0-9_-]+") || value.length() % 4 == 1) throw invalid();
        byte[] bytes = Base64.getUrlDecoder().decode(value);
        if (!Base64.getUrlEncoder().withoutPadding().encodeToString(bytes).equals(value)) throw invalid();
        return bytes;
    }

    private static double numeric(JSONObject claims, String key) throws Exception {
        Object value = claims.opt(key);
        if (!(value instanceof Number)) throw invalid();
        double number = ((Number) value).doubleValue();
        if (!Double.isFinite(number) || number < 0) throw invalid();
        return number;
    }

    private static boolean constantEquals(String expected, Object actual) {
        return actual instanceof String && MessageDigest.isEqual(expected.getBytes(StandardCharsets.UTF_8), ((String) actual).getBytes(StandardCharsets.UTF_8));
    }
}
