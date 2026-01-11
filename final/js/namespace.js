// js/namespace.js
// Глобальный неймспейс (без ES-модулей), чтобы проект открывался напрямую через file://
(function (w) {
  w.EduQuiz = w.EduQuiz || {};
  w.EduQuiz.meta = {
    name: "EduQuiz",
    version: "1.1-noserver",
    builtAt: new Date().toISOString()
  };
})(window);
