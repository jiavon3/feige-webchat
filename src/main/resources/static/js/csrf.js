function readCsrf() {
    var match = document.cookie.match(/(?:^|; )XSRF-TOKEN=([^;]*)/);
    return match ? decodeURIComponent(match[1]) : "";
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
