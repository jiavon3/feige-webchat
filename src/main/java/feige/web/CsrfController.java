package feige.web;

import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import javax.servlet.http.HttpServletRequest;
import java.util.Collections;
import java.util.Map;

/**
 * 返回当前 CSRF token，供前端在浏览器处理器（如旧内核）未保留 XSRF-TOKEN cookie 时重新获取。
 * 请求经过 CsrfFilter 时，如果 cookie 缺失会自动生成并下发新的 token。
 */
@RestController
public class CsrfController {

    @GetMapping("/api/csrf")
    public Map<String, String> token(HttpServletRequest request) {
        CsrfToken token = (CsrfToken) request.getAttribute(CsrfToken.class.getName());
        return Collections.singletonMap("token", token == null ? "" : token.getToken());
    }
}
