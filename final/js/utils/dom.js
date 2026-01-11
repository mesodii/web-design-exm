// js/utils/dom.js
(function (w) {
  "use strict";

  const EduQuiz = (w.EduQuiz = w.EduQuiz || {});
  const dom = (EduQuiz.dom = EduQuiz.dom || {});

  dom.qs = function qs(sel, root = document) {
    return root.querySelector(sel);
  };

  dom.qsa = function qsa(sel, root = document) {
    return Array.from(root.querySelectorAll(sel));
  };

  dom.el = function el(tag, attrs = {}, ...children) {
    const node = document.createElement(tag);

    for (const [k, v] of Object.entries(attrs || {})) {
      if (k === "class") node.className = v;
      else if (k === "dataset") Object.assign(node.dataset, v);
      else if (k.startsWith("on") && typeof v === "function") node.addEventListener(k.slice(2), v);
      else if (k === "html") node.innerHTML = v;
      else if (v === false || v === null || v === undefined) continue;
      else node.setAttribute(k, String(v));
    }

    for (const child of children) {
      if (child === null || child === undefined) continue;
      node.append(child.nodeType ? child : document.createTextNode(String(child)));
    }

    return node;
  };

  dom.clear = function clear(node) {
    while (node.firstChild) node.removeChild(node.firstChild);
  };

  dom.focusMain = function focusMain() {
    const app = dom.qs("#app");
    if (app) app.focus({ preventScroll: true });
  };

  dom.safeId = function safeId(prefix = "id") {
    const rnd = (w.crypto?.getRandomValues?.(new Uint32Array(2)) || [Math.random() * 1e9, Math.random() * 1e9])
      .map((n) => Number(n).toString(16))
      .join("");
    return `${prefix}-${Date.now().toString(16)}-${rnd}`;
  };
})(window);
