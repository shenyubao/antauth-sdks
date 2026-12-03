package cn.qianhome.antauth.sdk;

import android.content.Context;
import android.security.keystore.KeyGenParameterSpec;
import android.security.keystore.KeyProperties;
import android.util.AtomicFile;
import java.io.File;
import java.io.FileOutputStream;
import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.security.KeyStore;
import javax.crypto.Cipher;
import javax.crypto.KeyGenerator;
import javax.crypto.SecretKey;
import javax.crypto.spec.GCMParameterSpec;
import org.json.JSONObject;

/** All auth state (including pending PKCE) is encrypted, atomic and excluded from backups. */
final class SecureStore {
    private final AtomicFile file;
    private final String alias;
    SecureStore(Context context, String namespace) {
        file = new AtomicFile(new File(context.getNoBackupFilesDir(), "antauth-" + namespaceId(namespace) + ".enc"));
        alias = context.getPackageName() + ".antauth.v1." + namespaceId(namespace);
    }
    private SecretKey key() throws Exception {
        KeyStore store = KeyStore.getInstance("AndroidKeyStore");
        store.load(null);
        if (store.containsAlias(alias)) return (SecretKey) store.getKey(alias, null);
        KeyGenerator generator = KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, "AndroidKeyStore");
        generator.init(new KeyGenParameterSpec.Builder(alias, KeyProperties.PURPOSE_ENCRYPT | KeyProperties.PURPOSE_DECRYPT)
            .setBlockModes(KeyProperties.BLOCK_MODE_GCM).setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
            .setKeySize(256).build());
        return generator.generateKey();
    }
    JSONObject read() throws Exception {
        if (!file.getBaseFile().exists()) return new JSONObject();
        byte[] blob = file.readFully();
        if (blob.length < 28) throw new IllegalStateException();
        Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
        cipher.init(Cipher.DECRYPT_MODE, key(), new GCMParameterSpec(128, blob, 0, 12));
        return new JSONObject(new String(cipher.doFinal(blob, 12, blob.length - 12), StandardCharsets.UTF_8));
    }
    void write(JSONObject value) throws Exception {
        Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
        cipher.init(Cipher.ENCRYPT_MODE, key());
        byte[] encrypted = cipher.doFinal(value.toString().getBytes(StandardCharsets.UTF_8));
        byte[] blob = ByteBuffer.allocate(12 + encrypted.length).put(cipher.getIV()).put(encrypted).array();
        FileOutputStream output = file.startWrite();
        try { output.write(blob); file.finishWrite(output); }
        catch (Exception error) { file.failWrite(output); throw error; }
    }
    static String namespaceId(String value) {
        try { byte[] bytes = java.security.MessageDigest.getInstance("SHA-256").digest(value.getBytes(StandardCharsets.UTF_8)); StringBuilder text = new StringBuilder(); for(byte item:bytes)text.append(String.format(java.util.Locale.ROOT,"%02x",item&255)); return text.toString(); }
        catch (java.security.NoSuchAlgorithmException impossible) { throw new AssertionError(impossible); }
    }
    boolean clear() {
        boolean removed = false, keyRemoved = false;
        try { file.delete(); File base = file.getBaseFile(); removed = !base.exists() && !new File(base.getPath()+".bak").exists() && !new File(base.getPath()+".new").exists(); } catch(Exception ignored) { }
        try { KeyStore store = KeyStore.getInstance("AndroidKeyStore"); store.load(null); if(store.containsAlias(alias))store.deleteEntry(alias); keyRemoved = !store.containsAlias(alias); } catch(Exception ignored) { }
        return removed && keyRemoved;
    }
}
