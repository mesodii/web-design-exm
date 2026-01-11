// js/utils/storage.js
(function (w) {
  "use strict";

  const EduQuiz = (w.EduQuiz = w.EduQuiz || {});
  const storage = (EduQuiz.storage = EduQuiz.storage || {});

  const KEY = "eduquiz_v1";

  function readRaw() {
    try {
      const raw = localStorage.getItem(KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function writeRaw(data) {
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch {
      // В некоторых режимах браузера (и иногда при file:// в Safari) LocalStorage может быть запрещён.
      // Проект продолжит работать, просто без сохранения.
    }
  }

  storage.getStore = function getStore() {
    const data = readRaw();
    if (data && typeof data === "object") return data;

    const fresh = {
      schema: 1,
      theme: "auto", // auto | dark | light
      attempts: [], // завершённые попытки
      inProgress: null // снимок незавершённой попытки
    };
    writeRaw(fresh);
    return fresh;
  };

  storage.setThemePreference = function setThemePreference(theme) {
    const s = storage.getStore();
    s.theme = theme;
    writeRaw(s);
  };

  storage.getThemePreference = function getThemePreference() {
    return storage.getStore().theme || "auto";
  };

  storage.saveInProgress = function saveInProgress(snapshot) {
    const s = storage.getStore();
    s.inProgress = snapshot;
    writeRaw(s);
  };

  storage.loadInProgress = function loadInProgress() {
    return storage.getStore().inProgress;
  };

  storage.clearInProgress = function clearInProgress() {
    const s = storage.getStore();
    s.inProgress = null;
    writeRaw(s);
  };

  storage.addAttempt = function addAttempt(attempt) {
    const s = storage.getStore();
    s.attempts.unshift(attempt); // newest first

    // Держим историю ограниченной, чтобы не разрасталась
    if (s.attempts.length > 60) s.attempts.length = 60;
    writeRaw(s);
  };

  storage.getAttempts = function getAttempts() {
    return storage.getStore().attempts || [];
  };

  storage.clearAttempts = function clearAttempts() {
    const s = storage.getStore();
    s.attempts = [];
    writeRaw(s);
  };

  storage.getBestAttempt = function getBestAttempt(testId) {
    const a = storage.getAttempts().filter((x) => x.testId === testId);
    if (!a.length) return null;
    return a.reduce((best, cur) => (cur.percent > best.percent ? cur : best), a[0]);
  };
})(window);
