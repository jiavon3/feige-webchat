var CSRF_TOKEN = "";

function readCsrf() {
    if (CSRF_TOKEN) return CSRF_TOKEN;
    var match = document.cookie.match(/(?:^|; )XSRF-TOKEN=([^;]*)/);
    return match ? decodeURIComponent(match[1]) : "";
}

// 部分旧内核浏览器在登录响应里连续处理多个 XSRF-TOKEN 的 Set-Cookie 时会丢掉 cookie，
// 导致后续 POST 全部 403。这里主动向服务端要一次 token，并在响应里让服务端重新下发 cookie。
function refreshCsrf() {
    return fetch(appPath("/api/csrf"), {credentials: "same-origin"}).then(function (response) {
        if (!response.ok) return null;
        return response.json();
    }).then(function (body) {
        if (body && body.token) {
            CSRF_TOKEN = body.token;
            fillCsrfInputs();
        }
        return CSRF_TOKEN;
    }).catch(function () {
        return CSRF_TOKEN;
    });
}

// 页面都在上下文路径的第一层（/feige/login、/feige/chat…），据此推出上下文路径
var APP_CONTEXT = location.pathname.replace(/[^/]*$/, "").replace(/\/$/, "");

// 把以 / 开头的应用内地址补上上下文路径：appPath("/api/me") → /feige/api/me
function appPath(path) {
    return path.charAt(0) === "/" ? APP_CONTEXT + path : path;
}

function fillCsrfInputs() {
    var token = readCsrf();
    var inputs = document.querySelectorAll("input[name=_csrf]");
    for (var i = 0; i < inputs.length; i++) {
        inputs[i].value = token;
    }
}

fillCsrfInputs();
refreshCsrf();
