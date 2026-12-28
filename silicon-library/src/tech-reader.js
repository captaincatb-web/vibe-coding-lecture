/* 기술 백과를 책처럼 쪽으로 나누어 읽는 화면.
   본문은 그대로 두고 여러 단(column)으로 흘려 한 쪽 또는 두 쪽씩 보여 준다. '이어서 보기'를 고르면 원래의 세로 화면이 된다. */
(function () {
  "use strict";
  var MODE = "siliconLibrary:techReader:v1", cleanup = null;
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; }
  function button(cls, text, label) { var b = el("button", cls, text); b.type = "button"; if (label) b.setAttribute("aria-label", label); return b; }
  function read(store, key) { try { return store.getItem(key); } catch (e) { return null; } }
  function write(store, key, value) { try { store.setItem(key, value); } catch (e) { /* 저장하지 못해도 읽을 수 있다 */ } }

  function mount(app, opt) {
    if (cleanup) { cleanup(); cleanup = null; }
    if (!opt || !window.CSS || !CSS.supports("column-width", "300px")) return;
    var crumb = app.querySelector(".crumb"), title = app.querySelector(".ttl"), nav = app.querySelector(".pnav");
    if (!crumb || !title) return;

    var bar = el("div", "tr-bar"), modes = el("div", "tr-modes"), paged = button("", "책으로 보기"), long = button("", "이어서 보기");
    modes.setAttribute("role", "group"); modes.setAttribute("aria-label", "읽는 방식");
    modes.append(paged, long); bar.append(modes);

    var book = el("section", "tr-book"), view = el("div", "tr-view"), flow = el("div", "tr-flow");
    book.setAttribute("aria-label", opt.title);
    var cover = el("header", "tr-cover");
    cover.style.setProperty("--tr-color", opt.color || "var(--g1)");
    title.classList.add("tr-title");
    cover.append(el("span", "tr-series", "기술 백과 · " + opt.series), title, el("p", "tr-lead", opt.lead), el("span", "tr-lib", "실리콘 서재"));
    var toc = el("nav", "tr-toc"); toc.setAttribute("aria-label", "차례"); toc.append(el("h3", "", "차례"));
    var list = el("ol", "tr-list"); toc.append(list);
    var node = crumb.nextSibling, rest = [];
    while (node) { var next = node.nextSibling; if (node !== nav) rest.push(node); node = next; }
    flow.append(cover, toc); rest.forEach(function (n) { flow.append(n); });
    view.append(flow); book.append(view);
    var foot = el("div", "tr-foot"), prev = button("btn", "‹ 앞쪽"), fwd = button("btn", "뒤쪽 ›"), mid = el("div", "tr-pos"), num = el("span", "", ""), slide = el("input", "tr-slide");
    var first = button("btn tr-first", "« 처음"), last = button("btn tr-last", "끝 »"), toToc = button("btn tr-totoc", "차례"), jump = el("form", "tr-jump"), want = el("input"), hop = el("button", "btn", "이동");
    slide.type = "range"; slide.min = "1"; slide.setAttribute("aria-label", "끌어서 쪽 이동");
    want.type = "text"; want.inputMode = "numeric"; want.maxLength = 4; want.autocomplete = "off"; want.placeholder = "쪽 번호"; want.setAttribute("aria-label", "이동할 쪽 번호");
    hop.type = "submit"; jump.append(want, hop); prev.classList.add("tr-prev"); fwd.classList.add("tr-next");
    num.setAttribute("aria-live", "polite"); mid.append(num, slide);
    foot.setAttribute("role", "group"); foot.setAttribute("aria-label", "쪽 이동");
    foot.append(first, prev, toToc, mid, jump, fwd, last); book.append(foot);
    crumb.after(bar, book);

    var heads = Array.prototype.filter.call(flow.querySelectorAll(".tsec > h3, .nt-l > h3, .txc, .deepbox > h2, .concept-reading, .reading-guide"), function (h) { return h.offsetParent !== null || true; }).map(function (h) {
      var label = /^H\d$/.test(h.tagName) ? h : h.querySelector("h2, h3, h4");
      if (!label) return h.classList.contains("txc") ? { at: h, text: "무엇이고 어떻게 작동하나" } : null;
      var copy = label.cloneNode(true); copy.querySelectorAll(".lv").forEach(function (x) { x.remove(); });
      return { at: h, text: copy.textContent.replace(/\s+/g, " ").trim(), sub: !!h.closest(".deepbox") && h.tagName === "H3" };
    }).filter(Boolean);
    /* 부가 있는 책은 차례 앞쪽에 전체 구성을, 차례 안에는 부 제목을 넣는다 */
    var parts = flow.querySelector(".nt-parts");
    if (parts) {
      toc.classList.add("has-parts"); toc.prepend(parts);
      parts.querySelectorAll("[data-goto]").forEach(function (b) {
        b.onclick = function () { var h = heads.filter(function (x) { return x.id === b.dataset.goto; })[0]; if (on) { go(pageOf(h.at)); view.focus({ preventScroll: true }); } else h.at.scrollIntoView({ block: "start" }); };
      });
    }
    heads.forEach(function (h) {
      var chapter = h.at.closest("[data-chapter]"), mark = parts && chapter && parts.querySelector('[data-goto="' + (h.id = chapter.dataset.chapter) + '"]');
      if (mark) list.append(el("li", "tr-part", mark.dataset.part));
      var li = el("li", h.sub ? "sub" : ""), b = button("", ""); h.no = el("span", "tr-no");
      b.append(el("span", "tr-name", h.text), h.no); li.append(b); list.append(li);
      b.onclick = function () {
        if (on) { go(pageOf(h.at)); view.focus({ preventScroll: true }); }
        else h.at.scrollIntoView({ block: "start" });
      };
    });

    toc.classList.toggle("is-long", !parts && heads.length > 13);
    var on = read(localStorage, MODE) !== "scroll", at = 0, pin = null, total = 1, per = 1, step = 1, posKey = "siliconLibrary:techPage:" + opt.key, share = Number(read(sessionStorage, posKey)) || 0;
    view.tabIndex = 0; view.setAttribute("role", "group"); view.setAttribute("aria-label", "본문. 왼쪽과 오른쪽 화살표 키로 쪽을 넘기고 Home과 End 키로 처음과 끝에 갑니다");
    function pageOf(n) { return Math.max(0, Math.min(total - 1, Math.floor((n.getBoundingClientRect().left - flow.getBoundingClientRect().left + 2) / step))); }
    function paint() {
      flow.style.transform = on ? "translateX(" + (-at * step) + "px)" : "";
      first.disabled = prev.disabled = at === 0; last.disabled = fwd.disabled = at >= total - 1;
      num.textContent = per === 2 ? (at * 2 + 1) + "–" + (at * 2 + 2) + " / " + total * 2 + "쪽" : (at + 1) + " / " + total + "쪽";
      slide.max = String(total); slide.value = String(at + 1); slide.setAttribute("aria-valuetext", num.textContent);
      first.textContent = per === 2 ? "« 처음·차례" : "« 처음";
    }
    function go(p, move) {
      p = Math.max(0, Math.min(total - 1, p)); pin = null;
      if (p === at) return;
      var dir = p > at ? "fwd" : "back"; at = p; share = at / total; write(sessionStorage, posKey, String(share)); paint();
      if (move !== false) { view.classList.remove("fwd", "back"); void view.offsetWidth; view.classList.add(dir); }
    }
    /* 표와 계산기는 두 쪽 보기에서 왼쪽으로, 한 쪽 보기와 이어서 보기에서는 글 뒤로 */
    function place(left) {
      flow.querySelectorAll(".nt-part").forEach(function (p) {
        p.classList.remove("fit1", "fit2", "fit3");
        var s = p.querySelector(".nt-side"), to = p.querySelector(left ? ".nt-l" : ".nt-body");
        if (s && s.parentNode !== to) to.append(s);
      });
    }
    function layout() {
      book.classList.toggle("is-paged", on); app.classList.toggle("tr-paged", on);
      paged.setAttribute("aria-pressed", String(on)); long.setAttribute("aria-pressed", String(!on));
      foot.hidden = !on;
      flow.style.transform = "";
      flow.style.width = "";
      if (!on) { flow.querySelectorAll(".tr-blank").forEach(function (b) { b.remove(); }); place(false); heads.forEach(function (h) { h.no.textContent = ""; }); return; }
      /* 소수점 폭이 쌓이면 뒤쪽에서 글자가 잘리므로 짝수 정수로 맞춘다 */
      var width = Math.floor(view.getBoundingClientRect().width / 2) * 2, gap = 0;
      per = width >= 860 ? 2 : 1;
      book.classList.toggle("is-spread", per === 2);
      gap = per === 2 ? 72 : 40;
      flow.style.width = width + "px";
      flow.style.columnGap = gap + "px"; flow.style.columnWidth = Math.floor((width - (per - 1) * gap) / per) + "px";
      step = width + gap;
      flow.style.setProperty("--tr-h", view.clientHeight + "px");
      /* 두 쪽 보기의 기준: 왼쪽은 제목과 그림과 표, 오른쪽은 글. 넘치는 펼침면만 글자를 조금 줄인다 */
      flow.querySelectorAll(".tr-blank").forEach(function (b) { b.remove(); });
      place(per === 2);
      if (per === 2) {
        var col = (width - gap) / 2, parts = Array.prototype.slice.call(flow.querySelectorAll(".nt-part"));
        ["fit1", "fit2", "fit3"].forEach(function (c, i, list) {
          parts = parts.filter(function (p) { return Array.prototype.some.call(p.children, function (n) { return n.getBoundingClientRect().width > col + 4; }); });
          parts.forEach(function (p) { p.classList.remove(list[i - 1]); p.classList.add(c); });
        });
        /* 그래도 넘치면 빈 쪽을 넣어 왼쪽과 오른쪽이 바뀌지 않게 한다 */
        flow.querySelectorAll(".nt-l, .nt-body, .nt-end").forEach(function (n) {
          var k = Math.floor((n.getBoundingClientRect().left - flow.getBoundingClientRect().left + 2) / (step / 2));
          if (k % 2 !== (n.classList.contains("nt-body") ? 1 : 0)) n.before(el("div", "tr-blank"));
        });
      }
      total = Math.max(1, Math.ceil((flow.scrollWidth + gap - 4) / step));
      heads.forEach(function (h) { var r = h.at.getBoundingClientRect().left - flow.getBoundingClientRect().left; h.no.textContent = String(Math.floor((r + 2) / (step / per)) + 1); });
      at = Math.max(0, Math.min(total - 1, Math.round(share * total))); paint();
      /* 실험에서 돌아온 장은 글꼴이 들어와 쪽이 다시 나뉘어도 놓치지 않는다 */
      if (pin) { at = pageOf(pin); share = at / total; write(sessionStorage, posKey, String(share)); paint(); }
    }
    function setMode(next) { on = next; write(localStorage, MODE, on ? "book" : "scroll"); layout(); }
    paged.onclick = function () { setMode(true); }; long.onclick = function () { setMode(false); };
    prev.onclick = function () { go(at - 1); }; fwd.onclick = function () { go(at + 1); };
    first.onclick = function () { go(0); }; last.onclick = function () { go(total - 1); };
    toToc.onclick = function () { go(pageOf(toc)); };
    slide.oninput = function () { go(Number(slide.value) - 1, false); };
    /* 두 쪽 보기에서는 입력한 쪽이 들어 있는 펼침면으로 간다. 범위를 넘으면 첫 쪽이나 마지막 쪽으로 간다 */
    jump.onsubmit = function (e) {
      e.preventDefault();
      var n = parseInt(want.value.replace(/[^0-9]/g, ""), 10);
      want.value = "";
      if (isNaN(n)) { want.focus(); return; }
      go(Math.floor((n - 1) / per)); want.blur();
    };
    function key(e) {
      if (!on || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || /input|select|textarea/i.test(e.target.tagName)) return;
      if (e.key === "ArrowRight" || e.key === "PageDown") { e.preventDefault(); go(at + 1); }
      else if (e.key === "ArrowLeft" || e.key === "PageUp") { e.preventDefault(); go(at - 1); }
      else if (e.key === "Home") { e.preventDefault(); go(0); }
      else if (e.key === "End") { e.preventDefault(); go(total - 1); }
    }
    document.addEventListener("keydown", key);
    /* 탭 키로 다른 쪽의 링크에 닿으면 그 쪽으로 넘긴다 */
    flow.addEventListener("focusin", function (e) { if (on) { view.scrollLeft = 0; go(pageOf(e.target), false); } });
    var sx = null, sy = 0;
    view.addEventListener("touchstart", function (e) { sx = e.touches.length === 1 && !e.target.closest("input") ? e.touches[0].clientX : null; sy = e.touches[0].clientY; }, { passive: true });
    view.addEventListener("touchend", function (e) {
      if (!on || sx === null) return;
      var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; sx = null;
      if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.4) go(at + (dx < 0 ? 1 : -1));
    }, { passive: true });
    /* 그림이 들어오면 쪽 나눔이 바뀌므로 다시 계산한다 */
    var imgTimer = 0;
    flow.addEventListener("load", function () { clearTimeout(imgTimer); imgTimer = setTimeout(function () { if (on && book.isConnected) layout(); }, 60); }, true);
    flow.addEventListener("toggle", function () { if (on) layout(); }, true);
    var lastWidth = 0, ro = new ResizeObserver(function () { var w = book.clientWidth; if (w && w !== lastWidth) { lastWidth = w; layout(); } });
    ro.observe(book);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (book.isConnected) layout(); });
    pin = opt.at ? flow.querySelector('[data-chapter="' + opt.at + '"] h3') : null;
    layout();
    if (pin && !on) { var spot = pin; setTimeout(function () { if (spot.isConnected && !on) spot.scrollIntoView({ block: "start" }); }, 0); }
    cleanup = function () { document.removeEventListener("keydown", key); ro.disconnect(); app.classList.remove("tr-paged"); };
  }
  window.SiliconTechReader = { mount: mount };
})();
