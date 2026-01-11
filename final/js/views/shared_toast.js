// js/views/shared_toast.js
(function (w) {
  "use strict";

  const EduQuiz = (w.EduQuiz = w.EduQuiz || {});
  const dom = EduQuiz.dom;

  EduQuiz.toast = function toast(title, body = "", timeoutMs = 3200) {
    const region = dom?.qs?.("#toastRegion");
    if (!region) return;

    const node = dom.el("div", { class: "toast", role: "status" },
      dom.el("p", {}, title),
      body ? dom.el("p", { class: "muted" }, body) : null
    );

    region.append(node);
    const t = setTimeout(() => {
      node.remove();
      clearTimeout(t);
    }, timeoutMs);
  };
})(window);
