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
    const header = document.querySelector(".library-header");
    const menu = header.querySelector(".library-menu");
    const nav = document.getElementById(menu.getAttribute("aria-controls"));
    const sections = nav.querySelector("details");
    const summary = sections.querySelector("summary");
    const themeToggle = header.querySelector("[data-theme-toggle]");
    const mobile = matchMedia("(max-width: 860px)");
    const main = document.getElementById("app");
    const links = nav.querySelectorAll('a[href^="#"]');
    let moveToContent = false;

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

    function setMenu(open) {
      header.classList.toggle("menu-open", open);
      menu.setAttribute("aria-expanded", String(open));
      if (!open) sections.open = false;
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
      sections.classList.toggle("is-current", !!sections.querySelector("[aria-current]"));
    }
    updateCurrent();
    window.addEventListener("hashchange", function () {
      setMenu(false);
      updateCurrent();
      if (moveToContent) focusContent();
      moveToContent = false;
    });
    menu.addEventListener("click", () => setMenu(menu.getAttribute("aria-expanded") !== "true"));
    mobile.addEventListener("change", function () {
      if (!mobile.matches && document.activeElement === menu) header.querySelector(".library-brand").focus();
      else if (mobile.matches && nav.contains(document.activeElement)) menu.focus();
      setMenu(false);
    });
    header.addEventListener("click", function (event) {
      const link = event.target.closest('a[href^="#"]');
      if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

      if (link.getAttribute("href") === (location.hash || "#")) {
        event.preventDefault();
        setMenu(false);
        focusContent();
      } else {
        moveToContent = true;
      }
    });
    document.addEventListener("click", function (event) {
      if (!header.contains(event.target)) setMenu(false);
      else if (!nav.contains(event.target) && event.target.closest(".library-menu") !== menu) sections.open = false;
    });
    document.addEventListener("keydown", function (event) {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      if (sections.open) {
        event.preventDefault();
        sections.open = false;
        summary.focus();
      } else if (menu.getAttribute("aria-expanded") === "true") {
        event.preventDefault();
        setMenu(false);
        menu.focus();
      }
    }, true);
  });
})();
