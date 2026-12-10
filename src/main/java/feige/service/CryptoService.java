package feige.service;

import feige.domain.AppSetting;
import feige.repo.AppSettingRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.crypto.Cipher;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.util.Arrays;
import java.util.Base64;

/**
 * 与 summer-crypto 的 DESedeDecryptor 保持一致的加解密：
 * 密钥串先做 MD5（16 字节），补零到 24 字节作为 DESede key，
 * 算法 DESede/ECB/PKCS5Padding，密文 Base64，可选 ENCRYPT# 前缀。
 */
@Service
public class CryptoService {

    public static final String ENCRYPT_PREFIX = "ENCRYPT#";
    public static final String EMPTY_TEXT = "请输入内容";
    public static final String MISSING_KEY = "管理员尚未配置加解密密钥";
    public static final String BAD_CIPHER = "解密失败，请检查密文或密钥";
    public static final String KEY_TOO_LONG = "密钥不能超过 255 个字符";

    private static final String SETTING_KEY = "crypto.key";
    private static final String TRANSFORMATION = "DESede/ECB/PKCS5Padding";
    private static final int KEY_BYTES = 24;
    private static final int KEY_MAX_LENGTH = 255;

    private final AppSettingRepository settings;

    public CryptoService(AppSettingRepository settings) {
        this.settings = settings;
    }

    @Transactional(readOnly = true)
    public String key() {
        return settings.findById(SETTING_KEY).map(AppSetting::getSettingValue).orElse("");
    }

    @Transactional(readOnly = true)
    public boolean configured() {
        return !key().isEmpty();
    }

    /** 空串表示清除密钥，也就是关闭工具箱加解密。 */
    @Transactional
    public String saveKey(String key) {
        String value = key == null ? "" : key.trim();
        if (value.length() > KEY_MAX_LENGTH) {
            throw new ApiException(HttpStatus.BAD_REQUEST, KEY_TOO_LONG);
        }
        if (value.isEmpty()) {
            settings.deleteById(SETTING_KEY);
            return "";
        }
        AppSetting setting = settings.findById(SETTING_KEY).orElseGet(AppSetting::new);
        setting.setSettingKey(SETTING_KEY);
        setting.setSettingValue(value);
        settings.save(setting);
        return value;
    }

    public String encrypt(String text, boolean withPrefix) {
        String plain = requireText(text);
        String key = requireKey();
        try {
            byte[] encrypted = cipher(Cipher.ENCRYPT_MODE, key).doFinal(plain.getBytes(StandardCharsets.UTF_8));
            String encoded = Base64.getEncoder().encodeToString(encrypted);
            return withPrefix ? ENCRYPT_PREFIX + encoded : encoded;
        } catch (GeneralSecurityException ex) {
            throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "加密失败");
        }
    }

    public String decrypt(String text) {
        String value = requireText(text).trim();
        String key = requireKey();
        if (value.startsWith(ENCRYPT_PREFIX)) {
            value = value.substring(ENCRYPT_PREFIX.length());
        }
        try {
            byte[] decoded = Base64.getDecoder().decode(value);
            byte[] plain = cipher(Cipher.DECRYPT_MODE, key).doFinal(decoded);
            return new String(plain, StandardCharsets.UTF_8);
        } catch (IllegalArgumentException | GeneralSecurityException ex) {
            throw new ApiException(HttpStatus.BAD_REQUEST, BAD_CIPHER);
        }
    }

    private static String requireText(String text) {
        if (text == null || text.trim().isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, EMPTY_TEXT);
        }
        return text;
    }

    private String requireKey() {
        String key = key();
        if (key.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, MISSING_KEY);
        }
        return key;
    }

    private static Cipher cipher(int mode, String key) throws GeneralSecurityException {
        byte[] digest = MessageDigest.getInstance("MD5").digest(key.getBytes(StandardCharsets.UTF_8));
        byte[] raw = Arrays.copyOf(digest, KEY_BYTES);
        Cipher cipher = Cipher.getInstance(TRANSFORMATION);
        cipher.init(mode, new SecretKeySpec(raw, "DESede"));
        return cipher;
    }
}
