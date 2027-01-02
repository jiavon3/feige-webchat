(function () {
    var me = null;
    var users = [];
    var hallUnread = 0;
    var activeId = null;
    var activeTitle = "大厅";
    var ws = null;
    var retry = 1000;
    var reconnectTimer = null;
    var titleTimer = null;
    var pageFocused = true;
    var quoteTarget = null;
    var hasMore = false;
    var oldestId = null;
    var historySeq = 0;
    var searchSeq = 0;
    var searchTimer = null;
    var searchResults = [];
    var searchBeforeId = null;
    var searchHasMore = false;
    var searchActiveIndex = -1;
    var searchQuery = "";
    var RECALL_MS = 2 * 60 * 1000;

    var hallButton = document.getElementById("hall");
    var hallBadge = document.getElementById("hallBadge");
    var userBox = document.getElementById("users");
    var peopleSearch = document.getElementById("peopleSearch");
    var title = document.getElementById("title");
    var threadSubtitle = document.getElementById("threadSubtitle");
    var threadMeta = document.getElementById("threadMeta");
    var threadAvatars = document.getElementById("threadAvatars");
    var threadPresence = document.getElementById("threadPresence");
    var threadPresenceText = document.getElementById("threadPresenceText");
    var faviconLink = document.querySelector('link[rel="icon"]');
    var originalFavicon = faviconLink ? faviconLink.href : null;
    var alertFaviconUrl = null;
    var log = document.getElementById("log");
    var status = document.getElementById("status");
    var toastStack = document.getElementById("toastStack");
    var form = document.getElementById("composer");
    var text = document.getElementById("text");
    var fileInput = document.getElementById("file");
    var folderInput = document.getElementById("folder");
    var imageInput = document.getElementById("image");
    var fileName = document.getElementById("fileName");
    var attachPreview = document.getElementById("attachPreview");
    var attachThumbs = document.getElementById("attachThumbs");
    var emojiToggle = document.getElementById("emojiToggle");
    var emojiPanel = document.getElementById("emojiPanel");
    var fontToggle = document.getElementById("fontToggle");
    var fontPanel = document.getElementById("fontPanel");
    var fontSizeChips = document.getElementById("fontSizeChips");
    var fontStyleChips = document.getElementById("fontStyleChips");
    var clearConversationBtn = document.getElementById("clearConversation");
    var chatSearchWrap = document.getElementById("chatSearchWrap");
    var chatSearchToggle = document.getElementById("chatSearchToggle");
    var chatSearchPanel = document.getElementById("chatSearchPanel");
    var chatSearchInput = document.getElementById("chatSearchInput");
    var chatSearchClose = document.getElementById("chatSearchClose");
    var chatSearchMeta = document.getElementById("chatSearchMeta");
    var chatSearchResults = document.getElementById("chatSearchResults");
    var chatSearchMore = document.getElementById("chatSearchMore");
    var quoteBar = document.getElementById("quoteBar");
    var quoteWho = document.getElementById("quoteWho");
    var quoteText = document.getElementById("quoteText");
    var meAvatar = document.getElementById("meAvatar");
    var meName = document.getElementById("meName");
    var avatarPicker = document.getElementById("avatarPicker");
    var avatarGrid = document.getElementById("avatarGrid");
    var avatarUpload = document.getElementById("avatarUpload");
    var nameMenu = document.getElementById("nameMenu");
    var settingsBtn = document.getElementById("settingsBtn");
    var adminMenuBtn = document.getElementById("adminMenuBtn");
    var adminModal = document.getElementById("adminModal");
    var adminClose = document.getElementById("adminClose");
    var adminClear = document.getElementById("adminClear");
    var adminRows = document.getElementById("adminRows");
    var adminEmpty = document.getElementById("adminEmpty");
    var settingsModal = document.getElementById("settingsModal");
    var settingsUsername = document.getElementById("settingsUsername");
    var settingsNickname = document.getElementById("settingsNickname");
    var settingsSave = document.getElementById("settingsSave");
    var settingsCancel = document.getElementById("settingsCancel");
    var settingsClose = document.getElementById("settingsClose");
    var settingsError = document.getElementById("settingsError");
    var passwordModal = document.getElementById("passwordModal");
    var passwordCurrent = document.getElementById("passwordCurrent");
    var passwordNew = document.getElementById("passwordNew");
    var passwordConfirm = document.getElementById("passwordConfirm");
    var passwordSave = document.getElementById("passwordSave");
    var passwordCancel = document.getElementById("passwordCancel");
    var passwordClose = document.getElementById("passwordClose");
    var passwordError = document.getElementById("passwordError");
    var toolboxBtn = document.getElementById("toolboxBtn");
    var toolboxWrap = document.getElementById("toolboxWrap");
    var toolboxMenu = document.getElementById("toolboxMenu");
    var toolboxCryptoItem = document.getElementById("toolboxCryptoItem");
    var toolboxModal = document.getElementById("toolboxModal");
    var toolboxClose = document.getElementById("toolboxClose");
    var formatModal = document.getElementById("formatModal");
    var formatClose = document.getElementById("formatClose");
    var formatType = document.getElementById("formatType");
    var formatInput = document.getElementById("formatInput");
    var formatCount = document.getElementById("formatCount");
    var formatRun = document.getElementById("formatRun");
    var formatError = document.getElementById("formatError");
    var formatCopy = document.getElementById("formatCopy");
    var formatClear = document.getElementById("formatClear");
    var encodeModal = document.getElementById("encodeModal");
    var encodeClose = document.getElementById("encodeClose");
    var encodeType = document.getElementById("encodeType");
    var encodeInput = document.getElementById("encodeInput");
    var encodeCount = document.getElementById("encodeCount");
    var encodeBtn = document.getElementById("encodeBtn");
    var encodeDecodeBtn = document.getElementById("encodeDecodeBtn");
    var encodeError = document.getElementById("encodeError");
    var encodeOutput = document.getElementById("encodeOutput");
    var encodeCopy = document.getElementById("encodeCopy");
    var encodeClear = document.getElementById("encodeClear");
    var cleanModal = document.getElementById("cleanModal");
    var cleanClose = document.getElementById("cleanClose");
    var cleanInput = document.getElementById("cleanInput");
    var cleanCount = document.getElementById("cleanCount");
    var cleanTrim = document.getElementById("cleanTrim");
    var cleanEmpty = document.getElementById("cleanEmpty");
    var cleanUnique = document.getElementById("cleanUnique");
    var cleanSort = document.getElementById("cleanSort");
    var cleanNumber = document.getElementById("cleanNumber");
    var cleanRun = document.getElementById("cleanRun");
    var cleanError = document.getElementById("cleanError");
    var cleanCopy = document.getElementById("cleanCopy");
    var cleanStats = document.getElementById("cleanStats");
    var cleanClear = document.getElementById("cleanClear");
    var tsModal = document.getElementById("tsModal");
    var tsClose = document.getElementById("tsClose");
    var tsInput = document.getElementById("tsInput");
    var tsToDateBtn = document.getElementById("tsToDateBtn");
    var tsDateError = document.getElementById("tsDateError");
    var tsDateOutput = document.getElementById("tsDateOutput");
    var tsDateInput = document.getElementById("tsDateInput");
    var tsToStampBtn = document.getElementById("tsToStampBtn");
    var tsStampError = document.getElementById("tsStampError");
    var tsToStampOutput = document.getElementById("tsToStampOutput");
    var tsClear = document.getElementById("tsClear");
    var pwdModal = document.getElementById("pwdModal");
    var pwdClose = document.getElementById("pwdClose");
    var pwdLength = document.getElementById("pwdLength");
    var pwdUpper = document.getElementById("pwdUpper");
    var pwdLower = document.getElementById("pwdLower");
    var pwdDigit = document.getElementById("pwdDigit");
    var pwdSymbol = document.getElementById("pwdSymbol");
    var pwdGenerate = document.getElementById("pwdGenerate");
    var pwdError = document.getElementById("pwdError");
    var pwdOutput = document.getElementById("pwdOutput");
    var pwdCopy = document.getElementById("pwdCopy");
    var pwdUuidGenerate = document.getElementById("pwdUuidGenerate");
    var pwdUuid = document.getElementById("pwdUuid");
    var pwdUuidCopy = document.getElementById("pwdUuidCopy");
    var cryptoInput = document.getElementById("cryptoInput");
    var cryptoOutput = document.getElementById("cryptoOutput");
    var cryptoPrefix = document.getElementById("cryptoPrefix");
    var cryptoEncrypt = document.getElementById("cryptoEncrypt");
    var cryptoDecrypt = document.getElementById("cryptoDecrypt");
    var cryptoCopy = document.getElementById("cryptoCopy");
    var cryptoClear = document.getElementById("cryptoClear");
    var cryptoError = document.getElementById("cryptoError");
    var cryptoTip = document.getElementById("cryptoTip");
    var cryptoCount = document.getElementById("cryptoCount");
    var adminCryptoKey = document.getElementById("adminCryptoKey");
    var adminCryptoSave = document.getElementById("adminCryptoSave");
    var pendingImages = [];
    var pendingFiles = [];
    var pendingFolders = [];
    var MAX_IMAGES = 9;
    var MAX_FILES = 20;
    var MAX_FOLDERS = 10;
    var MAX_FOLDER_FILES = 500;
    var MAX_FILE_BYTES = 1024 * 1024 * 1024;
    var MAX_FILE_LABEL = "1GB";
    var FONT_KEY = "feige.composerFont";
    var FONT_SIZES = [
        {id: "sm", label: "小", size: "15px"},
        {id: "md", label: "中", size: "17px"},
        {id: "lg", label: "大", size: "19px"},
        {id: "xl", label: "特大", size: "22px"}
    ];
    var FONT_STYLES = [
        {id: "sans", label: "默认", family: "var(--font-sans)"},
        {id: "serif", label: "衬线", family: "var(--font-serif)"},
        {id: "rounded", label: "圆润", family: "var(--font-rounded)"},
        {id: "mono", label: "等宽", family: "var(--font-mono)"}
    ];
    var EMOJIS = [
        "😀", "😁", "😂", "🤣", "😊", "😍", "😘", "😜",
        "🤔", "🙄", "😒", "😢", "😭", "😡", "👍", "👎",
        "👏", "🙏", "🔥", "✨", "🎉", "❤️", "💔", "💯",
        "😎", "🤩", "😴", "🤗", "🤫", "🤝", "💪", "🌟",
        "🍀", "🌸", "🐶", "🐱", "☕", "🍺", "🍕", "🚀"
    ];

    var TOAST_MS = 3200;

    function flash(message) {
        if (!message) return;
        var visible = toastStack.querySelectorAll(".toast");
        for (var i = 0; i < visible.length; i++) {
            if (visible[i].textContent === message) return;
        }
        var toast = document.createElement("div");
        toast.className = "toast";
        toast.textContent = message;
        toast.addEventListener("click", function () { dismissToast(toast); });
        toastStack.appendChild(toast);
        while (toastStack.children.length > 3) {
            toastStack.removeChild(toastStack.firstChild);
        }
        window.setTimeout(function () { toast.classList.add("show"); }, 10);
        toast.dismissTimer = window.setTimeout(function () { dismissToast(toast); }, TOAST_MS);
    }

    function dismissToast(toast) {
        if (!toast.parentNode || toast.classList.contains("hide")) return;
        window.clearTimeout(toast.dismissTimer);
        toast.classList.remove("show");
        toast.classList.add("hide");
        window.setTimeout(function () {
            if (toast.parentNode) toast.parentNode.removeChild(toast);
        }, 200);
    }

    function escapeHtml(value) {
        return String(value).replace(/[&<>"']/g, function (char) {
            return {"&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;"}[char];
        });
    }

    function sizeLabel(bytes) {
        if (bytes < 1024) return bytes + " B";
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
        return (bytes / 1024 / 1024).toFixed(1) + " MB";
    }

    function badgeLabel(count) {
        if (!count || count <= 0) return "";
        return count > 99 ? "99+" : String(count);
    }

    function api(url, options) {
        return sendApi(url, options, false);
    }

    function sendApi(url, options, retried) {
        options = options || {};
        var method = (options.method || "GET").toUpperCase();
        var headers = {};
        if (options.headers) {
            for (var key in options.headers) {
                if (Object.prototype.hasOwnProperty.call(options.headers, key)) {
                    headers[key] = options.headers[key];
                }
            }
        }
        headers["X-XSRF-TOKEN"] = readCsrf();
        var request = {method: method, credentials: "same-origin", headers: headers};
        if (options.body !== undefined) request.body = options.body;
        return fetch(appPath(url), request).then(function (response) {
            if (response.status === 401) {
                location.href = appPath("/login");
                return Promise.reject(new Error("未登录"));
            }
            // 旧内核可能丢掉 XSRF cookie：403 时重新取 token 再重试一次
            if (response.status === 403 && !retried && method !== "GET" && method !== "HEAD") {
                return refreshCsrf().then(function () {
                    return sendApi(url, options, true);
                });
            }
            return response;
        });
    }

    function buildAlertFavicon(callback) {
        if (alertFaviconUrl) {
            if (callback) callback(alertFaviconUrl);
            return;
        }
        var img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = function () {
            var size = Math.max(img.naturalWidth || 32, 32);
            var canvas = document.createElement("canvas");
            canvas.width = size;
            canvas.height = size;
            var ctx = canvas.getContext("2d");
            ctx.drawImage(img, 0, 0, size, size);

            var radius = size * 0.26;
            var cx = size - radius * 0.8;
            var cy = size - radius * 0.8;
            ctx.beginPath();
            ctx.arc(cx, cy, radius, 0, Math.PI * 2);
            ctx.fillStyle = "#ff6b6b";
            ctx.fill();
            ctx.lineWidth = Math.max(1, size * 0.06);
            ctx.strokeStyle = "#ffffff";
            ctx.stroke();

            alertFaviconUrl = canvas.toDataURL("image/png");
            if (callback) callback(alertFaviconUrl);
        };
        img.onerror = function () {
            if (callback) callback(null);
        };
        img.src = originalFavicon || "/favicon.png?v=2";
    }

    function totalUnread() {
        var total = hallUnread || 0;
        for (var i = 0; i < users.length; i++) {
            total += users[i].unreadCount || 0;
        }
        return total;
    }

    // 兼容 UOS 等旧内核：document.hidden 不可靠时，用焦点状态兜底判断页签是否在后台
    function pageHidden() {
        if (document.hidden === true) return true;
        if (document.visibilityState === "hidden") return true;
        if (typeof document.hasFocus === "function" && !document.hasFocus()) return true;
        return !pageFocused;
    }

    function applyTabTitle(alert) {
        document.title = alert ? "【新消息】飞鸽" : "飞鸽";
        if (faviconLink) {
            faviconLink.href = alert && alertFaviconUrl ? alertFaviconUrl : originalFavicon;
        }
    }

    function stopTitleFlash() {
        if (titleTimer) {
            clearInterval(titleTimer);
            titleTimer = null;
        }
        applyTabTitle(totalUnread() > 0);
    }

    function maybeFlashTitle() {
        if (!pageHidden()) {
            if (!titleTimer) applyTabTitle(totalUnread() > 0);
            return;
        }
        if (titleTimer) return;
        var on = true;
        applyTabTitle(true);
        titleTimer = setInterval(function () {
            on = !on;
            applyTabTitle(on);
        }, 1000);
        buildAlertFavicon(function () {
            if (titleTimer) applyTabTitle(on);
        });
    }

    function refreshTitleIndicator() {
        if (titleTimer) return;
        if (totalUnread() > 0 && pageHidden()) {
            maybeFlashTitle();
        } else if (!titleTimer) {
            applyTabTitle(totalUnread() > 0);
        }
    }

    document.addEventListener("visibilitychange", function () {
        if (pageHidden()) refreshTitleIndicator();
        else stopTitleFlash();
    });
    window.addEventListener("blur", function () {
        pageFocused = false;
        refreshTitleIndicator();
    });
    window.addEventListener("focus", function () {
        pageFocused = true;
        stopTitleFlash();
    });

    function setQuote(message) {
        quoteTarget = message;
        quoteWho.textContent = message.senderName;
        if (message.kind === "IMAGE") quoteText.textContent = "[图片]";
        else if (message.kind === "FILE") quoteText.textContent = "[文件] " + message.body;
        else if (message.kind === "FOLDER") quoteText.textContent = "[文件夹] " + message.body;
        else quoteText.textContent = message.body;
        quoteBar.hidden = false;
    }

    function clearQuote() {
        quoteTarget = null;
        quoteBar.hidden = true;
    }

    document.getElementById("quoteCancel").addEventListener("click", clearQuote);

    clearConversationBtn.addEventListener("click", function () {
        if (!activeId) return;
        if (!confirm("确定清空「" + activeTitle + "」的全部消息吗？消息和文件都会删除，且无法恢复。")) return;
        api("/api/conversations/" + activeId + "/messages", {method: "DELETE"}).then(function (response) {
            if (!response.ok) {
                return response.json().then(function (body) { flash(body.message || "清空失败"); });
            }
            clearLoadedConversation();
            flash("本会话消息已清空");
        }).catch(function (err) {
            flash(err.message || "清空失败");
        });
    });

    function renderBadge(el, count) {
        var label = badgeLabel(count);
        if (!label) {
            el.hidden = true;
            el.textContent = "";
            return;
        }
        el.hidden = false;
        el.textContent = label;
    }

    function renderHallBadge() {
        renderBadge(hallBadge, hallUnread);
        refreshTitleIndicator();
    }

    function displayName(user) {
        return user.nickname || user.username;
    }

    var AVATAR_COLORS = ["#2f7a6d", "#4a7ea8", "#a96f45", "#7d6aa8", "#588a5c", "#a85b74", "#63788c", "#96763f"];

    function avatarInner(user) {
        if (user.avatar) {
            return "<img src='" + escapeHtml(appPath(user.avatar)) + "' alt=''>";
        }
        var name = user.nickname || user.username || "";
        var initial = name.trim().charAt(0).toUpperCase() || "?";
        var seed = user.id != null ? String(user.id) : name;
        var hash = 0;
        for (var i = 0; i < seed.length; i++) {
            hash = (hash * 31 + seed.charCodeAt(i)) | 0;
        }
        var color = AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
        return "<span class='avatar-initial' style='background:" + color + "'>"
            + escapeHtml(initial) + "</span>";
    }

    function matchesPeople(user, query) {
        if (!query) return true;
        var name = (displayName(user) || "").toLowerCase();
        var username = (user.username || "").toLowerCase();
        return name.indexOf(query) >= 0 || username.indexOf(query) >= 0;
    }

    function renderThreadMeta() {
        if (!me || activeId == null) return;
        var isHall = activeId === me.hallConversationId;
        threadSubtitle.textContent = isHall ? "群聊 · 所有登录成员可见" : "私聊 · 消息仅双方可见";
        if (isHall) {
            var online = [];
            for (var i = 0; i < users.length; i++) {
                if (users[i].online) online.push(users[i]);
            }
            var count = online.length + 1;
            var shown = [me].concat(online).slice(0, 5);
            var html = "";
            for (var j = 0; j < shown.length; j++) {
                html += "<span class='thread-avatar' title='" + escapeHtml(displayName(shown[j])) + "'>"
                    + avatarInner(shown[j]) + "</span>";
            }
            if (count > shown.length) {
                html += "<span class='thread-avatar-more'>+" + (count - shown.length) + "</span>";
            }
            threadAvatars.innerHTML = html;
            threadAvatars.hidden = false;
            threadPresence.className = "thread-presence";
            threadPresenceText.innerHTML = "<b>" + count + "</b> 人在线";
            return;
        }
        var peer = null;
        for (var k = 0; k < users.length; k++) {
            if (users[k].conversationId === activeId) {
                peer = users[k];
                break;
            }
        }
        if (!peer) {
            for (var m = 0; m < users.length; m++) {
                if (displayName(users[m]) === activeTitle) {
                    peer = users[m];
                    break;
                }
            }
        }
        threadAvatars.innerHTML = "";
        threadAvatars.hidden = true;
        var onlinePeer = !!(peer && peer.online);
        threadPresence.className = "thread-presence" + (onlinePeer ? "" : " offline");
        threadPresenceText.textContent = onlinePeer ? "在线" : "离线";
    }

    function renderUsers() {
        users.sort(function (a, b) {
            if (a.online !== b.online) return a.online ? -1 : 1;
            return displayName(a).localeCompare(displayName(b), "zh");
        });
        renderThreadMeta();
        var query = (peopleSearch.value || "").trim().toLowerCase();
        userBox.innerHTML = "";
        if (!users.length) {
            userBox.innerHTML = "<p class='me'>还没有其他用户</p>";
            refreshTitleIndicator();
            return;
        }
        var visible = users.filter(function (user) { return matchesPeople(user, query); });
        if (!visible.length) {
            userBox.innerHTML = "<p class='me'>没有找到匹配的联系人</p>";
            refreshTitleIndicator();
            return;
        }
        visible.forEach(function (user) {
            var button = document.createElement("button");
            button.type = "button";
            button.className = "person" + (user.online ? "" : " offline") + (activeId === user.conversationId ? " active" : "");
            var unread = user.unreadCount || 0;
            button.innerHTML = "<span class='person-avatar'>" + avatarInner(user) + "</span>"
                + "<span class='person-main'>"
                + "<span class='person-name'>" + escapeHtml(displayName(user)) + "</span>"
                + (unread ? "<span class='badge'>" + escapeHtml(badgeLabel(unread)) + "</span>" : "")
                + "</span>";
            button.addEventListener("click", function () { openDirect(user); });
            userBox.appendChild(button);
        });
        refreshTitleIndicator();
    }

    function quoteBlock(message) {
        if (!message.quoteMessageId && !message.quoteBody) return "";
        var who = message.quoteSenderName ? escapeHtml(message.quoteSenderName) + "：" : "";
        return "<div class='quote-ref'>" + who + escapeHtml(message.quoteBody || "") + "</div>";
    }

    function canRecall(message) {
        if (!me || message.senderId !== me.id || message.recalled) return false;
        return Date.now() - new Date(message.createdAt).getTime() <= RECALL_MS;
    }

    function messageBodyHtml(message) {
        if (message.recalled) {
            return "<div class='recalled'>" + escapeHtml(message.senderName) + "撤回了一条消息</div>";
        }
        if (message.kind === "IMAGE") {
            var fileUrl = appPath("/api/files/" + message.id);
            return "<a class='image-link' href='" + fileUrl + "' target='_blank' rel='noopener'>"
                + "<img class='chat-image' src='" + fileUrl + "' alt='" + escapeHtml(message.body || "图片") + "'>"
                + "</a>";
        }
        if (message.kind === "FILE") {
            return "<a href='" + appPath("/api/files/" + message.id) + "'>" + escapeHtml(message.body) + "</a> · "
                + sizeLabel(message.sizeBytes || 0);
        }
        if (message.kind === "FOLDER") {
            return "<a class='folder-link' href='" + appPath("/api/files/" + message.id) + "'>"
                + "<svg viewBox='0 0 24 24' aria-hidden='true'><path d='M3.5 7.5A2 2 0 0 1 5.5 5.5h3.2l1.8 2h8A2 2 0 0 1 20.5 9.5v7a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z' fill='none' stroke='currentColor' stroke-width='1.7' stroke-linejoin='round'/></svg>"
                + escapeHtml(message.body) + "</a> · " + sizeLabel(message.sizeBytes || 0);
        }
        return "<div class='bubble-text'>" + escapeHtml(message.body) + "</div>";
    }

    function bindActions(row, message) {
        var actions = row.querySelector(".actions");
        if (!actions) return;
        var quoteBtn = actions.querySelector("[data-quote]");
        if (quoteBtn) {
            quoteBtn.addEventListener("click", function () { setQuote(message); });
        }
        var recallBtn = actions.querySelector("[data-recall]");
        if (recallBtn) {
            recallBtn.addEventListener("click", function () {
                api("/api/messages/" + message.id + "/recall", {method: "POST"}).then(function (response) {
                    if (!response.ok) {
                        return response.json().then(function (body) { flash(body.message || "撤回失败"); });
                    }
                });
            });
        }
    }

    function renderMessage(message, prepend) {
        if (message.conversationId !== activeId) return;
        var existing = document.getElementById("m" + message.id);
        if (existing) {
            applyMessageDom(existing, message);
            return;
        }
        var mine = me && message.senderId === me.id;
        var row = document.createElement("article");
        row.className = "bubble" + (mine ? " mine" : "") + (message.recalled ? " recalled-row" : "");
        row.id = "m" + message.id;
        applyMessageDom(row, message);
        if (prepend) {
            var historyBtn = document.getElementById("historyMore");
            if (historyBtn) log.insertBefore(row, historyBtn.nextSibling);
            else log.insertBefore(row, log.firstChild);
        } else {
            log.appendChild(row);
            log.scrollTop = log.scrollHeight;
        }
    }

    function applyMessageDom(row, message) {
        var mine = me && message.senderId === me.id;
        var showSender = !me || message.conversationId === me.hallConversationId;
        var when = new Date(message.createdAt).toLocaleString();
        var actions = "";
        if (!message.recalled) {
            actions = "<div class='actions'>"
                + "<button type='button' class='linkish' data-quote>引用</button>"
                + (canRecall(message) ? "<button type='button' class='linkish' data-recall>撤回</button>" : "")
                + "</div>";
        }
        row.className = "bubble" + (mine ? " mine" : "") + (message.recalled ? " recalled-row" : "");
        row.innerHTML = "<div class='bubble-body'>" + quoteBlock(message) + messageBodyHtml(message) + "</div>"
            + "<div class='bubble-foot'>"
            + (showSender ? "<span class='who'>" + escapeHtml(message.senderName) + "</span>" : "")
            + "<time class='when'>" + escapeHtml(when) + "</time>"
            + actions
            + "</div>";
        bindActions(row, message);
    }

    function applyRecall(messageId, senderName) {
        var row = document.getElementById("m" + messageId);
        if (!row) return;
        applyMessageDom(row, {
            id: messageId,
            conversationId: activeId,
            senderId: 0,
            senderName: senderName,
            kind: "TEXT",
            body: "",
            recalled: true,
            createdAt: new Date().toISOString()
        });
    }

    function ensureHistoryButton() {
        var existing = document.getElementById("historyMore");
        if (!hasMore) {
            if (existing) existing.remove();
            return;
        }
        if (!existing) {
            existing = document.createElement("button");
            existing.type = "button";
            existing.id = "historyMore";
            existing.className = "history-more";
            existing.textContent = "查看历史";
            existing.addEventListener("click", loadOlder);
            log.insertBefore(existing, log.firstChild);
        }
    }

    function ensureLatestButton(show) {
        var existing = document.getElementById("historyLatest");
        if (!show) {
            if (existing) existing.remove();
            return;
        }
        if (!existing) {
            existing = document.createElement("button");
            existing.type = "button";
            existing.id = "historyLatest";
            existing.className = "history-more";
            existing.textContent = "回到最新消息";
            existing.addEventListener("click", function () { loadHistory(); });
        }
        log.appendChild(existing);
    }

    function loadHistory() {
        var requestedId = activeId;
        var seq = ++historySeq;
        if (!requestedId) return;
        api("/api/conversations/" + requestedId + "/messages?limit=50").then(function (response) {
            return response.json();
        }).then(function (page) {
            if (requestedId !== activeId || seq !== historySeq) return;
            log.innerHTML = "";
            hasMore = !!page.hasMore;
            var messages = page.messages || [];
            oldestId = messages.length ? messages[0].id : null;
            messages.forEach(function (message) { renderMessage(message, false); });
            ensureHistoryButton();
            markRead();
        });
    }

    function loadOlder() {
        var requestedId = activeId;
        var seq = historySeq;
        if (!requestedId || !hasMore || !oldestId) return;
        var before = oldestId;
        var previousHeight = log.scrollHeight;
        api("/api/conversations/" + requestedId + "/messages?limit=50&beforeId=" + before).then(function (response) {
            return response.json();
        }).then(function (page) {
            if (requestedId !== activeId || seq !== historySeq) return;
            hasMore = !!page.hasMore;
            var messages = page.messages || [];
            if (messages.length) oldestId = messages[0].id;
            for (var i = messages.length - 1; i >= 0; i--) {
                renderMessage(messages[i], true);
            }
            ensureHistoryButton();
            log.scrollTop = log.scrollHeight - previousHeight;
        });
    }

    function clearLoadedConversation() {
        historySeq++;
        log.innerHTML = "";
        hasMore = false;
        oldestId = null;
        clearQuote();
        resetChatSearch();
    }

    function markRead() {
        if (!activeId) return;
        api("/api/conversations/" + activeId + "/read", {method: "POST"}).then(function () {
            if (activeTitle === "大厅") {
                hallUnread = 0;
                renderHallBadge();
            } else {
                users.forEach(function (user) {
                    if (user.conversationId === activeId) user.unreadCount = 0;
                });
                renderUsers();
            }
            stopTitleFlash();
        });
    }

    function bumpUnread(conversationId, senderId) {
        if (!me || senderId === me.id) return;
        if (conversationId === activeId && !pageHidden()) {
            markRead();
            return;
        }
        if (me.hallConversationId === conversationId) {
            hallUnread += 1;
            renderHallBadge();
        } else {
            users.forEach(function (user) {
                if (user.conversationId === conversationId) {
                    user.unreadCount = (user.unreadCount || 0) + 1;
                }
            });
            renderUsers();
        }
        maybeFlashTitle();
    }

    function searchSnippet(message, query) {
        var prefix = "";
        if (message.kind === "IMAGE") prefix = "[图片] ";
        else if (message.kind === "FILE") prefix = "[文件] ";
        else if (message.kind === "FOLDER") prefix = "[文件夹] ";
        var full = prefix + (message.body || "");
        var maxLen = 160;
        if (full.length > maxLen) {
            var lower = full.toLowerCase();
            var idx = lower.indexOf(query.toLowerCase());
            var start = idx > 50 ? Math.max(0, idx - 40) : 0;
            if (start + maxLen > full.length) start = Math.max(0, full.length - maxLen);
            return (start > 0 ? "…" : "")
                + highlightSearchText(full.slice(start, start + maxLen), query)
                + (start + maxLen < full.length ? "…" : "");
        }
        return highlightSearchText(full, query);
    }

    function highlightSearchText(text, query) {
        if (!query) return escapeHtml(text);
        var lower = text.toLowerCase();
        var queryLower = query.toLowerCase();
        var pos = 0;
        var html = "";
        var idx;
        while ((idx = lower.indexOf(queryLower, pos)) !== -1) {
            html += escapeHtml(text.slice(pos, idx))
                + "<mark>" + escapeHtml(text.slice(idx, idx + query.length)) + "</mark>";
            pos = idx + query.length;
        }
        return html + escapeHtml(text.slice(pos));
    }

    function renderChatSearchResults() {
        if (!searchResults.length) {
            chatSearchResults.innerHTML = "";
            return;
        }
        var html = "";
        for (var i = 0; i < searchResults.length; i++) {
            var message = searchResults[i];
            var when = new Date(message.createdAt).toLocaleString();
            html += "<button type='button' class='chat-search-item"
                + (i === searchActiveIndex ? " active" : "")
                + "' data-index='" + i + "'>"
                + "<span class='chat-search-item-head'><strong>"
                + escapeHtml(message.senderName || "未知")
                + "</strong><time>" + escapeHtml(when) + "</time></span>"
                + "<span class='chat-search-item-body'>" + searchSnippet(message, searchQuery) + "</span>"
                + "</button>";
        }
        chatSearchResults.innerHTML = html;
    }

    function updateChatSearchMeta(message) {
        if (message) {
            chatSearchMeta.textContent = message;
            return;
        }
        if (!searchResults.length) {
            chatSearchMeta.textContent = "没有找到相关消息";
            chatSearchMore.hidden = true;
            return;
        }
        var text = "找到 " + searchResults.length + " 条";
        if (searchHasMore) text += "（可加载更多）";
        chatSearchMeta.textContent = text;
        chatSearchMore.hidden = !searchHasMore;
        chatSearchMore.disabled = false;
    }

    function runChatSearch(append) {
        var query = (chatSearchInput.value || "").trim();
        if (!query) {
            searchSeq++;
            searchQuery = "";
            searchResults = [];
            searchBeforeId = null;
            searchHasMore = false;
            searchActiveIndex = -1;
            chatSearchResults.innerHTML = "";
            chatSearchMore.hidden = true;
            updateChatSearchMeta("输入关键字搜索当前会话消息");
            return;
        }
        if (!activeId) return;
        var requestedId = activeId;
        var seq = ++searchSeq;
        if (!append) {
            searchResults = [];
            searchBeforeId = null;
            searchHasMore = false;
            searchActiveIndex = -1;
        }
        searchQuery = query;
        chatSearchMore.hidden = true;
        updateChatSearchMeta("搜索中…");
        var url = "/api/conversations/" + requestedId + "/messages/search?q="
            + encodeURIComponent(query) + "&limit=30";
        if (append && searchBeforeId != null) url += "&beforeId=" + searchBeforeId;
        api(url).then(function (response) {
            if (!response.ok) {
                return response.json().then(function (body) {
                    return Promise.reject(new Error(body.message || "搜索失败"));
                });
            }
            return response.json();
        }).then(function (page) {
            if (seq !== searchSeq || requestedId !== activeId) return;
            var list = page.messages || [];
            if (append) searchResults = searchResults.concat(list);
            else searchResults = list;
            searchHasMore = !!page.hasMore;
            if (list.length) searchBeforeId = list[list.length - 1].id;
            if (searchActiveIndex >= searchResults.length) searchActiveIndex = -1;
            renderChatSearchResults();
            updateChatSearchMeta();
        }).catch(function (err) {
            if (seq !== searchSeq) return;
            chatSearchMore.hidden = true;
            updateChatSearchMeta(err.message || "搜索失败");
        });
    }

    function moveChatSearchSelection(delta) {
        if (!searchResults.length) return;
        var next = searchActiveIndex + delta;
        if (next < 0) next = 0;
        if (next >= searchResults.length) next = searchResults.length - 1;
        searchActiveIndex = next;
        var items = chatSearchResults.children;
        for (var i = 0; i < items.length; i++) {
            items[i].classList.toggle("active", i === next);
        }
        if (items[next] && items[next].scrollIntoView) items[next].scrollIntoView(false);
    }

    function scrollToMessageRow(row) {
        var logRect = log.getBoundingClientRect();
        var rowRect = row.getBoundingClientRect();
        log.scrollTop += (rowRect.top - logRect.top) - Math.max(16, (logRect.height - rowRect.height) / 2);
        row.classList.remove("search-hit");
        void row.offsetWidth;
        row.classList.add("search-hit");
        window.setTimeout(function () { row.classList.remove("search-hit"); }, 2400);
    }

    function jumpToMessage(message) {
        var existing = document.getElementById("m" + message.id);
        if (existing) {
            scrollToMessageRow(existing);
            return;
        }
        var requestedId = activeId;
        api("/api/conversations/" + requestedId + "/messages/around?messageId=" + message.id
                + "&before=25&after=25").then(function (response) {
            if (!response.ok) {
                return response.json().then(function (body) {
                    return Promise.reject(new Error(body.message || "消息已不存在"));
                });
            }
            return response.json();
        }).then(function (page) {
            if (requestedId !== activeId) return;
            historySeq++;
            log.innerHTML = "";
            var messages = page.messages || [];
            hasMore = !!page.hasOlder;
            oldestId = messages.length ? messages[0].id : null;
            messages.forEach(function (item) { renderMessage(item, false); });
            ensureHistoryButton();
            ensureLatestButton(!!page.hasNewer);
            var row = document.getElementById("m" + message.id);
            if (row) scrollToMessageRow(row);
            markRead();
        }).catch(function (err) {
            flash(err.message || "消息已不存在");
        });
    }

    function selectChatSearchResult(index) {
        var message = searchResults[index];
        if (!message) return;
        closeChatSearch();
        jumpToMessage(message);
    }

    function openChatSearch() {
        closePopovers();
        chatSearchPanel.hidden = false;
        chatSearchToggle.setAttribute("aria-expanded", "true");
        chatSearchInput.focus();
        if (chatSearchInput.value && chatSearchInput.select) chatSearchInput.select();
    }

    function closeChatSearch() {
        chatSearchPanel.hidden = true;
        chatSearchToggle.setAttribute("aria-expanded", "false");
    }

    function resetChatSearch() {
        if (searchTimer) {
            clearTimeout(searchTimer);
            searchTimer = null;
        }
        searchSeq++;
        searchQuery = "";
        searchResults = [];
        searchBeforeId = null;
        searchHasMore = false;
        searchActiveIndex = -1;
        chatSearchInput.value = "";
        chatSearchResults.innerHTML = "";
        chatSearchMore.hidden = true;
        updateChatSearchMeta("输入关键字搜索当前会话消息");
        closeChatSearch();
    }

    function showConversation(id, label) {
        resetChatSearch();
        activeId = id;
        activeTitle = label;
        title.textContent = label;
        hallButton.className = "nav" + (label === "大厅" ? " active" : "");
        clearQuote();
        renderUsers();
        loadHistory();
    }

    function openDirect(user) {
        api("/api/conversations/direct", {
            method: "POST",
            headers: {"Content-Type": "application/json", "X-XSRF-TOKEN": readCsrf()},
            body: JSON.stringify({userId: user.id})
        }).then(function (response) {
            if (!response.ok) {
                return response.json().then(function (body) { flash(body.message || "无法打开私聊"); });
            }
            return response.json().then(function (conversation) {
                user.conversationId = conversation.id;
                showConversation(conversation.id, displayName(user));
            });
        });
    }

    function setConnected(connected) {
        status.hidden = connected;
        status.textContent = "连接已断开，正在重连";
        text.disabled = !connected;
        fileInput.disabled = !connected;
        folderInput.disabled = !connected;
        imageInput.disabled = !connected;
        form.querySelector("button[type='submit']").disabled = !connected;
    }

    function connect() {
        if (ws && (ws.readyState === 0 || ws.readyState === 1)) return;
        var protocol = location.protocol === "https:" ? "wss" : "ws";
        ws = new WebSocket(protocol + "://" + location.host + appPath("/ws"));
        ws.onopen = function () {
            retry = 1000;
            setConnected(true);
            loadHistory();
        };
        ws.onclose = function () {
            setConnected(false);
            api("/api/me").then(function (response) {
                if (!response || response.status === 401) return;
                clearTimeout(reconnectTimer);
                reconnectTimer = setTimeout(connect, retry);
                retry = Math.min(retry * 2, 10000);
            }).catch(function () {});
        };
        ws.onmessage = function (event) {
            var data = JSON.parse(event.data);
            if (data.type === "message") {
                var message = data.message;
                if (message.conversationId !== me.hallConversationId) {
                    users.forEach(function (user) {
                        if (user.id === message.senderId && !user.conversationId) {
                            user.conversationId = message.conversationId;
                        }
                    });
                }
                if (message.conversationId === activeId) {
                    renderMessage(message, false);
                    if (!pageHidden()) markRead();
                    else if (!me || message.senderId !== me.id) maybeFlashTitle();
                } else {
                    bumpUnread(message.conversationId, message.senderId);
                }
            }
            if (data.type === "recall") {
                if (data.conversationId === activeId) applyRecall(data.messageId, data.senderName);
            }
            if (data.type === "read") {
                if (data.conversationId === me.hallConversationId) {
                    hallUnread = 0;
                    renderHallBadge();
                } else {
                    users.forEach(function (user) {
                        if (user.conversationId === data.conversationId) user.unreadCount = 0;
                    });
                    renderUsers();
                }
            }
            if (data.type === "conversation.cleared") {
                if (data.conversationId === me.hallConversationId) {
                    hallUnread = 0;
                    renderHallBadge();
                } else {
                    users.forEach(function (user) {
                        if (user.conversationId === data.conversationId) user.unreadCount = 0;
                    });
                    renderUsers();
                }
                if (data.conversationId === activeId) clearLoadedConversation();
                flash("本会话消息已清空");
            }
            if (data.type === "error") flash(data.message);
            if (data.type === "presence") {
                var found = false;
                users.forEach(function (user) {
                    if (user.id === data.userId) {
                        user.online = data.online;
                        found = true;
                    }
                });
                if (!found && data.userId !== me.id) {
                    users.push({id: data.userId, username: data.username, nickname: data.nickname,
                        avatar: data.avatar, online: data.online, unreadCount: 0});
                }
                renderUsers();
            }
            if (data.type === "profile") {
                if (data.userId === me.id) {
                    me.nickname = data.nickname;
                    me.avatar = data.avatar;
                    renderMe();
                }
                users.forEach(function (user) {
                    if (user.id === data.userId) {
                        user.nickname = data.nickname;
                        user.avatar = data.avatar;
                    }
                });
                renderUsers();
                if (activeId && activeId !== me.hallConversationId && activeTitle !== "大厅") {
                    for (var i = 0; i < users.length; i++) {
                        if (users[i].id === data.userId && users[i].conversationId === activeId) {
                            activeTitle = title.textContent = displayName(users[i]);
                            break;
                        }
                    }
                }
            }
            if (data.type === "user.deleted") {
                users = users.filter(function (user) { return user.id !== data.userId; });
                renderUsers();
            }
            if (data.type === "conversations.deleted" && data.conversationIds.indexOf(activeId) >= 0) {
                showConversation(me.hallConversationId, "大厅");
            }
            if (data.type === "cleared") {
                flash("已清空全部聊天记录和文件");
                showConversation(me.hallConversationId, "大厅");
            }
            if (data.type === "theme") applyTheme(data.theme);
            if (data.type === "toolbox") {
                if (me && data.userId === me.id) {
                    cryptoAllowed = !!data.allowed;
                    updateToolboxMenu();
                    if (!cryptoAllowed && !toolboxModal.hidden) closeToolbox();
                }
            }
        };
    }

    function isImageFile(file) {
        return !!file && (
            /^image\/(jpeg|png|gif|webp)$/i.test(file.type || "") ||
            /\.(jpe?g|png|gif|webp)$/i.test(file.name || "")
        );
    }

    function normalizeImage(file, index) {
        var ext = ((file.type || "image/png").split("/")[1] || "png").replace("jpeg", "jpg");
        var name = file.name && file.name !== "image.png" ? file.name : ("粘贴图片" + (index + 1) + "." + ext);
        return new File([file], name, {type: file.type || "image/png"});
    }

    function clearAttachment() {
        pendingImages.forEach(function (item) {
            if (item.url) URL.revokeObjectURL(item.url);
        });
        pendingImages = [];
        pendingFiles = [];
        pendingFolders = [];
        imageInput.value = "";
        fileInput.value = "";
        folderInput.value = "";
        fileName.textContent = "";
        attachThumbs.innerHTML = "";
        attachPreview.hidden = true;
    }

    function renderAttachments() {
        attachThumbs.innerHTML = "";
        if (!pendingImages.length && !pendingFiles.length && !pendingFolders.length) {
            attachPreview.hidden = true;
            fileName.textContent = "";
            return;
        }
        attachPreview.hidden = false;
        if (pendingFolders.length) {
            fileName.textContent = "";
            pendingFolders.forEach(function (folder, index) {
                var chip = document.createElement("div");
                chip.className = "attach-file attach-folder";
                var icon = document.createElement("span");
                icon.className = "attach-folder-icon";
                icon.innerHTML = "<svg viewBox='0 0 24 24' aria-hidden='true'><path d='M3.5 7.5A2 2 0 0 1 5.5 5.5h3.2l1.8 2h8A2 2 0 0 1 20.5 9.5v7a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z' fill='none' stroke='currentColor' stroke-width='1.7' stroke-linejoin='round'/></svg>";
                var name = document.createElement("span");
                name.className = "attach-file-name";
                name.textContent = folder.name;
                name.title = folder.name;
                var meta = document.createElement("span");
                meta.className = "attach-folder-meta";
                meta.textContent = folder.entries.length + " 个文件 · " + sizeLabel(folder.size);
                var remove = document.createElement("button");
                remove.type = "button";
                remove.className = "remove";
                remove.textContent = "×";
                remove.setAttribute("aria-label", "移除文件夹 " + folder.name);
                remove.addEventListener("click", function () {
                    pendingFolders.splice(index, 1);
                    renderAttachments();
                });
                chip.appendChild(icon);
                chip.appendChild(name);
                chip.appendChild(meta);
                chip.appendChild(remove);
                attachThumbs.appendChild(chip);
            });
            return;
        }
        if (pendingFiles.length) {
            fileName.textContent = "";
            pendingFiles.forEach(function (file, index) {
                var chip = document.createElement("div");
                chip.className = "attach-file";
                var name = document.createElement("span");
                name.className = "attach-file-name";
                name.textContent = file.name || "附件";
                name.title = file.name || "附件";
                var remove = document.createElement("button");
                remove.type = "button";
                remove.className = "remove";
                remove.textContent = "×";
                remove.setAttribute("aria-label", "移除 " + (file.name || "附件"));
                remove.addEventListener("click", function () {
                    pendingFiles.splice(index, 1);
                    renderAttachments();
                });
                chip.appendChild(name);
                chip.appendChild(remove);
                attachThumbs.appendChild(chip);
            });
            return;
        }
        fileName.textContent = pendingImages.length + " 张图片";
        pendingImages.forEach(function (item, index) {
            var wrap = document.createElement("div");
            wrap.className = "attach-thumb";
            var img = document.createElement("img");
            img.alt = item.file.name || "图片";
            img.src = item.url;
            var remove = document.createElement("button");
            remove.type = "button";
            remove.className = "remove";
            remove.textContent = "×";
            remove.addEventListener("click", function () {
                if (item.url) URL.revokeObjectURL(item.url);
                pendingImages.splice(index, 1);
                renderAttachments();
            });
            wrap.appendChild(img);
            wrap.appendChild(remove);
            attachThumbs.appendChild(wrap);
        });
    }

    function addImageFiles(fileList) {
        var added = 0;
        var skipped = 0;
        Array.prototype.forEach.call(fileList, function (file) {
            if (!isImageFile(file)) {
                skipped += 1;
                return;
            }
            if (file.size > MAX_FILE_BYTES || file.size === 0) {
                skipped += 1;
                return;
            }
            if (pendingImages.length >= MAX_IMAGES) {
                skipped += 1;
                return;
            }
            var named = normalizeImage(file, pendingImages.length);
            pendingImages.push({file: named, url: URL.createObjectURL(named)});
            added += 1;
        });
        if (added) {
            pendingFiles = [];
            pendingFolders = [];
            fileInput.value = "";
            folderInput.value = "";
            renderAttachments();
            flash("");
        }
        if (skipped && !added) flash("请选择有效图片，最多 " + MAX_IMAGES + " 张");
        else if (skipped) flash("已添加部分图片，最多 " + MAX_IMAGES + " 张");
    }

    function uploadOne(conversationId, file, kind, quoteId) {
        var data = new FormData();
        data.append("file", file);
        if (quoteId) data.append("quoteMessageId", quoteId);
        var url = kind === "image"
            ? "/api/conversations/" + conversationId + "/images"
            : "/api/conversations/" + conversationId + "/files";
        return api(url, {method: "POST", body: data}).then(function (response) {
            if (!response.ok) {
                return response.json().then(function (body) {
                    return Promise.reject(new Error(body.message || "上传失败"));
                });
            }
            return response.json();
        });
    }

    function uploadSequentially(files, kind) {
        var conversationId = activeId;
        var quoteId = quoteTarget ? quoteTarget.id : null;
        var chain = Promise.resolve();
        files.forEach(function (file, index) {
            chain = chain.then(function () {
                return uploadOne(conversationId, file, kind, index === 0 ? quoteId : null);
            });
        });
        return chain;
    }

    function uploadFolder(conversationId, folder, quoteId) {
        var data = new FormData();
        folder.entries.forEach(function (entry) {
            data.append("files", entry.file, entry.file.name);
            data.append("paths", entry.path);
        });
        data.append("name", folder.name);
        if (quoteId) data.append("quoteMessageId", quoteId);
        return api("/api/conversations/" + conversationId + "/folders", {method: "POST", body: data})
                .then(function (response) {
                    if (!response.ok) {
                        return response.json().then(function (body) {
                            return Promise.reject(new Error(body.message || "上传失败"));
                        });
                    }
                    return response.json();
                });
    }

    function uploadFolders(folders) {
        var conversationId = activeId;
        var quoteId = quoteTarget ? quoteTarget.id : null;
        var chain = Promise.resolve();
        folders.forEach(function (folder, index) {
            chain = chain.then(function () {
                return uploadFolder(conversationId, folder, index === 0 ? quoteId : null);
            });
        });
        return chain;
    }

    function addPendingFiles(fileList) {
        pendingImages.forEach(function (item) {
            if (item.url) URL.revokeObjectURL(item.url);
        });
        pendingImages = [];
        pendingFolders = [];
        imageInput.value = "";
        folderInput.value = "";
        var skipped = 0;
        Array.prototype.forEach.call(fileList, function (file) {
            if (!file || file.size === 0 || file.size > MAX_FILE_BYTES) {
                skipped += 1;
                return;
            }
            if (pendingFiles.length >= MAX_FILES) {
                skipped += 1;
                return;
            }
            pendingFiles.push(file);
        });
        renderAttachments();
        if (skipped && pendingFiles.length) flash("已添加部分文件，单个不超过 " + MAX_FILE_LABEL + "，最多 " + MAX_FILES + " 个");
        else if (skipped) flash("请选择有效文件，单个不超过 " + MAX_FILE_LABEL + "，最多 " + MAX_FILES + " 个");
        else flash("");
    }

    fileInput.addEventListener("change", function () {
        var list = fileInput.files;
        if (!list || !list.length) return;
        var chosen = [];
        for (var i = 0; i < list.length; i++) chosen.push(list[i]);
        fileInput.value = "";
        addPendingFiles(chosen);
    });
    imageInput.addEventListener("change", function () {
        if (imageInput.files && imageInput.files.length) {
            addImageFiles(imageInput.files);
            imageInput.value = "";
        }
    });

    // 选择文件夹：webkitRelativePath 形如 "根目录/sub/a.txt"，根目录名作为文件夹名
    folderInput.addEventListener("change", function () {
        var list = folderInput.files;
        if (!list || !list.length) {
            folderInput.value = "";
            return;
        }
        // 先复制成数组，再清空 input：清空会同时把 FileList 变成空
        var chosen = [];
        for (var i = 0; i < list.length; i++) chosen.push(list[i]);
        folderInput.value = "";
        var roots = {};
        var order = [];
        chosen.forEach(function (file) {
            var relative = file.webkitRelativePath || file.name;
            var parts = relative.split("/");
            var rootName = parts.length > 1 ? parts.shift() : "文件夹";
            if (!roots[rootName]) {
                roots[rootName] = {name: rootName, entries: [], size: 0};
                order.push(rootName);
            }
            var folder = roots[rootName];
            folder.entries.push({path: parts.join("/") || file.name, file: file});
            folder.size += file.size;
        });
        addFolders(order.map(function (name) { return roots[name]; }));
    });

    // 图片走缩略图、其余走附件；两者混在一起时整体按附件处理（与粘贴行为一致）
    function handleIncomingFiles(fileList) {
        var files = Array.prototype.slice.call(fileList);
        if (!files.length) {
            flash("没有可添加的文件");
            return;
        }
        if (files.every(isImageFile)) addImageFiles(files);
        else addPendingFiles(files);
    }

    // 文件夹作为整体待发送：一个目录对应一条文件夹消息
    function addFolders(folders) {
        pendingImages.forEach(function (item) {
            if (item.url) URL.revokeObjectURL(item.url);
        });
        pendingImages = [];
        pendingFiles = [];
        imageInput.value = "";
        fileInput.value = "";
        var skipped = 0;
        folders.forEach(function (folder) {
            if (!folder.entries.length
                    || folder.entries.length > MAX_FOLDER_FILES
                    || folder.size > MAX_FILE_BYTES
                    || folder.size === 0
                    || pendingFolders.length >= MAX_FOLDERS) {
                skipped += 1;
                return;
            }
            pendingFolders.push(folder);
        });
        renderAttachments();
        if (skipped) {
            flash("文件夹为空或超过限制：每个不超过 " + MAX_FILE_LABEL + " / " + MAX_FOLDER_FILES + " 个文件，最多 " + MAX_FOLDERS + " 个文件夹");
        } else {
            flash("");
        }
    }

    function isFileDrag(event) {
        var types = event.dataTransfer && event.dataTransfer.types;
        if (!types) return false;
        for (var i = 0; i < types.length; i++) {
            if (types[i] === "Files") return true;
        }
        return false;
    }

    // 拖入文件夹时保持整体结构：每个顶层目录成为一个文件夹附件
    function collectDroppedFiles(dataTransfer, callback) {
        var result = {files: [], folders: []};
        var items = dataTransfer.items;
        if (!items || !items.length) {
            result.files = Array.prototype.slice.call(dataTransfer.files || []);
            callback(result);
            return;
        }
        var directories = [];
        for (var i = 0; i < items.length; i++) {
            if (items[i].kind !== "file") continue;
            var entry = items[i].webkitGetAsEntry ? items[i].webkitGetAsEntry() : null;
            if (entry && entry.isDirectory) {
                directories.push(entry);
            } else {
                var file = items[i].getAsFile();
                if (file) result.files.push(file);
            }
        }
        if (!directories.length) {
            callback(result);
            return;
        }
        var pending = directories.length;
        directories.forEach(function (directory) {
            var folder = {name: directory.name, entries: [], size: 0};
            walkFolder(directory, "", folder.entries, function () {
                folder.entries.forEach(function (item) { folder.size += item.file.size; });
                result.folders.push(folder);
                pending -= 1;
                if (pending === 0) callback(result);
            });
        });
    }

    function walkFolder(directory, basePath, entries, done) {
        readAllEntries(directory.createReader(), [], function (children) {
            if (!children.length) {
                done();
                return;
            }
            var pending = children.length;
            children.forEach(function (child) {
                var finished = false;
                function finishedChild() {
                    if (finished) return;
                    finished = true;
                    pending -= 1;
                    if (pending === 0) done();
                }
                if (child.isFile) {
                    child.file(function (file) {
                        entries.push({path: basePath + file.name, file: file});
                        finishedChild();
                    }, finishedChild);
                } else if (child.isDirectory) {
                    walkFolder(child, basePath + child.name + "/", entries, finishedChild);
                } else {
                    finishedChild();
                }
            });
        });
    }

    function readAllEntries(reader, accumulated, callback) {
        // readEntries 每次最多返回 100 项，要一直读到空为止
        reader.readEntries(function (batch) {
            if (!batch.length) {
                callback(accumulated);
                return;
            }
            readAllEntries(reader, accumulated.concat(Array.prototype.slice.call(batch)), callback);
        }, function () {
            callback(accumulated);
        });
    }

    var dragDepth = 0;

    form.addEventListener("dragenter", function (event) {
        if (!isFileDrag(event)) return;
        event.preventDefault();
        dragDepth += 1;
        form.classList.add("drop-active");
    });
    form.addEventListener("dragover", function (event) {
        if (!isFileDrag(event)) return;
        event.preventDefault();
        event.dataTransfer.dropEffect = "copy";
    });
    form.addEventListener("dragleave", function (event) {
        if (!isFileDrag(event)) return;
        dragDepth = Math.max(0, dragDepth - 1);
        if (dragDepth === 0) form.classList.remove("drop-active");
    });
    form.addEventListener("drop", function (event) {
        if (!isFileDrag(event)) return;
        event.preventDefault();
        dragDepth = 0;
        form.classList.remove("drop-active");
        collectDroppedFiles(event.dataTransfer, function (result) {
            if (result.folders.length) {
                addFolders(result.folders);
                if (result.files.length) flash("文件夹和文件不能同时发送，已忽略 " + result.files.length + " 个文件");
            } else if (result.files.length) {
                handleIncomingFiles(result.files);
            } else {
                flash("没有可添加的文件");
            }
        });
    });

    function readFontPrefs() {
        try {
            var raw = localStorage.getItem(FONT_KEY);
            if (raw) return JSON.parse(raw);
        } catch (ignore) {}
        return {size: "md", style: "sans"};
    }

    function writeFontPrefs(prefs) {
        try {
            localStorage.setItem(FONT_KEY, JSON.stringify(prefs));
        } catch (ignore) {}
    }

    function applyComposerFont(prefs) {
        var size = FONT_SIZES.filter(function (item) { return item.id === prefs.size; })[0] || FONT_SIZES[2];
        var style = FONT_STYLES.filter(function (item) { return item.id === prefs.style; })[0] || FONT_STYLES[0];
        text.style.fontSize = size.size;
        text.style.fontFamily = style.family;
        form.style.setProperty("--composer-font-size", size.size);
        form.style.setProperty("--composer-font-family", style.family);
        Array.prototype.forEach.call(fontSizeChips.querySelectorAll(".font-chip"), function (chip) {
            chip.classList.toggle("active", chip.getAttribute("data-size") === size.id);
        });
        Array.prototype.forEach.call(fontStyleChips.querySelectorAll(".font-chip"), function (chip) {
            chip.classList.toggle("active", chip.getAttribute("data-style") === style.id);
        });
    }

    function setEmojiOpen(open) {
        emojiPanel.hidden = !open;
        emojiToggle.setAttribute("aria-expanded", open ? "true" : "false");
        if (open) setFontOpen(false);
    }

    function closeEmoji() {
        setEmojiOpen(false);
    }

    function setFontOpen(open) {
        fontPanel.hidden = !open;
        fontToggle.setAttribute("aria-expanded", open ? "true" : "false");
        if (open) setEmojiOpen(false);
    }

    function closeFont() {
        setFontOpen(false);
    }

    function closePopovers() {
        closeEmoji();
        closeFont();
        setNameMenuOpen(false);
        setAvatarPickerOpen(false);
    }

    function renderMe() {
        if (!me) return;
        meAvatar.innerHTML = avatarInner(me);
        meName.textContent = me.nickname || me.username;
        renderThreadMeta();
    }

    function setNameMenuOpen(open) {
        nameMenu.hidden = !open;
        settingsBtn.setAttribute("aria-expanded", open ? "true" : "false");
    }

    function setAvatarPickerOpen(open) {
        avatarPicker.hidden = !open;
    }

    function openAdminModal() {
        adminModal.hidden = false;
        loadAdminUsers();
        loadAdminCrypto();
    }

    function closeAdminModal() {
        adminModal.hidden = true;
    }

    function showAdminMessage(message) {
        flash(message);
    }

    var cryptoAllowed = false;
    var cryptoReady = false;
    var cryptoBusy = false;

    function updateToolboxMenu() {
        toolboxCryptoItem.hidden = !cryptoAllowed;
    }

    function setToolboxMenuOpen(open) {
        toolboxWrap.classList.toggle("open", open);
        toolboxBtn.setAttribute("aria-expanded", open ? "true" : "false");
    }

    function openToolbox() {
        showCryptoError("");
        toolboxModal.hidden = false;
        refreshCryptoStatus();
        cryptoInput.focus();
    }

    function closeToolbox() {
        toolboxModal.hidden = true;
    }

    function refreshCryptoStatus() {
        api("/api/tools/crypto").then(function (response) {
            return response.json();
        }).then(function (body) {
            cryptoAllowed = !!body.allowed;
            cryptoReady = cryptoAllowed && !!body.configured;
            cryptoTip.textContent = cryptoAllowed
                ? "管理员尚未配置加解密密钥，暂时无法使用。"
                : "没有文本加解密权限，请联系管理员开通。";
            cryptoTip.hidden = cryptoReady;
            updateToolboxMenu();
            setCryptoBusy(cryptoBusy);
        }).catch(function () {});
    }

    function setCryptoBusy(busy) {
        cryptoBusy = busy;
        cryptoEncrypt.disabled = busy || !cryptoReady;
        cryptoDecrypt.disabled = busy || !cryptoReady;
    }

    function showCryptoError(message) {
        cryptoError.textContent = message;
        cryptoError.hidden = !message;
    }

    function runCrypto(mode) {
        var value = cryptoInput.value;
        if (!value.trim()) {
            showCryptoError("请输入内容");
            return;
        }
        showCryptoError("");
        setCryptoBusy(true);
        var url = mode === "encrypt" ? "/api/tools/crypto/encrypt" : "/api/tools/crypto/decrypt";
        var payload = mode === "encrypt"
            ? {text: value, withPrefix: cryptoPrefix.checked}
            : {text: value};
        api(url, {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify(payload)
        }).then(function (response) {
            return response.json().then(function (body) {
                if (!response.ok) {
                    showCryptoError(body.message || "操作失败");
                    return;
                }
                cryptoOutput.value = body.result || "";
            });
        }).catch(function (err) {
            showCryptoError(err.message || "操作失败");
        }).then(function () {
            setCryptoBusy(false);
        });
    }

    function copyTextFrom(el) {
        var value = el.value;
        if (!value) {
            flash("没有可复制的结果");
            return;
        }
        function done() {
            flash("已复制");
        }
        function fallback() {
            el.focus();
            el.select();
            try {
                document.execCommand("copy");
                done();
            } catch (ignore) {
                flash("复制失败，请手动选择");
            }
        }
        // 局域网 HTTP 不是安全上下文，没有 navigator.clipboard，退回 execCommand
        if (navigator.clipboard && window.isSecureContext) {
            navigator.clipboard.writeText(value).then(done).catch(fallback);
        } else {
            fallback();
        }
    }

    function copyCryptoResult() {
        copyTextFrom(cryptoOutput);
    }

    function clearCrypto() {
        cryptoInput.value = "";
        cryptoOutput.value = "";
        cryptoCount.textContent = "0 字";
        showCryptoError("");
        cryptoInput.focus();
    }

    /* ---------------- 文本比对页面 ---------------- */

    function openDiffPage() {
        var url = appPath("/diff");
        var win = window.open(url, "_blank");
        if (win) {
            try {
                win.opener = null;
            } catch (ignore) {}
        } else {
            location.href = url;
        }
    }

    /* ---------------- 文本格式化 ---------------- */

    var formatCurrent = "json";

    function showFormatError(message) {
        formatError.textContent = message;
        formatError.hidden = !message;
    }

    function selectFormat(type) {
        formatCurrent = type === "xml" ? "xml" : "json";
        Array.prototype.forEach.call(formatType.querySelectorAll(".format-tab"), function (tab) {
            tab.classList.toggle("active", tab.getAttribute("data-format") === formatCurrent);
        });
        formatInput.placeholder = formatCurrent === "xml"
            ? "粘贴要格式化的 XML 文本…"
            : "粘贴要格式化的 JSON 文本…";
        showFormatError("");
    }

    function formatJson(text) {
        var parsed;
        try {
            parsed = JSON.parse(text);
        } catch (err) {
            throw new Error("JSON 解析失败：" + (err && err.message ? err.message : "格式错误"));
        }
        return JSON.stringify(parsed, null, 2);
    }

    function formatXml(text) {
        var input = String(text || "").trim();
        if (!input) throw new Error("请输入要格式化的文本");
        var tokenRe = /<!--[\s\S]*?-->|<!\[CDATA\[[\s\S]*?\]\]>|<\?[\s\S]*?\?>|<!DOCTYPE[^>]*>|<\/?[A-Za-z_][^>]*>/g;
        var tokens = [];
        var last = 0;
        var match;
        while ((match = tokenRe.exec(input)) !== null) {
            if (match.index > last) {
                var gap = input.slice(last, match.index);
                if (gap.trim()) tokens.push({kind: "text", value: gap});
            }
            tokens.push({kind: "tag", value: match[0]});
            last = tokenRe.lastIndex;
        }
        if (last < input.length) {
            var tail = input.slice(last);
            if (tail.trim()) tokens.push({kind: "text", value: tail});
        }
        var hasTag = tokens.some(function (t) { return t.kind === "tag"; });
        if (!hasTag) throw new Error("无法识别 XML 内容");

        var lines = [];
        var stack = [];
        function indent(level) {
            var padding = "";
            for (var n = 0; n < level; n++) padding += "  ";
            return padding;
        }
        var i = 0;
        while (i < tokens.length) {
            var token = tokens[i];
            if (token.kind === "text") {
                var trimmed = token.value.trim();
                if (trimmed) lines.push(indent(stack.length) + trimmed);
                i++;
                continue;
            }
            var value = token.value;
            if (value.indexOf("<!--") === 0 || value.indexOf("<?") === 0
                    || value.indexOf("<!DOCTYPE") === 0 || value.indexOf("<![CDATA[") === 0) {
                lines.push(indent(stack.length) + value);
                i++;
                continue;
            }
            if (value.indexOf("</") === 0) {
                var closeMatch = /^<\/\s*([^\s>]+)/.exec(value);
                var closeName = closeMatch ? closeMatch[1] : "";
                if (!stack.length || stack[stack.length - 1] !== closeName) {
                    throw new Error("XML 标签不匹配：</" + closeName + ">");
                }
                stack.pop();
                lines.push(indent(stack.length) + value);
                i++;
                continue;
            }
            var openMatch = /^<\s*([^\s/>]+)/.exec(value);
            var openName = openMatch ? openMatch[1] : "";
            if (/\/\s*>$/.test(value)) {
                lines.push(indent(stack.length) + value);
                i++;
                continue;
            }
            if (i + 1 < tokens.length) {
                var next = tokens[i + 1];
                if (next.kind === "tag" && next.value.indexOf("</") === 0) {
                    var inlineClose = /^<\/\s*([^\s>]+)/.exec(next.value);
                    if (inlineClose && inlineClose[1] === openName) {
                        lines.push(indent(stack.length) + value + next.value);
                        i += 2;
                        continue;
                    }
                }
                if (next.kind === "text" && i + 2 < tokens.length) {
                    var next2 = tokens[i + 2];
                    if (next2.kind === "tag" && next2.value.indexOf("</") === 0) {
                        var inlineClose2 = /^<\/\s*([^\s>]+)/.exec(next2.value);
                        if (inlineClose2 && inlineClose2[1] === openName) {
                            var textValue = next.value.trim();
                            if (textValue) {
                                lines.push(indent(stack.length) + value + textValue + next2.value);
                                i += 3;
                                continue;
                            }
                        }
                    }
                }
            }
            lines.push(indent(stack.length) + value);
            stack.push(openName);
            i++;
        }
        if (stack.length) throw new Error("XML 标签未闭合：<" + stack[stack.length - 1] + ">");
        return lines.join("\n");
    }

    function runFormat() {
        var text = formatInput.value;
        if (!text.trim()) {
            showFormatError("请输入要格式化的文本");
            return;
        }
        showFormatError("");
        try {
            formatInput.value = formatCurrent === "xml" ? formatXml(text) : formatJson(text);
            formatCount.textContent = formatInput.value.length + " 字";
        } catch (err) {
            showFormatError(err && err.message ? err.message : "格式化失败");
        }
    }

    function openFormatModal() {
        showFormatError("");
        formatModal.hidden = false;
        formatInput.focus();
    }

    function closeFormatModal() {
        formatModal.hidden = true;
    }

    function clearFormat() {
        formatInput.value = "";
        formatCount.textContent = "0 字";
        showFormatError("");
        formatInput.focus();
    }

    /* ---------------- 编码转换 ---------------- */

    var encodeCurrent = "base64";
    var ENCODE_TYPES = {
        base64: {encode: "编码", decode: "解码", placeholder: "输入要 Base64 编码的内容…"},
        url: {encode: "编码", decode: "解码", placeholder: "输入要 URL 编码的内容…"},
        html: {encode: "转义", decode: "反转义", placeholder: "输入要 HTML 转义的内容…"},
        json: {encode: "转义", decode: "反转义", placeholder: "输入要 JSON 转义的内容…"},
        unicode: {encode: "转义", decode: "反转义", placeholder: "输入要 Unicode 转义的内容…"}
    };

    function showEncodeError(message) {
        encodeError.textContent = message;
        encodeError.hidden = !message;
    }

    function selectEncodeType(type) {
        if (!ENCODE_TYPES[type]) type = "base64";
        encodeCurrent = type;
        Array.prototype.forEach.call(encodeType.querySelectorAll(".format-tab"), function (tab) {
            tab.classList.toggle("active", tab.getAttribute("data-encode") === type);
        });
        var labels = ENCODE_TYPES[type];
        encodeBtn.textContent = labels.encode;
        encodeDecodeBtn.textContent = labels.decode;
        encodeInput.placeholder = labels.placeholder;
        showEncodeError("");
        encodeOutput.value = "";
    }

    function base64EncodeUtf8(value) {
        if (window.TextEncoder) {
            var bytes = new TextEncoder().encode(value);
            var binary = "";
            for (var i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
            return btoa(binary);
        }
        return btoa(unescape(encodeURIComponent(value)));
    }

    function base64DecodeUtf8(value) {
        var clean = String(value).replace(/\s+/g, "");
        while (clean.length % 4 !== 0) clean += "=";
        var binary = atob(clean);
        if (window.TextDecoder) {
            var bytes = new Uint8Array(binary.length);
            for (var i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
            return new TextDecoder("utf-8").decode(bytes);
        }
        return decodeURIComponent(escape(binary));
    }

    function htmlEscapeText(value) {
        return String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;")
            .replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
    }

    function htmlUnescapeText(value) {
        return String(value).replace(/&(#x[0-9a-fA-F]+|#\d+|amp|lt|gt|quot|apos|nbsp);/g, function (match, code) {
            if (code.charAt(0) === "#") {
                var num = (code.charAt(1) === "x" || code.charAt(1) === "X")
                    ? parseInt(code.slice(2), 16)
                    : parseInt(code.slice(1), 10);
                if (!isNaN(num) && num >= 0) {
                    try {
                        return String.fromCharCode(num);
                    } catch (ignore) {
                        return match;
                    }
                }
                return match;
            }
            var map = {amp: "&", lt: "<", gt: ">", quot: "\"", apos: "'", nbsp: " "};
            return map[code] !== undefined ? map[code] : match;
        });
    }

    function jsonEscapeText(value) {
        return JSON.stringify(value);
    }

    function jsonUnescapeText(value) {
        var text = String(value).trim();
        if (text.charAt(0) !== "\"") text = "\"" + text + "\"";
        return JSON.parse(text);
    }

    function unicodeEscapeText(value) {
        var out = "";
        for (var i = 0; i < value.length; i++) {
            var code = value.charCodeAt(i);
            if (code > 127) {
                var hex = code.toString(16);
                while (hex.length < 4) hex = "0" + hex;
                out += "\\u" + hex;
            } else {
                out += value.charAt(i);
            }
        }
        return out;
    }

    function unicodeUnescapeText(value) {
        return String(value).replace(/\\u([0-9a-fA-F]{4})/g, function (match, hex) {
            return String.fromCharCode(parseInt(hex, 16));
        });
    }

    function runEncode(mode) {
        var value = encodeInput.value;
        if (!value) {
            showEncodeError("请输入内容");
            encodeOutput.value = "";
            return;
        }
        showEncodeError("");
        try {
            var result;
            if (encodeCurrent === "base64") {
                result = mode === "encode" ? base64EncodeUtf8(value) : base64DecodeUtf8(value);
            } else if (encodeCurrent === "url") {
                result = mode === "encode" ? encodeURIComponent(value) : decodeURIComponent(value);
            } else if (encodeCurrent === "html") {
                result = mode === "encode" ? htmlEscapeText(value) : htmlUnescapeText(value);
            } else if (encodeCurrent === "json") {
                result = mode === "encode" ? jsonEscapeText(value) : jsonUnescapeText(value);
            } else {
                result = mode === "encode" ? unicodeEscapeText(value) : unicodeUnescapeText(value);
            }
            encodeOutput.value = result;
        } catch (err) {
            encodeOutput.value = "";
            showEncodeError("转换失败：" + (err && err.message ? err.message : "请检查输入内容"));
        }
    }

    function openEncodeModal() {
        showEncodeError("");
        encodeModal.hidden = false;
        encodeInput.focus();
    }

    function closeEncodeModal() {
        encodeModal.hidden = true;
    }

    function clearEncode() {
        encodeInput.value = "";
        encodeOutput.value = "";
        encodeCount.textContent = "0 字";
        showEncodeError("");
        encodeInput.focus();
    }

    /* ---------------- 文本清理 ---------------- */

    function showCleanError(message) {
        cleanError.textContent = message;
        cleanError.hidden = !message;
    }

    function updateCleanCount() {
        var value = cleanInput.value;
        var lines = value ? value.replace(/\r\n/g, "\n").replace(/\r/g, "\n").split("\n").length : 0;
        cleanCount.textContent = lines + " 行 · " + value.length + " 字";
    }

    function runClean() {
        var value = cleanInput.value;
        if (!value) {
            showCleanError("请输入要清理的文本");
            cleanStats.textContent = "清理后 0 行 · 0 字";
            return;
        }
        showCleanError("");
        var lines = value.replace(/\r\n/g, "\n").replace(/\r/g, "\n").split("\n");
        var i;
        if (cleanTrim.checked) {
            for (i = 0; i < lines.length; i++) lines[i] = lines[i].trim();
        }
        if (cleanEmpty.checked) {
            lines = lines.filter(function (line) { return line.trim() !== ""; });
        }
        if (cleanUnique.checked) {
            var seen = {};
            lines = lines.filter(function (line) {
                var key = "\u0000" + line;
                if (seen[key]) return false;
                seen[key] = true;
                return true;
            });
        }
        if (cleanSort.checked) {
            lines.sort(function (a, b) { return a.localeCompare(b); });
        }
        if (cleanNumber.checked) {
            for (i = 0; i < lines.length; i++) lines[i] = (i + 1) + ". " + lines[i];
        }
        var output = lines.join("\n");
        cleanInput.value = output;
        updateCleanCount();
        cleanStats.textContent = "清理后 " + lines.length + " 行 · " + output.length + " 字";
    }

    function openCleanModal() {
        showCleanError("");
        updateCleanCount();
        cleanModal.hidden = false;
        cleanInput.focus();
    }

    function closeCleanModal() {
        cleanModal.hidden = true;
    }

    function clearClean() {
        cleanInput.value = "";
        cleanStats.textContent = "清理后 0 行 · 0 字";
        updateCleanCount();
        showCleanError("");
        cleanInput.focus();
    }

    /* ---------------- 时间戳转换 ---------------- */

    function padTwo(value) {
        return value < 10 ? "0" + value : String(value);
    }

    function formatDateTime(date, utc) {
        var year = utc ? date.getUTCFullYear() : date.getFullYear();
        var month = utc ? date.getUTCMonth() : date.getMonth();
        var day = utc ? date.getUTCDate() : date.getDate();
        var hour = utc ? date.getUTCHours() : date.getHours();
        var minute = utc ? date.getUTCMinutes() : date.getMinutes();
        var second = utc ? date.getUTCSeconds() : date.getSeconds();
        return year + "-" + padTwo(month + 1) + "-" + padTwo(day) + " "
            + padTwo(hour) + ":" + padTwo(minute) + ":" + padTwo(second);
    }

    function showTsDateError(message) {
        tsDateError.textContent = message;
        tsDateError.hidden = !message;
    }

    function showTsStampError(message) {
        tsStampError.textContent = message;
        tsStampError.hidden = !message;
    }

    function convertTimestampToDate() {
        var raw = tsInput.value.trim();
        if (!/^-?\d+$/.test(raw)) {
            showTsDateError("请输入数字时间戳，例如 1700000000 或 1700000000000");
            tsDateOutput.value = "";
            return;
        }
        var digits = raw.replace("-", "").length;
        var value = Number(raw);
        var date = new Date(digits <= 10 ? value * 1000 : value);
        if (isNaN(date.getTime())) {
            showTsDateError("时间戳超出有效范围");
            tsDateOutput.value = "";
            return;
        }
        showTsDateError("");
        tsDateOutput.value = "本地时间：" + formatDateTime(date, false)
            + "\nUTC 时间：" + formatDateTime(date, true);
    }

    function parseDateText(raw) {
        var value = raw.trim();
        if (!value) throw new Error("请输入日期时间");
        var m = /^(\d{4})[-\/](\d{1,2})[-\/](\d{1,2})(?:[ T](\d{1,2}):(\d{1,2})(?::(\d{1,2}))?)?$/.exec(value);
        if (m) {
            var year = parseInt(m[1], 10);
            var month = parseInt(m[2], 10);
            var day = parseInt(m[3], 10);
            var hour = m[4] ? parseInt(m[4], 10) : 0;
            var minute = m[5] ? parseInt(m[5], 10) : 0;
            var second = m[6] ? parseInt(m[6], 10) : 0;
            if (month < 1 || month > 12 || day < 1 || day > 31 || hour > 23 || minute > 59 || second > 59) {
                throw new Error("日期或时间超出范围");
            }
            var date = new Date(year, month - 1, day, hour, minute, second);
            if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
                throw new Error("日期不存在");
            }
            return date;
        }
        var parsed = new Date(value);
        if (isNaN(parsed.getTime())) {
            throw new Error("日期格式无法识别，请使用 2023-11-14 22:13:20 格式");
        }
        return parsed;
    }

    function convertDateToTimestamp() {
        try {
            var date = parseDateText(tsDateInput.value);
            var ms = date.getTime();
            showTsStampError("");
            tsToStampOutput.value = "秒：" + Math.floor(ms / 1000)
                + "\n毫秒：" + ms
                + "\n本地时间：" + formatDateTime(date, false)
                + "\nUTC 时间：" + formatDateTime(date, true);
        } catch (err) {
            tsToStampOutput.value = "";
            showTsStampError(err && err.message ? err.message : "日期格式错误");
        }
    }

    function openTsModal() {
        showTsDateError("");
        showTsStampError("");
        tsModal.hidden = false;
        tsInput.focus();
    }

    function closeTsModal() {
        tsModal.hidden = true;
    }

    function clearTs() {
        tsInput.value = "";
        tsDateInput.value = "";
        tsDateOutput.value = "";
        tsToStampOutput.value = "";
        showTsDateError("");
        showTsStampError("");
        tsInput.focus();
    }

    /* ---------------- 随机密码 / UUID ---------------- */

    function showPwdError(message) {
        pwdError.textContent = message;
        pwdError.hidden = !message;
    }

    function randomUint32() {
        if (window.crypto && window.crypto.getRandomValues) {
            var arr = new Uint32Array(1);
            window.crypto.getRandomValues(arr);
            return arr[0];
        }
        return Math.floor(Math.random() * 4294967296);
    }

    function randomInt(max) {
        if (max <= 0) return 0;
        var limit = Math.floor(4294967296 / max) * max;
        var value;
        do {
            value = randomUint32();
        } while (value >= limit);
        return value % max;
    }

    function randomBytes(size) {
        var bytes = new Uint8Array(size);
        if (window.crypto && window.crypto.getRandomValues) {
            window.crypto.getRandomValues(bytes);
        } else {
            for (var i = 0; i < size; i++) bytes[i] = randomInt(256);
        }
        return bytes;
    }

    function generatePassword() {
        var length = parseInt(pwdLength.value, 10);
        if (isNaN(length) || length < 4 || length > 128) {
            showPwdError("密码长度需在 4 到 128 之间");
            pwdOutput.value = "";
            return;
        }
        var sets = [];
        if (pwdUpper.checked) sets.push("ABCDEFGHIJKLMNOPQRSTUVWXYZ");
        if (pwdLower.checked) sets.push("abcdefghijklmnopqrstuvwxyz");
        if (pwdDigit.checked) sets.push("0123456789");
        if (pwdSymbol.checked) sets.push("!@#$%^&*()-_=+[]{};:,.?");
        if (!sets.length) {
            showPwdError("请至少选择一种字符类型");
            pwdOutput.value = "";
            return;
        }
        showPwdError("");
        var all = sets.join("");
        var chars = [];
        for (var i = 0; i < sets.length; i++) chars.push(sets[i].charAt(randomInt(sets[i].length)));
        while (chars.length < length) chars.push(all.charAt(randomInt(all.length)));
        for (var j = chars.length - 1; j > 0; j--) {
            var k = randomInt(j + 1);
            var temp = chars[j];
            chars[j] = chars[k];
            chars[k] = temp;
        }
        pwdOutput.value = chars.join("");
    }

    function generateUuid() {
        var bytes = randomBytes(16);
        bytes[6] = (bytes[6] & 0x0f) | 0x40;
        bytes[8] = (bytes[8] & 0x3f) | 0x80;
        var hex = "0123456789abcdef";
        var out = "";
        for (var i = 0; i < 16; i++) {
            if (i === 4 || i === 6 || i === 8 || i === 10) out += "-";
            out += hex.charAt((bytes[i] >> 4) & 0x0f) + hex.charAt(bytes[i] & 0x0f);
        }
        pwdUuid.value = out;
    }

    function openPwdModal() {
        showPwdError("");
        pwdModal.hidden = false;
        generatePassword();
        generateUuid();
        pwdLength.focus();
    }

    function closePwdModal() {
        pwdModal.hidden = true;
    }

    function loadAdminCrypto() {
        api("/api/admin/crypto").then(function (response) {
            return response.json();
        }).then(function (body) {
            adminCryptoKey.value = body.key || "";
        }).catch(function () {});
    }

    function saveAdminCrypto() {
        adminCryptoSave.disabled = true;
        api("/api/admin/crypto", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({key: adminCryptoKey.value})
        }).then(function (response) {
            return response.json().then(function (body) {
                if (!response.ok) {
                    showAdminMessage(body.message || "保存失败");
                    return;
                }
                adminCryptoKey.value = body.key || "";
                showAdminMessage(body.key ? "加解密密钥已保存" : "加解密密钥已清空");
            });
        }).catch(function (err) {
            showAdminMessage(err.message || "保存失败");
        }).then(function () {
            adminCryptoSave.disabled = false;
        });
    }

    function loadAdminUsers() {
        api("/api/admin/users").then(function (response) {
            if (!response.ok) {
                return response.json().then(function (body) {
                    return Promise.reject(new Error(body.message || "加载失败"));
                });
            }
            return response.json();
        }).then(function (list) {
            adminRows.innerHTML = "";
            adminEmpty.hidden = list.length > 0;
            list.forEach(function (user) {
                var tr = document.createElement("tr");
                var when = new Date(user.createdAt).toLocaleString();
                var initial = String(user.username || "?").trim().charAt(0).toUpperCase();
                tr.innerHTML = "<td><span class='user-cell'><span class='user-badge'>" + escapeHtml(initial) + "</span>"
                    + "<span class='user-name'>" + escapeHtml(user.username) + "</span></span></td>"
                    + "<td class='user-when'>" + escapeHtml(when) + "</td><td class='user-action'></td>";
                var button = document.createElement("button");
                button.type = "button";
                button.className = "delete-user";
                button.textContent = "删除";
                button.addEventListener("click", function () {
                    if (!confirm("确定删除用户「" + user.username + "」及其消息和文件吗？")) return;
                    button.disabled = true;
                    button.textContent = "删除中…";
                    api("/api/admin/users/" + user.id, {method: "DELETE"}).then(function (response) {
                        if (!response.ok) {
                            return response.json().then(function (body) { showAdminMessage(body.message || "删除失败"); });
                        }
                        showAdminMessage("已删除 " + user.username);
                        loadAdminUsers();
                    }).catch(function (err) {
                        showAdminMessage(err.message || "删除失败");
                        button.disabled = false;
                        button.textContent = "删除";
                    });
                });
                var grant = document.createElement("button");
                grant.type = "button";
                grant.className = "grant-user" + (user.toolboxEnabled ? " granted" : "");
                grant.textContent = user.toolboxEnabled ? "已授权加解密" : "赋权加解密";
                grant.title = user.toolboxEnabled ? "点击取消文本加解密权限" : "点击开通文本加解密权限";
                grant.addEventListener("click", function () {
                    grant.disabled = true;
                    api("/api/admin/users/" + user.id + "/toolbox", {
                        method: "POST",
                        headers: {"Content-Type": "application/json"},
                        body: JSON.stringify({enabled: !user.toolboxEnabled})
                    }).then(function (response) {
                        if (!response.ok) {
                            return response.json().then(function (body) {
                                showAdminMessage(body.message || "操作失败");
                                grant.disabled = false;
                            });
                        }
                        return response.json().then(function (body) {
                            showAdminMessage(user.username + (body.toolboxEnabled ? " 已开通文本加解密权限" : " 已取消文本加解密权限"));
                            loadAdminUsers();
                        });
                    }).catch(function (err) {
                        showAdminMessage(err.message || "操作失败");
                        grant.disabled = false;
                    });
                });
                tr.lastChild.appendChild(grant);
                tr.lastChild.appendChild(button);
                adminRows.appendChild(tr);
            });
        }).catch(function (err) {
            showAdminMessage(err.message || "加载失败");
        });
    }

    adminClose.addEventListener("click", closeAdminModal);
    toolboxBtn.addEventListener("click", function (event) {
        event.preventDefault();
        event.stopPropagation();
        setToolboxMenuOpen(true);
    });
    toolboxWrap.addEventListener("mouseenter", function () {
        setToolboxMenuOpen(true);
    });
    toolboxMenu.addEventListener("click", function (event) {
        var item = event.target.closest ? event.target.closest(".toolbox-menu-item") : null;
        if (!item) return;
        event.stopPropagation();
        var tool = item.getAttribute("data-tool");
        setToolboxMenuOpen(false);
        if (tool === "crypto") openToolbox();
        else if (tool === "diff") openDiffPage();
        else if (tool === "format") openFormatModal();
        else if (tool === "encode") openEncodeModal();
        else if (tool === "clean") openCleanModal();
        else if (tool === "timestamp") openTsModal();
        else if (tool === "password") openPwdModal();
    });
    toolboxClose.addEventListener("click", closeToolbox);
    cryptoEncrypt.addEventListener("click", function () { runCrypto("encrypt"); });
    cryptoDecrypt.addEventListener("click", function () { runCrypto("decrypt"); });
    cryptoInput.addEventListener("input", function () {
        cryptoCount.textContent = cryptoInput.value.length + " 字";
    });
    cryptoCopy.addEventListener("click", copyCryptoResult);
    cryptoClear.addEventListener("click", clearCrypto);
    formatClose.addEventListener("click", closeFormatModal);
    formatType.addEventListener("click", function (event) {
        var tab = event.target.closest ? event.target.closest(".format-tab") : null;
        if (!tab) return;
        selectFormat(tab.getAttribute("data-format"));
    });
    formatInput.addEventListener("input", function () {
        formatCount.textContent = formatInput.value.length + " 字";
        if (!formatError.hidden) showFormatError("");
    });
    formatRun.addEventListener("click", runFormat);
    formatCopy.addEventListener("click", function () { copyTextFrom(formatInput); });
    formatClear.addEventListener("click", clearFormat);
    encodeClose.addEventListener("click", closeEncodeModal);
    encodeType.addEventListener("click", function (event) {
        var tab = event.target.closest ? event.target.closest(".format-tab") : null;
        if (!tab) return;
        selectEncodeType(tab.getAttribute("data-encode"));
    });
    encodeInput.addEventListener("input", function () {
        encodeCount.textContent = encodeInput.value.length + " 字";
    });
    encodeBtn.addEventListener("click", function () { runEncode("encode"); });
    encodeDecodeBtn.addEventListener("click", function () { runEncode("decode"); });
    encodeCopy.addEventListener("click", function () { copyTextFrom(encodeOutput); });
    encodeClear.addEventListener("click", clearEncode);
    cleanClose.addEventListener("click", closeCleanModal);
    cleanInput.addEventListener("input", updateCleanCount);
    cleanRun.addEventListener("click", runClean);
    cleanCopy.addEventListener("click", function () { copyTextFrom(cleanInput); });
    cleanClear.addEventListener("click", clearClean);
    tsClose.addEventListener("click", closeTsModal);
    tsToDateBtn.addEventListener("click", convertTimestampToDate);
    tsToStampBtn.addEventListener("click", convertDateToTimestamp);
    tsInput.addEventListener("keydown", function (event) {
        if (event.key === "Enter") {
            event.preventDefault();
            convertTimestampToDate();
        }
    });
    tsDateInput.addEventListener("keydown", function (event) {
        if (event.key === "Enter") {
            event.preventDefault();
            convertDateToTimestamp();
        }
    });
    tsClear.addEventListener("click", clearTs);
    pwdClose.addEventListener("click", closePwdModal);
    pwdGenerate.addEventListener("click", generatePassword);
    pwdUuidGenerate.addEventListener("click", generateUuid);
    pwdCopy.addEventListener("click", function () { copyTextFrom(pwdOutput); });
    pwdUuidCopy.addEventListener("click", function () { copyTextFrom(pwdUuid); });
    adminCryptoSave.addEventListener("click", saveAdminCrypto);
    adminClear.addEventListener("click", function () {
        if (!confirm("确定清空全部聊天记录和文件吗？账号会保留。")) return;
        api("/api/admin/clear", {method: "POST"}).then(function (response) {
            if (!response.ok) {
                return response.json().then(function (body) { showAdminMessage(body.message || "清空失败"); });
            }
            showAdminMessage("已清空全部聊天记录和文件");
        }).catch(function (err) { showAdminMessage(err.message || "清空失败"); });
    });
    Array.prototype.forEach.call(adminModal.querySelectorAll("[data-theme-choice]"), function (choice) {
        choice.addEventListener("click", function (event) {
            var theme = event.currentTarget.getAttribute("data-theme-choice");
            api("/api/admin/theme", {
                method: "POST",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify({theme: theme})
            }).then(function (response) {
                if (!response.ok) {
                    return response.json().then(function (body) { showAdminMessage(body.message || "切换失败"); });
                }
                return response.json().then(function (body) {
                    applyTheme(body.theme);
                    showAdminMessage(body.theme === "signal" ? "已切换为信标" : "已切换为信笺");
                });
            }).catch(function (err) { showAdminMessage(err.message || "切换失败"); });
        });
    });

    function openSettingsModal() {
        settingsUsername.value = me.username;
        settingsNickname.value = me.nickname || "";
        settingsError.hidden = true;
        settingsModal.hidden = false;
    }

    function closeSettingsModal() {
        settingsModal.hidden = true;
    }

    function saveSettings() {
        var nickname = settingsNickname.value.trim();
        api("/api/me/profile", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({nickname: nickname})
        }).then(function (response) {
            if (!response.ok) {
                return response.json().then(function (body) {
                    settingsError.textContent = body.message || "保存失败";
                    settingsError.hidden = false;
                });
            }
            return response.json().then(function (body) {
                me.nickname = body.nickname;
                renderMe();
                closeSettingsModal();
            });
        }).catch(function (err) {
            settingsError.textContent = err.message || "保存失败";
            settingsError.hidden = false;
        });
    }

    function openPasswordModal() {
        passwordCurrent.value = "";
        passwordNew.value = "";
        passwordConfirm.value = "";
        passwordError.hidden = true;
        passwordModal.hidden = false;
    }

    function closePasswordModal() {
        passwordModal.hidden = true;
    }

    function savePassword() {
        var current = passwordCurrent.value;
        var next = passwordNew.value;
        var confirm = passwordConfirm.value;
        if (next !== confirm) {
            passwordError.textContent = "两次输入的新密码不一致";
            passwordError.hidden = false;
            return;
        }
        api("/api/me/password", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({currentPassword: current, newPassword: next})
        }).then(function (response) {
            if (!response.ok) {
                return response.json().then(function (body) {
                    passwordError.textContent = body.message || "修改失败";
                    passwordError.hidden = false;
                });
            }
            closePasswordModal();
            flash("密码已修改，请重新登录");
        });
    }

    function loadBuiltinAvatars() {
        api("/api/avatars/builtin").then(function (response) { return response.json(); }).then(function (body) {
            var list = body.avatars || [];
            avatarGrid.innerHTML = "";
            list.forEach(function (name) {
                var btn = document.createElement("button");
                btn.type = "button";
                btn.title = name;
                btn.innerHTML = "<img src='" + escapeHtml(appPath("/avatars/" + name)) + "' alt=''>";
                btn.addEventListener("click", function () {
                    selectBuiltinAvatar(name);
                });
                avatarGrid.appendChild(btn);
            });
        });
    }

    function selectBuiltinAvatar(name) {
        api("/api/me/profile", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({avatar: "builtin:" + name})
        }).then(function (response) {
            if (!response.ok) {
                return response.json().then(function (body) { flash(body.message || "设置失败"); });
            }
            return response.json().then(function (body) {
                me.avatar = body.avatar;
                renderMe();
                setAvatarPickerOpen(false);
            });
        }).catch(function (err) {
            flash(err.message || "设置失败");
        });
    }

    function uploadAvatar(file) {
        var data = new FormData();
        data.append("file", file);
        api("/api/me/avatar", {method: "POST", body: data}).then(function (response) {
            if (!response.ok) {
                return response.json().then(function (body) { flash(body.message || "上传失败"); });
            }
            return response.json().then(function (body) {
                me.avatar = body.avatar;
                renderMe();
                setAvatarPickerOpen(false);
            });
        }).catch(function (err) {
            flash(err.message || "上传失败");
        });
    }

    FONT_SIZES.forEach(function (item) {
        var chip = document.createElement("button");
        chip.type = "button";
        chip.className = "font-chip";
        chip.setAttribute("data-size", item.id);
        chip.textContent = item.label;
        chip.addEventListener("click", function (event) {
            event.preventDefault();
            event.stopPropagation();
            var prefs = readFontPrefs();
            prefs.size = item.id;
            writeFontPrefs(prefs);
            applyComposerFont(prefs);
        });
        fontSizeChips.appendChild(chip);
    });
    FONT_STYLES.forEach(function (item) {
        var chip = document.createElement("button");
        chip.type = "button";
        chip.className = "font-chip";
        chip.setAttribute("data-style", item.id);
        chip.textContent = item.label;
        chip.addEventListener("click", function (event) {
            event.preventDefault();
            event.stopPropagation();
            var prefs = readFontPrefs();
            prefs.style = item.id;
            writeFontPrefs(prefs);
            applyComposerFont(prefs);
        });
        fontStyleChips.appendChild(chip);
    });
    applyComposerFont(readFontPrefs());

    EMOJIS.forEach(function (emoji) {
        var button = document.createElement("button");
        button.type = "button";
        button.textContent = emoji;
        button.addEventListener("click", function (event) {
            event.preventDefault();
            event.stopPropagation();
            var start = text.selectionStart || text.value.length;
            var end = text.selectionEnd || text.value.length;
            var before = text.value.slice(0, start);
            var after = text.value.slice(end);
            if ((before + emoji + after).length > 2000) {
                flash("消息不能超过 2000 个字符");
                return;
            }
            text.value = before + emoji + after;
            var pos = start + emoji.length;
            text.focus();
            text.setSelectionRange(pos, pos);
        });
        emojiPanel.appendChild(button);
    });
    chatSearchToggle.addEventListener("click", function (event) {
        event.preventDefault();
        event.stopPropagation();
        if (chatSearchPanel.hidden) openChatSearch();
        else closeChatSearch();
    });
    chatSearchClose.addEventListener("click", function (event) {
        event.stopPropagation();
        closeChatSearch();
    });
    chatSearchInput.addEventListener("input", function () {
        if (searchTimer) clearTimeout(searchTimer);
        if (!(chatSearchInput.value || "").trim()) {
            searchTimer = null;
            runChatSearch(false);
            return;
        }
        searchTimer = setTimeout(function () {
            searchTimer = null;
            runChatSearch(false);
        }, 260);
    });
    chatSearchInput.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
            event.preventDefault();
            event.stopPropagation();
            closeChatSearch();
        } else if (event.key === "ArrowDown") {
            event.preventDefault();
            moveChatSearchSelection(1);
        } else if (event.key === "ArrowUp") {
            event.preventDefault();
            moveChatSearchSelection(-1);
        } else if (event.key === "Enter") {
            event.preventDefault();
            selectChatSearchResult(searchActiveIndex >= 0 ? searchActiveIndex : 0);
        }
    });
    chatSearchResults.addEventListener("click", function (event) {
        var item = event.target.closest ? event.target.closest(".chat-search-item") : null;
        if (!item) return;
        var index = parseInt(item.getAttribute("data-index"), 10);
        if (!isNaN(index)) selectChatSearchResult(index);
    });
    chatSearchMore.addEventListener("click", function () {
        chatSearchMore.disabled = true;
        chatSearchMore.hidden = true;
        runChatSearch(true);
    });
    emojiToggle.addEventListener("click", function (event) {
        event.preventDefault();
        event.stopPropagation();
        setEmojiOpen(emojiPanel.hidden);
    });
    fontToggle.addEventListener("click", function (event) {
        event.preventDefault();
        event.stopPropagation();
        setFontOpen(fontPanel.hidden);
    });
    meAvatar.addEventListener("click", function (event) {
        event.preventDefault();
        event.stopPropagation();
        setNameMenuOpen(false);
        setAvatarPickerOpen(avatarPicker.hidden);
    });
    settingsBtn.addEventListener("click", function (event) {
        event.preventDefault();
        event.stopPropagation();
        setAvatarPickerOpen(false);
        setNameMenuOpen(nameMenu.hidden);
    });
    nameMenu.addEventListener("click", function (event) {
        event.stopPropagation();
        var action = event.target.getAttribute("data-action");
        if (action === "settings") {
            setNameMenuOpen(false);
            openSettingsModal();
        } else if (action === "password") {
            setNameMenuOpen(false);
            openPasswordModal();
        } else if (action === "admin") {
            setNameMenuOpen(false);
            openAdminModal();
        }
    });
    avatarUpload.addEventListener("change", function (event) {
        var file = event.target.files[0];
        if (file) uploadAvatar(file);
        event.target.value = "";
    });
    settingsSave.addEventListener("click", saveSettings);
    settingsCancel.addEventListener("click", closeSettingsModal);
    settingsClose.addEventListener("click", closeSettingsModal);
    passwordSave.addEventListener("click", savePassword);
    passwordCancel.addEventListener("click", closePasswordModal);
    passwordClose.addEventListener("click", closePasswordModal);
    document.addEventListener("click", function (event) {
        var emojiWrap = emojiToggle.closest(".emoji-wrap");
        var fontWrap = fontToggle.closest(".font-wrap");
        var meWrap = meAvatar.closest(".me-wrap");
        var settingsWrap = settingsBtn.closest(".settings-wrap");
        if (!emojiPanel.hidden && !(emojiWrap && emojiWrap.contains(event.target))) closeEmoji();
        if (!chatSearchPanel.hidden && !(chatSearchWrap && chatSearchWrap.contains(event.target))) closeChatSearch();
        if (!fontPanel.hidden && !(fontWrap && fontWrap.contains(event.target))) closeFont();
        if (!nameMenu.hidden && !(settingsWrap && settingsWrap.contains(event.target))) setNameMenuOpen(false);
        if (!avatarPicker.hidden && !(meWrap && meWrap.contains(event.target))) setAvatarPickerOpen(false);
        if (!settingsModal.hidden && !settingsModal.querySelector(".modal-card").contains(event.target)) closeSettingsModal();
        if (!passwordModal.hidden && !passwordModal.querySelector(".modal-card").contains(event.target)) closePasswordModal();
        if (!adminModal.hidden && !adminModal.querySelector(".modal-card").contains(event.target)) closeAdminModal();
        if (!toolboxModal.hidden && !toolboxModal.querySelector(".modal-card").contains(event.target)) closeToolbox();
        if (!formatModal.hidden && !formatModal.querySelector(".modal-card").contains(event.target)) closeFormatModal();
        if (!encodeModal.hidden && !encodeModal.querySelector(".modal-card").contains(event.target)) closeEncodeModal();
        if (!cleanModal.hidden && !cleanModal.querySelector(".modal-card").contains(event.target)) closeCleanModal();
        if (!tsModal.hidden && !tsModal.querySelector(".modal-card").contains(event.target)) closeTsModal();
        if (!pwdModal.hidden && !pwdModal.querySelector(".modal-card").contains(event.target)) closePwdModal();
        if (toolboxWrap.classList.contains("open") && !toolboxWrap.contains(event.target)) setToolboxMenuOpen(false);
    });
    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
            closePopovers();
            closeSettingsModal();
            closePasswordModal();
            closeAdminModal();
            closeToolbox();
            closeFormatModal();
            closeEncodeModal();
            closeCleanModal();
            closeTsModal();
            closePwdModal();
            closeChatSearch();
            setToolboxMenuOpen(false);
        }
    });

    text.addEventListener("paste", function (event) {
        var clipboard = event.clipboardData || window.clipboardData;
        if (!clipboard) return;
        var files = [];
        var items = clipboard.items;
        if (items) {
            for (var i = 0; i < items.length; i++) {
                if (items[i].kind !== "file") continue;
                var picked = items[i].getAsFile();
                if (picked) files.push(picked);
            }
        }
        if (!files.length && clipboard.files && clipboard.files.length) {
            for (var j = 0; j < clipboard.files.length; j++) {
                files.push(clipboard.files[j]);
            }
        }
        if (!files.length) return;
        event.preventDefault();
        handleIncomingFiles(files);
    });

    text.addEventListener("keydown", function (event) {
        if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();
            form.requestSubmit ? form.requestSubmit() : form.dispatchEvent(new Event("submit", {cancelable: true}));
        }
    });

    form.addEventListener("submit", function (event) {
        event.preventDefault();
        flash("");
        if (!ws || ws.readyState !== 1) return;
        closePopovers();
        if (pendingFolders.length) {
            uploadFolders(pendingFolders.slice()).then(function () {
                clearAttachment();
                clearQuote();
            }).catch(function (err) {
                flash(err.message || "上传失败");
            });
            return;
        }
        if (pendingImages.length) {
            var files = pendingImages.map(function (item) { return item.file; });
            uploadSequentially(files, "image").then(function () {
                clearAttachment();
                clearQuote();
            }).catch(function (err) {
                flash(err.message || "上传失败");
            });
            return;
        }
        if (pendingFiles.length) {
            var invalid = pendingFiles.some(function (file) {
                return !file || file.size === 0 || file.size > MAX_FILE_BYTES;
            });
            if (invalid) {
                flash("每个文件不能为空，且不能超过 " + MAX_FILE_LABEL);
                return;
            }
            uploadSequentially(pendingFiles.slice(), "file").then(function () {
                clearAttachment();
                clearQuote();
            }).catch(function (err) {
                flash(err.message || "上传失败");
            });
            return;
        }
        var value = text.value;
        if (!value.trim()) return;
        var payload = {type: "send", conversationId: activeId, text: value};
        if (quoteTarget) payload.quoteMessageId = quoteTarget.id;
        ws.send(JSON.stringify(payload));
        text.value = "";
        clearQuote();
    });

    peopleSearch.addEventListener("input", renderUsers);

    hallButton.addEventListener("click", function () {
        showConversation(me.hallConversationId, "大厅");
    });

    api("/api/me").then(function (response) { return response.json(); }).then(function (profile) {
        me = profile;
        hallUnread = profile.hallUnreadCount || 0;
        cryptoAllowed = !!profile.toolboxAllowed;
        updateToolboxMenu();
        renderMe();
        loadBuiltinAvatars();
        if (profile.role === "ADMIN") adminMenuBtn.hidden = false;
        renderHallBadge();
        api("/api/users").then(function (response) { return response.json(); }).then(function (list) {
            users = list;
            renderUsers();
            showConversation(profile.hallConversationId, "大厅");
            connect();
        });
    });

    // WebSocket 不会刷新 HTTP 会话；聊天页打开时定期续期，避免只聊不动就被踢
    setInterval(function () {
        api("/api/me").catch(function () {});
    }, 15 * 60 * 1000);
})();
