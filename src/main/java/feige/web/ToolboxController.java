package feige.web;

import feige.service.CryptoService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.Map;

@RestController
public class ToolboxController {

    private final CryptoService crypto;

    public ToolboxController(CryptoService crypto) {
        this.crypto = crypto;
    }

    @GetMapping("/api/tools/crypto")
    public Map<String, Object> status() {
        return Collections.<String, Object>singletonMap("configured", crypto.configured());
    }

    @PostMapping("/api/tools/crypto/encrypt")
    public Map<String, Object> encrypt(@RequestBody CryptoRequest request) {
        String text = request == null ? null : request.text;
        boolean withPrefix = request == null || request.withPrefix;
        Map<String, Object> body = new LinkedHashMap<String, Object>();
        body.put("result", crypto.encrypt(text, withPrefix));
        return body;
    }

    @PostMapping("/api/tools/crypto/decrypt")
    public Map<String, Object> decrypt(@RequestBody CryptoRequest request) {
        String text = request == null ? null : request.text;
        Map<String, Object> body = new LinkedHashMap<String, Object>();
        body.put("result", crypto.decrypt(text));
        return body;
    }

    public static class CryptoRequest {
        public String text;
        public boolean withPrefix = true;
    }
}
