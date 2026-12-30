(function () {
    var LINE_HEIGHT = 22;
    var VIEW_OVERSCAN = 12;
    var AUTO_MAX_CHARS = 200000;
    var INLINE_MAX_CHARS = 4000;
    var CHAR_REFINE_MIN_RATIO = 0.4;
    var MAX_FILE_BYTES = 64 * 1024 * 1024;

    var filterBox = document.getElementById("tcFilter");
    var editBtn = document.getElementById("tcEditBtn");
    var runBtn = document.getElementById("tcRun");
    var noticeEl = document.getElementById("tcNotice");
    var leftPane = document.getElementById("tcLeftPane");
    var rightPane = document.getElementById("tcRightPane");
    var leftFileName = document.getElementById("tcLeftFileName");
    var rightFileName = document.getElementById("tcRightFileName");
    var leftFileInput = document.getElementById("tcLeftFile");
    var rightFileInput = document.getElementById("tcRightFile");
    var clearLeftBtn = document.getElementById("tcClearLeft");
    var clearRightBtn = document.getElementById("tcClearRight");
    var leftEdit = document.getElementById("tcLeftEdit");
    var rightEdit = document.getElementById("tcRightEdit");
    var leftResult = document.getElementById("tcLeftResult");
    var rightResult = document.getElementById("tcRightResult");
    var leftGutter = document.getElementById("tcLeftGutter");
    var rightGutter = document.getElementById("tcRightGutter");
    var leftInput = document.getElementById("tcLeftInput");
    var rightInput = document.getElementById("tcRightInput");
    var leftSpace = document.getElementById("tcLeftSpace");
    var rightSpace = document.getElementById("tcRightSpace");
    var leftWindow = document.getElementById("tcLeftWindow");
    var rightWindow = document.getElementById("tcRightWindow");
    var rail = document.getElementById("tcRail");
    var railThumb = document.getElementById("tcRailThumb");
    var railMarks = document.getElementById("tcRailMarks");
    var prevBtn = document.getElementById("tcPrev");
    var nextBtn = document.getElementById("tcNext");
    var statRows = document.getElementById("tcStatRows");
    var statEqual = document.getElementById("tcStatEqual");
    var statDiff = document.getElementById("tcStatDiff");
    var statDetail = document.getElementById("tcStatDetail");

    var leftText = "";
    var rightText = "";
    var rows = [];
    var filteredRows = [];
    var filter = "all";
    var mode = "edit";
    var stats = {equal: 0, insert: 0, delete: 0, replace: 0};
    var scrollTop = 0;
    var autoTimer = null;
    var autoNoticeShown = false;
    var railDiffIdx = [];
    var railClusters = [];
    var prevTarget = null;
    var nextTarget = null;

    function escapeHtml(value) {
        return String(value).replace(/[&<>"']/g, function (char) {
            return {"&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;"}[char];
        });
    }

    function setNotice(message, kind) {
        if (!message) {
            noticeEl.hidden = true;
            noticeEl.textContent = "";
            noticeEl.className = "tc-notice";
            return;
        }
        noticeEl.textContent = message;
        noticeEl.className = "tc-notice" + (kind === "error" ? " error" : "");
        noticeEl.hidden = false;
    }

    function updateFilterButtons() {
        Array.prototype.forEach.call(filterBox.querySelectorAll(".tc-filter-btn"), function (btn) {
            btn.classList.toggle("active", btn.getAttribute("data-filter") === filter);
        });
    }

    /* ---------------- 编辑区与行号 ---------------- */

    function updateGutter(side) {
        var input = side === "left" ? leftInput : rightInput;
        var gutter = side === "left" ? leftGutter : rightGutter;
        var value = input.value;
        var count = value === "" ? 1 : value.split("\n").length;
        var parts = new Array(count);
        for (var i = 0; i < count; i++) parts[i] = String(i + 1);
        gutter.textContent = parts.join("\n");
        gutter.style.transform = "translateY(" + (-input.scrollTop) + "px)";
    }

    function scheduleAutoCompare() {
        if (autoTimer) {
            clearTimeout(autoTimer);
            autoTimer = null;
        }
        if (leftText.length + rightText.length > AUTO_MAX_CHARS) {
            setNotice("文本较长（超过约 20 万字符），已关闭自动比对，请手动点击「比对」。", "info");
            autoNoticeShown = true;
            return;
        }
        if (autoNoticeShown) {
            setNotice("");
            autoNoticeShown = false;
        }
        autoTimer = setTimeout(function () {
            autoTimer = null;
            if (mode === "edit") runCompare(false);
        }, 400);
    }

    function handleEditInput(side) {
        if (side === "left") leftText = leftInput.value;
        else rightText = rightInput.value;
        updateGutter(side);
        scheduleAutoCompare();
    }

    /* ---------------- 差异算法 ---------------- */

    function lcsPrefix(a, aStart, n, b, bStart, m) {
        var prev = new Int32Array(m + 1);
        var curr = new Int32Array(m + 1);
        for (var i = 0; i < n; i++) {
            curr[0] = 0;
            var ai = a[aStart + i];
            for (var j = 0; j < m; j++) {
                if (ai === b[bStart + j]) {
                    curr[j + 1] = prev[j] + 1;
                } else {
                    curr[j + 1] = prev[j + 1] >= curr[j] ? prev[j + 1] : curr[j];
                }
            }
            var temp = prev;
            prev = curr;
            curr = temp;
        }
        return prev;
    }

    function lcsSuffix(a, aStart, n, b, bStart, m) {
        var prev = new Int32Array(m + 1);
        var curr = new Int32Array(m + 1);
        for (var i = n - 1; i >= 0; i--) {
            curr[m] = 0;
            var ai = a[aStart + i];
            for (var j = m - 1; j >= 0; j--) {
                if (ai === b[bStart + j]) {
                    curr[j] = prev[j + 1] + 1;
                } else {
                    curr[j] = prev[j] >= curr[j + 1] ? prev[j] : curr[j + 1];
                }
            }
            var temp = prev;
            prev = curr;
            curr = temp;
        }
        return prev;
    }

    function hirschberg(a, aStart, n, b, bStart, m, out) {
        if (n === 0) {
            for (var j = 0; j < m; j++) out.push({type: "insert", right: bStart + j});
            return;
        }
        if (m === 0) {
            for (var i = 0; i < n; i++) out.push({type: "delete", left: aStart + i});
            return;
        }
        if (n === 1) {
            var found = -1;
            for (var k = 0; k < m; k++) {
                if (a[aStart] === b[bStart + k]) {
                    found = k;
                    break;
                }
            }
            if (found < 0) {
                out.push({type: "delete", left: aStart});
                for (var x = 0; x < m; x++) out.push({type: "insert", right: bStart + x});
                return;
            }
            for (var y = 0; y < found; y++) out.push({type: "insert", right: bStart + y});
            out.push({type: "equal", left: aStart, right: bStart + found});
            for (var z = found + 1; z < m; z++) out.push({type: "insert", right: bStart + z});
            return;
        }
        var mid = Math.floor(n / 2);
        var forward = lcsPrefix(a, aStart, mid, b, bStart, m);
        var backward = lcsSuffix(a, aStart + mid, n - mid, b, bStart, m);
        var bestJ = 0;
        var best = -1;
        for (var p = 0; p <= m; p++) {
            var value = forward[p] + backward[p];
            if (value > best) {
                best = value;
                bestJ = p;
            }
        }
        hirschberg(a, aStart, mid, b, bStart, bestJ, out);
        hirschberg(a, aStart + mid, n - mid, b, bStart + bestJ, m - bestJ, out);
    }

    function diffSequences(a, b) {
        var n = a.length;
        var m = b.length;
        var ops = [];
        var prefix = 0;
        while (prefix < n && prefix < m && a[prefix] === b[prefix]) {
            ops.push({type: "equal", left: prefix, right: prefix});
            prefix++;
        }
        var suffix = 0;
        while (suffix < n - prefix && suffix < m - prefix && a[n - 1 - suffix] === b[m - 1 - suffix]) {
            suffix++;
        }
        hirschberg(a, prefix, n - prefix - suffix, b, prefix, m - prefix - suffix, ops);
        for (var i = suffix - 1; i >= 0; i--) {
            ops.push({type: "equal", left: n - 1 - i, right: m - 1 - i});
        }
        return ops;
    }

    function tokenKind(ch) {
        var code = ch.charCodeAt(0);
        if ((code >= 48 && code <= 57) || (code >= 65 && code <= 90)
                || (code >= 97 && code <= 122) || ch === "_") {
            return 1;
        }
        if (/\s/.test(ch)) return 2;
        if (code < 128) return 3;
        return 4;
    }

    function tokenizeLine(text) {
        var tokens = [];
        var start = 0;
        var prev = -1;
        for (var i = 0; i < text.length; i++) {
            var kind = tokenKind(text.charAt(i));
            var canMerge = prev === -1 ? true : (prev === 4 ? false : prev === kind);
            if (prev !== -1 && !canMerge) {
                tokens.push(text.slice(start, i));
                start = i;
            }
            prev = kind;
        }
        if (prev !== -1) tokens.push(text.slice(start));
        return tokens;
    }

    function pushSpan(spans, text, changed) {
        if (!text) return;
        var last = spans.length ? spans[spans.length - 1] : null;
        if (last && last.changed === changed) {
            last.text += text;
        } else {
            spans.push({text: text, changed: changed});
        }
    }

    function wholeChanged(text) {
        return text === "" ? [] : [{text: text, changed: true}];
    }

    function spansFromCharDiff(left, right) {
        var lc = left.split("");
        var rc = right.split("");
        var ops = diffSequences(lc, rc);
        var equalCount = 0;
        for (var i = 0; i < ops.length; i++) {
            if (ops[i].type === "equal") equalCount++;
        }
        var ratio = (lc.length + rc.length) === 0 ? 1 : (2 * equalCount) / (lc.length + rc.length);
        if (ratio < CHAR_REFINE_MIN_RATIO) return null;
        var leftSpans = [];
        var rightSpans = [];
        for (var j = 0; j < ops.length; j++) {
            var op = ops[j];
            if (op.type === "equal") {
                pushSpan(leftSpans, lc[op.left], false);
                pushSpan(rightSpans, rc[op.right], false);
            } else if (op.type === "delete") {
                pushSpan(leftSpans, lc[op.left], true);
            } else {
                pushSpan(rightSpans, rc[op.right], true);
            }
        }
        return {left: leftSpans, right: rightSpans};
    }

    function inlineSpans(left, right) {
        if (left === "") return {left: [], right: wholeChanged(right)};
        if (right === "") return {left: wholeChanged(left), right: []};
        if (left.length + right.length > INLINE_MAX_CHARS) {
            return {left: wholeChanged(left), right: wholeChanged(right)};
        }
        var leftTokens = tokenizeLine(left);
        var rightTokens = tokenizeLine(right);
        var ops = diffSequences(leftTokens, rightTokens);
        var leftSpans = [];
        var rightSpans = [];
        var i = 0;
        while (i < ops.length) {
            if (ops[i].type === "equal") {
                var equalOp = ops[i++];
                pushSpan(leftSpans, leftTokens[equalOp.left], false);
                pushSpan(rightSpans, rightTokens[equalOp.right], false);
                continue;
            }
            var leftHunk = "";
            var rightHunk = "";
            while (i < ops.length && ops[i].type !== "equal") {
                if (ops[i].type === "delete") {
                    leftHunk += leftTokens[ops[i].left];
                } else {
                    rightHunk += rightTokens[ops[i].right];
                }
                i++;
            }
            if (leftHunk && rightHunk) {
                var refined = spansFromCharDiff(leftHunk, rightHunk);
                if (refined) {
                    for (var k = 0; k < refined.left.length; k++) {
                        pushSpan(leftSpans, refined.left[k].text, refined.left[k].changed);
                    }
                    for (var r = 0; r < refined.right.length; r++) {
                        pushSpan(rightSpans, refined.right[r].text, refined.right[r].changed);
                    }
                } else {
                    pushSpan(leftSpans, leftHunk, true);
                    pushSpan(rightSpans, rightHunk, true);
                }
            } else if (leftHunk) {
                pushSpan(leftSpans, leftHunk, true);
            } else if (rightHunk) {
                pushSpan(rightSpans, rightHunk, true);
            }
        }
        return {left: leftSpans, right: rightSpans};
    }

    function splitLines(text) {
        var value = String(text || "").replace(/\r\n/g, "\n").replace(/\r/g, "\n");
        if (!value) return [];
        if (value.charAt(value.length - 1) === "\n") value = value.slice(0, -1);
        if (!value) return [];
        return value.split("\n");
    }

    function computeRows(left, right) {
        var a = splitLines(left);
        var b = splitLines(right);
        var ops = diffSequences(a, b);
        var result = [];
        var pending = left === "" || right === "";
        var i = 0;
        while (i < ops.length) {
            if (ops[i].type === "equal") {
                var op = ops[i++];
                result.push({
                    type: "equal",
                    left: {line: op.left + 1, text: a[op.left]},
                    right: {line: op.right + 1, text: b[op.right]},
                    leftSpans: null,
                    rightSpans: null
                });
                continue;
            }
            var dels = [];
            var ins = [];
            while (i < ops.length && ops[i].type !== "equal") {
                if (ops[i].type === "delete") dels.push(ops[i]);
                else ins.push(ops[i]);
                i++;
            }
            var type = pending ? "equal" : (dels.length && ins.length ? "replace" : (dels.length ? "delete" : "insert"));
            var count = Math.max(dels.length, ins.length);
            for (var j = 0; j < count; j++) {
                var leftCell = j < dels.length ? {line: dels[j].left + 1, text: a[dels[j].left]} : null;
                var rightCell = j < ins.length ? {line: ins[j].right + 1, text: b[ins[j].right]} : null;
                var spans = type === "equal"
                    ? {left: null, right: null}
                    : inlineSpans(leftCell ? leftCell.text : "", rightCell ? rightCell.text : "");
                result.push({
                    type: type,
                    left: leftCell,
                    right: rightCell,
                    leftSpans: spans.left,
                    rightSpans: spans.right
                });
            }
        }
        return result;
    }

    function filterRows(list, nextFilter) {
        if (nextFilter === "same") {
            return list.filter(function (row) { return row.type === "equal"; });
        }
        if (nextFilter === "diff") {
            return list.filter(function (row) { return row.type !== "equal"; });
        }
        return list;
    }

    function countStats(list) {
        var result = {equal: 0, insert: 0, delete: 0, replace: 0};
        for (var i = 0; i < list.length; i++) {
            var type = list[i].type;
            if (result[type] !== undefined) result[type]++;
        }
        return result;
    }

    /* ---------------- 结果渲染 ---------------- */

    function rowHtml(row, side) {
        var cell = side === "left" ? row.left : row.right;
        var spans = side === "left" ? row.leftSpans : row.rightSpans;
        var className = "tc-line";
        if (row.type !== "equal") className += " tc-line-row-diff";
        if (!cell) className += " tc-line-row-gap";
        var content = "";
        if (cell) {
            if (spans && spans.length) {
                for (var i = 0; i < spans.length; i++) {
                    content += spans[i].changed
                        ? "<span class='tc-mark'>" + escapeHtml(spans[i].text) + "</span>"
                        : escapeHtml(spans[i].text);
                }
            } else {
                content = escapeHtml(cell.text);
            }
        }
        return "<div class='" + className + "'>"
            + "<span class='tc-gutter-cell'>" + (cell ? cell.line : "") + "</span>"
            + "<pre class='tc-line-text'>" + content + "</pre>"
            + "</div>";
    }

    function renderWindows() {
        var total = filteredRows.length;
        var totalHeight = total * LINE_HEIGHT;
        leftSpace.style.height = totalHeight + "px";
        rightSpace.style.height = totalHeight + "px";
        if (!total) {
            leftWindow.style.transform = "translateY(0px)";
            rightWindow.style.transform = "translateY(0px)";
            leftWindow.innerHTML = "<div class='tc-empty-msg'>没有可显示的行</div>";
            rightWindow.innerHTML = "<div class='tc-empty-msg'>没有可显示的行</div>";
            updateRailView();
            return;
        }
        var viewHeight = leftResult.clientHeight || 300;
        var start = Math.max(0, Math.floor(scrollTop / LINE_HEIGHT) - VIEW_OVERSCAN);
        var end = Math.min(total, Math.ceil((scrollTop + viewHeight) / LINE_HEIGHT) + VIEW_OVERSCAN);
        var leftHtml = "";
        var rightHtml = "";
        for (var i = start; i < end; i++) {
            var row = filteredRows[i];
            leftHtml += rowHtml(row, "left");
            rightHtml += rowHtml(row, "right");
        }
        var offset = "translateY(" + (start * LINE_HEIGHT) + "px)";
        leftWindow.style.transform = offset;
        rightWindow.style.transform = offset;
        leftWindow.innerHTML = leftHtml;
        rightWindow.innerHTML = rightHtml;
        updateRailView();
    }

    /* ---------------- 差异导航轨道 ---------------- */

    function rebuildRail() {
        var total = filteredRows.length;
        railDiffIdx = [];
        railClusters = [];
        for (var i = 0; i < total; i++) {
            if (filteredRows[i].type !== "equal") railDiffIdx.push(i);
        }
        var railHeight = rail.clientHeight || 1;
        if (filter === "all" && total > 0 && railDiffIdx.length) {
            var unit = Math.max(2, Math.min(6, railHeight / total));
            var bands = [];
            for (var k = 0; k < railDiffIdx.length; k++) {
                var idx = railDiffIdx[k];
                var top = (idx / total) * railHeight;
                var last = bands.length ? bands[bands.length - 1] : null;
                if (last && top <= last.top + last.height + 1) {
                    last.height = Math.max(last.height, top + unit - last.top);
                } else {
                    bands.push({top: top, height: unit, row: idx});
                }
            }
            var html = "";
            for (var b = 0; b < bands.length; b++) {
                html += "<div class='tc-rail-mark' style='top:" + bands[b].top.toFixed(1)
                    + "px;height:" + bands[b].height.toFixed(1) + "px'></div>";
            }
            railMarks.innerHTML = html;
        } else {
            railMarks.innerHTML = "";
        }
        for (var c = 0; c < railDiffIdx.length; c++) {
            var rowIdx = railDiffIdx[c];
            var cluster = railClusters.length ? railClusters[railClusters.length - 1] : null;
            if (cluster && rowIdx - cluster.end <= 3) {
                cluster.end = rowIdx;
            } else {
                railClusters.push({start: rowIdx, end: rowIdx});
            }
        }
        updateRailView();
    }

    function updateRailView() {
        var total = filteredRows.length;
        var railHeight = rail.clientHeight || 1;
        var topRow = Math.floor(scrollTop / LINE_HEIGHT);
        prevTarget = null;
        nextTarget = null;
        for (var i = 0; i < railClusters.length; i++) {
            var start = railClusters[i].start;
            if (start < topRow) prevTarget = start;
            if (start > topRow && nextTarget === null) nextTarget = start;
        }
        if (!railClusters.length) {
            prevBtn.hidden = true;
            nextBtn.hidden = true;
        } else {
            prevBtn.hidden = false;
            nextBtn.hidden = false;
            prevBtn.disabled = prevTarget === null;
            nextBtn.disabled = nextTarget === null;
        }
        var contentHeight = total * LINE_HEIGHT;
        if (mode === "result" && total > 0 && contentHeight > 0 && railHeight > 0) {
            var viewHeight = leftResult.clientHeight || 0;
            var thumbTop = (scrollTop / contentHeight) * railHeight;
            var thumbHeight = Math.min(railHeight, Math.max(10, (viewHeight / contentHeight) * railHeight));
            if (thumbTop + thumbHeight > railHeight) thumbTop = Math.max(0, railHeight - thumbHeight);
            railThumb.hidden = false;
            railThumb.style.top = thumbTop.toFixed(1) + "px";
            railThumb.style.height = thumbHeight.toFixed(1) + "px";
        } else {
            railThumb.hidden = true;
        }
    }

    function jumpToRow(row) {
        if (!filteredRows.length) return;
        if (row < 0) row = 0;
        if (row >= filteredRows.length) row = filteredRows.length - 1;
        if (mode !== "result") setMode("result");
        var top = row * LINE_HEIGHT;
        scrollTop = top;
        leftResult.scrollTop = top;
        rightResult.scrollTop = top;
        renderWindows();
    }

    /* ---------------- 比对、筛选与模式 ---------------- */

    function updateStats() {
        var diff = stats.insert + stats.delete + stats.replace;
        statRows.textContent = String(rows.length);
        statEqual.textContent = String(stats.equal);
        statDiff.textContent = String(diff);
        statDetail.textContent = rows.length
            ? "新增 " + stats.insert + " · 删除 " + stats.delete + " · 修改 " + stats.replace
            : "";
    }

    function setMode(next) {
        mode = next === "result" ? "result" : "edit";
        var edit = mode === "edit";
        leftEdit.hidden = !edit;
        rightEdit.hidden = !edit;
        leftResult.hidden = edit;
        rightResult.hidden = edit;
        editBtn.hidden = edit;
        if (edit) {
            updateGutter("left");
            updateGutter("right");
        } else {
            renderWindows();
        }
    }

    function runCompare(showResult) {
        if (autoTimer) {
            clearTimeout(autoTimer);
            autoTimer = null;
        }
        if (!leftText && !rightText) {
            rows = [];
            filteredRows = [];
            stats = {equal: 0, insert: 0, delete: 0, replace: 0};
            updateStats();
            rebuildRail();
            if (showResult) setNotice("请输入要比对的内容", "error");
            return;
        }
        if (showResult) {
            setNotice("");
            autoNoticeShown = false;
        }
        rows = computeRows(leftText, rightText);
        stats = countStats(rows);
        filteredRows = filterRows(rows, filter);
        updateStats();
        rebuildRail();
        if (showResult) {
            setMode("result");
            scrollTop = 0;
            leftResult.scrollTop = 0;
            rightResult.scrollTop = 0;
            renderWindows();
        }
    }

    function applyFilter(nextFilter) {
        filter = nextFilter === "same" || nextFilter === "diff" ? nextFilter : "all";
        updateFilterButtons();
        if (!rows.length) {
            filteredRows = [];
            rebuildRail();
            return;
        }
        filteredRows = filterRows(rows, filter);
        rebuildRail();
        if (mode !== "result") setMode("result");
        scrollTop = 0;
        leftResult.scrollTop = 0;
        rightResult.scrollTop = 0;
        renderWindows();
    }

    /* ---------------- 文件读取 ---------------- */

    function loadSideFile(side, file) {
        if (!file) return;
        if (file.size > MAX_FILE_BYTES) {
            setNotice("文件不能超过 64MB", "error");
            return;
        }
        var reader = new FileReader();
        reader.onload = function () {
            var value = String(reader.result || "");
            if (side === "left") {
                leftText = value;
                leftInput.value = value;
                leftFileName.textContent = file.name || "已选择文件";
                leftFileName.title = file.name || "";
            } else {
                rightText = value;
                rightInput.value = value;
                rightFileName.textContent = file.name || "已选择文件";
                rightFileName.title = file.name || "";
            }
            updateGutter(side);
            setNotice("");
            autoNoticeShown = false;
            if (mode !== "edit") setMode("edit");
            scheduleAutoCompare();
        };
        reader.onerror = function () {
            setNotice("文件读取失败", "error");
        };
        reader.readAsText(file, "utf-8");
    }

    /* ---------------- 清空与事件绑定 ---------------- */

    function clearSide(side) {
        if (autoTimer) {
            clearTimeout(autoTimer);
            autoTimer = null;
        }
        if (side === "left") {
            leftText = "";
            leftInput.value = "";
            leftFileName.textContent = "未选择文件";
            leftFileName.title = "";
            leftFileInput.value = "";
            leftSpace.style.height = "0px";
            leftWindow.innerHTML = "";
            leftInput.scrollTop = 0;
        } else {
            rightText = "";
            rightInput.value = "";
            rightFileName.textContent = "未选择文件";
            rightFileName.title = "";
            rightFileInput.value = "";
            rightSpace.style.height = "0px";
            rightWindow.innerHTML = "";
            rightInput.scrollTop = 0;
        }
        updateGutter(side);
        autoNoticeShown = false;
        setNotice("");
        if (mode !== "edit") setMode("edit");
        if (!leftText && !rightText) {
            rows = [];
            filteredRows = [];
            stats = {equal: 0, insert: 0, delete: 0, replace: 0};
            filter = "all";
            updateFilterButtons();
            scrollTop = 0;
            leftResult.scrollTop = 0;
            rightResult.scrollTop = 0;
            updateStats();
            rebuildRail();
        } else {
            runCompare(false);
        }
        (side === "left" ? leftInput : rightInput).focus();
    }

    function bindDrop(pane, side) {
        pane.addEventListener("dragover", function (event) {
            event.preventDefault();
            pane.classList.add("drag-over");
        });
        pane.addEventListener("dragleave", function (event) {
            if (!pane.contains(event.relatedTarget)) pane.classList.remove("drag-over");
        });
        pane.addEventListener("drop", function (event) {
            event.preventDefault();
            pane.classList.remove("drag-over");
            var files = event.dataTransfer && event.dataTransfer.files;
            if (files && files.length) loadSideFile(side, files[0]);
        });
    }

    function bindShortcut(input) {
        input.addEventListener("keydown", function (event) {
            if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
                event.preventDefault();
                runCompare(true);
            }
        });
    }

    clearLeftBtn.addEventListener("click", function () { clearSide("left"); });
    clearRightBtn.addEventListener("click", function () { clearSide("right"); });
    runBtn.addEventListener("click", function () { runCompare(true); });
    editBtn.addEventListener("click", function () {
        setMode("edit");
        leftInput.focus();
    });
    filterBox.addEventListener("click", function (event) {
        var btn = event.target.closest ? event.target.closest(".tc-filter-btn") : null;
        if (!btn) return;
        applyFilter(btn.getAttribute("data-filter"));
    });
    leftInput.addEventListener("input", function () { handleEditInput("left"); });
    rightInput.addEventListener("input", function () { handleEditInput("right"); });
    leftInput.addEventListener("scroll", function () {
        leftGutter.style.transform = "translateY(" + (-leftInput.scrollTop) + "px)";
    });
    rightInput.addEventListener("scroll", function () {
        rightGutter.style.transform = "translateY(" + (-rightInput.scrollTop) + "px)";
    });
    bindShortcut(leftInput);
    bindShortcut(rightInput);
    leftFileInput.addEventListener("change", function () {
        var file = leftFileInput.files && leftFileInput.files[0];
        leftFileInput.value = "";
        loadSideFile("left", file);
    });
    rightFileInput.addEventListener("change", function () {
        var file = rightFileInput.files && rightFileInput.files[0];
        rightFileInput.value = "";
        loadSideFile("right", file);
    });
    bindDrop(leftPane, "left");
    bindDrop(rightPane, "right");

    leftResult.addEventListener("scroll", function () {
        var top = leftResult.scrollTop;
        if (top === scrollTop) return;
        scrollTop = top;
        rightResult.scrollTop = top;
        renderWindows();
    });
    rightResult.addEventListener("scroll", function () {
        var top = rightResult.scrollTop;
        if (top === scrollTop) return;
        scrollTop = top;
        leftResult.scrollTop = top;
        renderWindows();
    });
    rail.addEventListener("click", function (event) {
        if (!filteredRows.length) return;
        var rect = rail.getBoundingClientRect();
        var y = event.clientY - rect.top;
        if (y < 0) y = 0;
        if (y > rect.height) y = rect.height;
        var total = filteredRows.length;
        var target = Math.floor((y / Math.max(1, rect.height)) * total);
        if (target >= total) target = total - 1;
        if (railDiffIdx.length) {
            var best = 99999;
            var bestRow = target;
            for (var i = 0; i < railDiffIdx.length; i++) {
                var markY = (railDiffIdx[i] / total) * rect.height;
                var dist = Math.abs(markY - y);
                if (dist < best) {
                    best = dist;
                    bestRow = railDiffIdx[i];
                }
            }
            if (best <= 18) target = bestRow;
        }
        jumpToRow(target);
    });
    prevBtn.addEventListener("click", function (event) {
        event.stopPropagation();
        if (prevTarget !== null) jumpToRow(prevTarget);
    });
    nextBtn.addEventListener("click", function (event) {
        event.stopPropagation();
        if (nextTarget !== null) jumpToRow(nextTarget);
    });
    window.addEventListener("resize", function () {
        rebuildRail();
        if (mode === "result") renderWindows();
    });

    updateFilterButtons();
    updateGutter("left");
    updateGutter("right");
    updateStats();
    rebuildRail();
    setMode("edit");
})();
