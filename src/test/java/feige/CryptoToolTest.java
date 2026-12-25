package feige;

import feige.domain.FeigeUser;
import feige.domain.UserAccount;
import feige.service.ApiException;
import feige.service.CryptoService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.web.servlet.MockMvc;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.fail;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class CryptoToolTest extends AbstractFeigeTest {

    /** edt 项目使用的默认密钥，用来验证与 summer DESedeDecryptor 兼容。 */
    private static final String EDT_KEY = "Hso2ThxNiSofHso2ThxNiSof";

    @Autowired
    private MockMvc mockMvc;
    @Autowired
    private CryptoService crypto;

    @Test
    void decryptsLegacyEdtCiphertext() {
        crypto.saveKey(EDT_KEY);
        assertEquals("fdsfdsd", crypto.decrypt("ENCRYPT#J9wCCqlPY80="));
    }

    @Test
    void encryptAndDecryptRoundTrip() {
        crypto.saveKey(EDT_KEY);
        String withPrefix = crypto.encrypt("你好，飞鸽", true);
        assertTrue(withPrefix.startsWith(CryptoService.ENCRYPT_PREFIX));
        assertEquals("你好，飞鸽", crypto.decrypt(withPrefix));

        String withoutPrefix = crypto.encrypt("hello", false);
        assertFalse(withoutPrefix.startsWith(CryptoService.ENCRYPT_PREFIX));
        assertEquals("hello", crypto.decrypt(withoutPrefix));
    }

    @Test
    void keyIsEmptyByDefault() {
        assertFalse(crypto.configured());
        try {
            crypto.encrypt("x", true);
            fail("expected ApiException");
        } catch (ApiException ex) {
            assertEquals(CryptoService.MISSING_KEY, ex.getMessage());
        }
    }

    @Test
    void adminConfiguresKeyAndGrantsToolboxPermission() throws Exception {
        UserAccount user = accountService.register("赵六", "secret1");
        UserAccount admin = userRepository.findByUsernameKey("admin").orElseThrow(AssertionError::new);

        mockMvc.perform(get("/api/tools/crypto").with(user(new FeigeUser(user))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.allowed").value(false))
                .andExpect(jsonPath("$.configured").value(false));

        mockMvc.perform(post("/api/admin/crypto")
                        .contentType("application/json")
                        .content("{\"key\":\"" + EDT_KEY + "\"}")
                        .with(user(new FeigeUser(user)))
                        .with(csrf()))
                .andExpect(status().isForbidden());

        mockMvc.perform(post("/api/admin/crypto")
                        .contentType("application/json")
                        .content("{\"key\":\"" + EDT_KEY + "\"}")
                        .with(user(new FeigeUser(admin)))
                        .with(csrf()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.key").value(EDT_KEY));

        // 密钥配好了，但普通用户默认没有工具箱权限
        mockMvc.perform(get("/api/tools/crypto").with(user(new FeigeUser(user))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.allowed").value(false))
                .andExpect(jsonPath("$.configured").value(true));

        mockMvc.perform(post("/api/tools/crypto/encrypt")
                        .contentType("application/json")
                        .content("{\"text\":\"fdsfdsd\",\"withPrefix\":true}")
                        .with(user(new FeigeUser(user)))
                        .with(csrf()))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.message").value(feige.web.ToolboxController.NO_PERMISSION));

        // 普通用户不能给自己授权
        mockMvc.perform(post("/api/admin/users/" + user.getId() + "/toolbox")
                        .contentType("application/json")
                        .content("{\"enabled\":true}")
                        .with(user(new FeigeUser(user)))
                        .with(csrf()))
                .andExpect(status().isForbidden());

        // 管理员授权后可以使用
        mockMvc.perform(post("/api/admin/users/" + user.getId() + "/toolbox")
                        .contentType("application/json")
                        .content("{\"enabled\":true}")
                        .with(user(new FeigeUser(admin)))
                        .with(csrf()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.toolboxEnabled").value(true));

        mockMvc.perform(get("/api/tools/crypto").with(user(new FeigeUser(user))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.allowed").value(true));

        mockMvc.perform(post("/api/tools/crypto/encrypt")
                        .contentType("application/json")
                        .content("{\"text\":\"fdsfdsd\",\"withPrefix\":true}")
                        .with(user(new FeigeUser(user)))
                        .with(csrf()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.result").value("ENCRYPT#J9wCCqlPY80="));

        mockMvc.perform(post("/api/tools/crypto/decrypt")
                        .contentType("application/json")
                        .content("{\"text\":\"ENCRYPT#J9wCCqlPY80=\"}")
                        .with(user(new FeigeUser(user)))
                        .with(csrf()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.result").value("fdsfdsd"));

        // 取消授权后立即失效
        mockMvc.perform(post("/api/admin/users/" + user.getId() + "/toolbox")
                        .contentType("application/json")
                        .content("{\"enabled\":false}")
                        .with(user(new FeigeUser(admin)))
                        .with(csrf()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.toolboxEnabled").value(false));

        mockMvc.perform(post("/api/tools/crypto/decrypt")
                        .contentType("application/json")
                        .content("{\"text\":\"ENCRYPT#J9wCCqlPY80=\"}")
                        .with(user(new FeigeUser(user)))
                        .with(csrf()))
                .andExpect(status().isForbidden());
    }
}
