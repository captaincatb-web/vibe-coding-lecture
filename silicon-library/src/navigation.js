(function () {
  "use strict";
  const themeKey = "sobujang:theme";
  const root = document.documentElement;
  const systemTheme = matchMedia("(prefers-color-scheme: dark)");
  const validTheme = (value) => value === "dark" || value === "light";

  function restoreTheme() {
    try {
      const theme = localStorage.getItem(themeKey);
      if (validTheme(theme)) root.dataset.theme = theme;
      else delete root.dataset.theme;
    } catch (error) { /* Storage may be unavailable. */ }
  }

  restoreTheme();
  try {
    const legacy = localStorage.getItem("siliconLibrary:theme:v1");
    if (!root.dataset.theme && validTheme(legacy)) {
      root.dataset.theme = legacy;
      localStorage.setItem(themeKey, legacy);
    }
  } catch (error) { /* Keep the in-memory setting. */ }

  document.addEventListener("DOMContentLoaded", function () {
    const header = document.querySelector(".site-head");
    const side = document.getElementById("library-nav");
    const themeToggle = header.querySelector("[data-theme-toggle]");
    const main = document.getElementById("app");
    const links = [...side.querySelectorAll('a[href^="#"]'), ...header.querySelectorAll('.site-subnav a[href^="#"]')];
    const menus = header.querySelectorAll(".site-menu-section details");
    let moveToContent = false;
    // 왼쪽 메뉴 접기·펼치기: 같은 주소(github.io)의 소부장 정보·뉴스레터와 상태를 함께 기억한다
    const sideKey = "sobujang:side-collapsed", sideToggle = side.querySelector(".side-toggle");
    function setSide(collapsed) {
      root.classList.toggle("side-collapsed", collapsed);
      if (!sideToggle) return;
      sideToggle.setAttribute("aria-expanded", String(!collapsed));
      sideToggle.setAttribute("aria-label", collapsed ? "왼쪽 메뉴 펼치기" : "왼쪽 메뉴 접기");
      sideToggle.title = sideToggle.getAttribute("aria-label");
      sideToggle.textContent = collapsed ? "»" : "«";
    }
    // 손잡이를 메뉴 오른쪽 가장자리, 화면 세로 가운데에 붙인다
    function placeSide() {
      if (!sideToggle) return;
      const r = side.getBoundingClientRect();
      sideToggle.style.left = Math.round(r.left + r.width - 1) + "px";
    }
    window.addEventListener("resize", placeSide);
    try { setSide(localStorage.getItem(sideKey) === "1"); } catch (error) { setSide(false); }
    placeSide();
    if (sideToggle) sideToggle.addEventListener("click", function () {
      const next = !root.classList.contains("side-collapsed");
      setSide(next);
      placeSide();
      try { localStorage.setItem(sideKey, next ? "1" : "0"); } catch (error) { /* Keep the in-memory setting. */ }
    });

    function paintTheme() {
      const dark = (root.dataset.theme || (systemTheme.matches ? "dark" : "light")) === "dark";
      themeToggle.setAttribute("aria-pressed", String(dark));
      themeToggle.title = dark ? "밝은 화면으로 전환" : "어두운 화면으로 전환";
      themeToggle.firstElementChild.textContent = dark ? "☀" : "☾";
    }
    function syncTheme() {
      restoreTheme();
      paintTheme();
    }
    themeToggle.addEventListener("click", function () {
      const next = themeToggle.getAttribute("aria-pressed") === "true" ? "light" : "dark";
      root.dataset.theme = next;
      try { localStorage.setItem(themeKey, next); } catch (error) { /* Keep the in-memory setting. */ }
      paintTheme();
    });
    window.addEventListener("storage", function (event) {
      if (event.key === themeKey || event.key === null) syncTheme();
    });
    window.addEventListener("pageshow", function (event) {
      if (event.persisted) syncTheme();
    });
    systemTheme.addEventListener("change", paintTheme);
    paintTheme();

    function closeMenus(except) {
      for (const d of menus) if (d !== except) d.open = false;
    }
    function focusContent() {
      main.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
    function updateCurrent() {
      const route = location.hash.split("?")[0] || "#";
      let parent = route;
      if (/^#b\d+$/.test(route)) parent = "#";
      else if (route === "#textbook") parent = "#textbooks";
      else if (/^#[gtx]-/.test(route)) parent = "#tech";

      for (const link of links) {
        if (link.getAttribute("href") === parent) link.setAttribute("aria-current", route === parent ? "page" : "location");
        else link.removeAttribute("aria-current");
      }
    }
    updateCurrent();
    window.addEventListener("hashchange", function () {
      closeMenus();
      updateCurrent();
      if (moveToContent) focusContent();
      moveToContent = false;
    });
    for (const d of menus) d.addEventListener("toggle", function () { if (d.open) closeMenus(d); });
    function onLink(event) {
      const link = event.target.closest('a[href^="#"]');
      if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (link.getAttribute("href") === (location.hash || "#")) {
        event.preventDefault();
        closeMenus();
        focusContent();
      } else {
        moveToContent = true;
      }
    }
    header.addEventListener("click", onLink);
    side.addEventListener("click", onLink);
    document.addEventListener("click", function (event) {
      if (!event.target.closest(".site-menu-section")) closeMenus();
    });
    document.addEventListener("keydown", function (event) {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      const open = [...menus].find((d) => d.open);
      if (open) {
        event.preventDefault();
        open.open = false;
        open.querySelector("summary").focus();
      }
    }, true);
  });
})();
