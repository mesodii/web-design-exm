// js/utils/format.js
(function (w) {
  "use strict";

  const EduQuiz = (w.EduQuiz = w.EduQuiz || {});
  const format = (EduQuiz.format = EduQuiz.format || {});

  format.formatTime = function formatTime(sec) {
    const s = Math.max(0, Math.floor(sec));
    const mm = String(Math.floor(s / 60)).padStart(2, "0");
    const ss = String(s % 60).padStart(2, "0");
    return `${mm}:${ss}`;
  };

  format.formatDateTime = function formatDateTime(ts) {
    const d = new Date(ts);
    const pad = (n) => String(n).padStart(2, "0");
    return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };

  format.clamp = function clamp(n, min, max) {
    return Math.max(min, Math.min(max, n));
  };

  format.gradeLabel = function gradeLabel(percent) {
    if (percent >= 90) return { label: "Отлично", tone: "good" };
    if (percent >= 75) return { label: "Хорошо", tone: "good" };
    if (percent >= 60) return { label: "Удовлетворительно", tone: "warn" };
    return { label: "Нужно подтянуть", tone: "bad" };
  };
})(window);
