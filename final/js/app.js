// js/app.js
(function (w) {
  "use strict";

  const EduQuiz = (w.EduQuiz = w.EduQuiz || {});
  const dom = EduQuiz.dom;
  const storage = EduQuiz.storage;

  function applyTheme(pref) {
    const root = document.documentElement;
    const prefersDark = w.matchMedia && w.matchMedia("(prefers-color-scheme: dark)").matches;

    let theme = pref;
    if (pref === "auto") {
      theme = prefersDark ? "dark" : "light";
    }

    root.dataset.theme = theme;
  }

  function cycleTheme(current) {
    // auto -> dark -> light -> auto
    if (current === "auto") return "dark";
    if (current === "dark") return "light";
    return "auto";
  }

  function setupThemeButton() {
    const btn = dom.qs("#themeBtn");
    if (!btn) return;

    let pref = storage.getThemePreference();
    applyTheme(pref);

    btn.addEventListener("click", () => {
      pref = cycleTheme(pref);
      storage.setThemePreference(pref);
      applyTheme(pref);
      EduQuiz.toast?.("Тема обновлена", `Режим: ${pref}`);
    });

    // react to system changes in auto mode
    if (w.matchMedia) {
      w.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
        const p = storage.getThemePreference();
        if (p === "auto") applyTheme(p);
      });
    }
  }

  function setupServiceWorker() {
    // Service Worker недоступен при открытии через file:// — это нормально.
    // Если проект запустят через http(s) (например, на хостинге), кеширование заработает автоматически.
    if (!("serviceWorker" in navigator)) return;
    if (location.protocol !== "http:" && location.protocol !== "https:") return;

    w.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    });
  }

  setupThemeButton();
  setupServiceWorker();

  EduQuiz.router.mountRouter(dom.qs("#app"));
})(window);
