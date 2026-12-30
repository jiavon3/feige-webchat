package feige.web;

import feige.domain.FeigeUser;
import feige.domain.Role;
import feige.domain.UserAccount;
import feige.repo.UserAccountRepository;
import feige.service.ApiException;
import feige.service.CryptoService;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import java.util.LinkedHashMap;
import java.util.Map;

@RestController
public class ToolboxController {

    public static final String NO_PERMISSION = "没有文本加解密权限，请联系管理员开通";

    private final CryptoService crypto;
    private final UserAccountRepository users;

    public ToolboxController(CryptoService crypto, UserAccountRepository users) {
        this.crypto = crypto;
        this.users = users;
    }

    @GetMapping("/api/tools/crypto")
    public Map<String, Object> status(@AuthenticationPrincipal FeigeUser user) {
        Map<String, Object> body = new LinkedHashMap<String, Object>();
        body.put("allowed", allowed(user));
        body.put("configured", crypto.configured());
        return body;
    }

    @PostMapping("/api/tools/crypto/encrypt")
    public Map<String, Object> encrypt(@AuthenticationPrincipal FeigeUser user, @RequestBody CryptoRequest request) {
        requireAccess(user);
        String text = request == null ? null : request.text;
        boolean withPrefix = request == null || request.withPrefix;
        Map<String, Object> body = new LinkedHashMap<String, Object>();
        body.put("result", crypto.encrypt(text, withPrefix));
        return body;
    }

    @PostMapping("/api/tools/crypto/decrypt")
    public Map<String, Object> decrypt(@AuthenticationPrincipal FeigeUser user, @RequestBody CryptoRequest request) {
        requireAccess(user);
        String text = request == null ? null : request.text;
        Map<String, Object> body = new LinkedHashMap<String, Object>();
        body.put("result", crypto.decrypt(text));
        return body;
    }

    /** 管理员默认可用，普通用户需要管理员在「管理设置」中单独授权。 */
    private boolean allowed(FeigeUser user) {
        if (user == null) {
            return false;
        }
        UserAccount account = users.findById(user.getId()).orElse(null);
        if (account == null) {
            return false;
        }
        return account.getRole() == Role.ADMIN || account.isToolboxEnabled();
    }

    private void requireAccess(FeigeUser user) {
        if (!allowed(user)) {
            throw new ApiException(HttpStatus.FORBIDDEN, NO_PERMISSION);
        }
    }

    public static class CryptoRequest {
        public String text;
        public boolean withPrefix = true;
    }
}
