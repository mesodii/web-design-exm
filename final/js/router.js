// js/router.js
(function (w) {
  "use strict";

  const EduQuiz = (w.EduQuiz = w.EduQuiz || {});
  const router = (EduQuiz.router = EduQuiz.router || {});

  router.parseRoute = function parseRoute(hash) {
    const h = (hash || "#/").replace(/^#/, "");
    const [pathPart, queryPart] = h.split("?");
    const path = pathPart || "/";
    const query = new URLSearchParams(queryPart || "");
    return { path, query };
  };

  router.navigate = function navigate(to) {
    location.hash = to;
  };

  router.mountRouter = function mountRouter(appEl) {
    async function render() {
      const { path, query } = router.parseRoute(location.hash);

      try {
        if (path === "/" || path === "") await EduQuiz.views.renderHome(appEl);
        else if (path === "/quiz") await EduQuiz.views.renderQuiz(appEl, query);
        else if (path === "/result") await EduQuiz.views.renderResult(appEl, query);
        else if (path === "/history") await EduQuiz.views.renderHistory(appEl);
        else {
          appEl.innerHTML = `
            <div class="container">
              <div class="card">
                <h1>Страница не найдена</h1>
                <p class="muted">Похоже, такого маршрута нет.</p>
                <div class="btn-row">
                  <a class="btn btn-primary" href="#/">На главную</a>
                </div>
              </div>
            </div>
          `;
        }
      } finally {
        EduQuiz.dom?.focusMain?.();
      }
    }

    w.addEventListener("hashchange", render);
    render();
  };
})(window);
