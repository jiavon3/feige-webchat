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
    var quoteTarget = null;
    var hasMore = false;
    var oldestId = null;
    var historySeq = 0;
    var RECALL_MS = 2 * 60 * 1000;

    var hallButton = document.getElementById("hall");
    var hallBadge = document.getElementById("hallBadge");
    var userBox = document.getElementById("users");
    var peopleSearch = document.getElementById("peopleSearch");
    var title = document.getElementById("title");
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
    var toolboxModal = document.getElementById("toolboxModal");
    var toolboxClose = document.getElementById("toolboxClose");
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

    function stopTitleFlash() {
        if (titleTimer) {
            clearInterval(titleTimer);
            titleTimer = null;
        }
        document.title = "飞鸽";
        if (faviconLink && originalFavicon) {
            faviconLink.href = originalFavicon;
        }
    }

    function maybeFlashTitle() {
        if (!document.hidden) return;
        if (titleTimer) return;
        var on = false;
        titleTimer = setInterval(function () {
            on = !on;
            document.title = on ? "【新消息】飞鸽" : "飞鸽";
            if (faviconLink) {
                faviconLink.href = on && alertFaviconUrl ? alertFaviconUrl : originalFavicon;
            }
        }, 1000);
        buildAlertFavicon(function () {});
    }

    document.addEventListener("visibilitychange", function () {
        if (!document.hidden) stopTitleFlash();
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

    function renderUsers() {
        users.sort(function (a, b) {
            if (a.online !== b.online) return a.online ? -1 : 1;
            return displayName(a).localeCompare(displayName(b), "zh");
        });
        var query = (peopleSearch.value || "").trim().toLowerCase();
        userBox.innerHTML = "";
        if (!users.length) {
            userBox.innerHTML = "<p class='me'>还没有其他用户</p>";
            return;
        }
        var visible = users.filter(function (user) { return matchesPeople(user, query); });
        if (!visible.length) {
            userBox.innerHTML = "<p class='me'>没有找到匹配的联系人</p>";
            return;
        }
        visible.forEach(function (user) {
            var button = document.createElement("button");
            button.type = "button";
            button.className = "person" + (activeId === user.conversationId ? " active" : "");
            var unread = user.unreadCount || 0;
            button.innerHTML = "<span class='person-avatar'>" + avatarInner(user) + "</span>"
                + "<span class='person-main'><span class='dot" + (user.online ? " on" : "") + "'></span>"
                + "<span class='person-name'>" + escapeHtml(displayName(user)) + "</span>"
                + (unread ? "<span class='badge'>" + escapeHtml(badgeLabel(unread)) + "</span>" : "")
                + "</span>";
            button.addEventListener("click", function () { openDirect(user); });
            userBox.appendChild(button);
        });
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
        if (conversationId === activeId && !document.hidden) {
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

    function showConversation(id, label) {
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
                if (message.conversationId === activeId) {
                    renderMessage(message, false);
                    if (!document.hidden) markRead();
                    else if (!me || message.senderId !== me.id) maybeFlashTitle();
                } else {
                    bumpUnread(message.conversationId, message.senderId);
                }
                if (message.conversationId !== me.hallConversationId) {
                    users.forEach(function (user) {
                        if (user.id === message.senderId && !user.conversationId) {
                            user.conversationId = message.conversationId;
                        }
                    });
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
                    toolboxBtn.hidden = !data.allowed;
                    if (!data.allowed && !toolboxModal.hidden) closeToolbox();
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

    function openToolbox() {
        showCryptoError("");
        toolboxModal.hidden = false;
        toolboxBtn.setAttribute("aria-expanded", "true");
        refreshCryptoStatus();
        cryptoInput.focus();
    }

    function closeToolbox() {
        toolboxModal.hidden = true;
        toolboxBtn.setAttribute("aria-expanded", "false");
    }

    function refreshCryptoStatus() {
        api("/api/tools/crypto").then(function (response) {
            return response.json();
        }).then(function (body) {
            cryptoAllowed = !!body.allowed;
            cryptoReady = cryptoAllowed && !!body.configured;
            cryptoTip.textContent = cryptoAllowed
                ? "管理员尚未配置加解密密钥，暂时无法使用。"
                : "没有工具箱权限，请联系管理员开通。";
            cryptoTip.hidden = cryptoReady;
            toolboxBtn.hidden = !cryptoAllowed;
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

    function copyCryptoResult() {
        var value = cryptoOutput.value;
        if (!value) {
            flash("没有可复制的结果");
            return;
        }
        function done() {
            flash("已复制");
        }
        function fallback() {
            cryptoOutput.focus();
            cryptoOutput.select();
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

    function clearCrypto() {
        cryptoInput.value = "";
        cryptoOutput.value = "";
        cryptoCount.textContent = "0 字";
        showCryptoError("");
        cryptoInput.focus();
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
                grant.textContent = user.toolboxEnabled ? "已授权工具箱" : "赋权工具箱";
                grant.title = user.toolboxEnabled ? "点击取消工具箱权限" : "点击开通工具箱权限";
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
                            showAdminMessage(user.username + (body.toolboxEnabled ? " 已开通工具箱权限" : " 已取消工具箱权限"));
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
        if (toolboxModal.hidden) openToolbox();
        else closeToolbox();
    });
    toolboxClose.addEventListener("click", closeToolbox);
    cryptoEncrypt.addEventListener("click", function () { runCrypto("encrypt"); });
    cryptoDecrypt.addEventListener("click", function () { runCrypto("decrypt"); });
    cryptoInput.addEventListener("input", function () {
        cryptoCount.textContent = cryptoInput.value.length + " 字";
    });
    cryptoCopy.addEventListener("click", copyCryptoResult);
    cryptoClear.addEventListener("click", clearCrypto);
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
        if (!fontPanel.hidden && !(fontWrap && fontWrap.contains(event.target))) closeFont();
        if (!nameMenu.hidden && !(settingsWrap && settingsWrap.contains(event.target))) setNameMenuOpen(false);
        if (!avatarPicker.hidden && !(meWrap && meWrap.contains(event.target))) setAvatarPickerOpen(false);
        if (!settingsModal.hidden && !settingsModal.querySelector(".modal-card").contains(event.target)) closeSettingsModal();
        if (!passwordModal.hidden && !passwordModal.querySelector(".modal-card").contains(event.target)) closePasswordModal();
        if (!adminModal.hidden && !adminModal.querySelector(".modal-card").contains(event.target)) closeAdminModal();
        if (!toolboxModal.hidden && !toolboxModal.querySelector(".modal-card").contains(event.target)) closeToolbox();
    });
    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
            closePopovers();
            closeSettingsModal();
            closePasswordModal();
            closeAdminModal();
            closeToolbox();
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
        toolboxBtn.hidden = !profile.toolboxAllowed;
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
