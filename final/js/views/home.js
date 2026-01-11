// js/views/home.js
(function (w) {
  "use strict";

  const EduQuiz = (w.EduQuiz = w.EduQuiz || {});
  const dom = EduQuiz.dom;
  const format = EduQuiz.format;
  const storage = EduQuiz.storage;
  const data = EduQuiz.data;

  EduQuiz.views = EduQuiz.views || {};

  EduQuiz.views.renderHome = async function renderHome(app) {
    dom.clear(app);

    const attempts = storage.getAttempts();
    const inProgress = storage.loadInProgress();

    const left = dom.el("section", { class: "card col-8" },
      dom.el("h1", {}, "Выберите тест"),
      dom.el("p", { class: "muted" },
        "Вы можете пройти тест с таймером, посмотреть прогресс, а затем увидеть разбор ошибок. ",
        "Результаты сохраняются в LocalStorage."
      ),
      dom.el("div", { class: "hr" }),
      dom.el("div", { class: "grid", style: "grid-template-columns: repeat(12, 1fr);" },
        ...data.TESTS.map((test) => {
          const best = storage.getBestAttempt(test.id);
          const bestText = best ? `${best.percent}% (${best.score}/${best.total})` : "—";
          const resume = inProgress && inProgress.testId === test.id;

          return dom.el("article", { class: "card", style: "grid-column: span 12;" },
            dom.el("h2", {}, test.title),
            dom.el("p", { class: "muted" }, test.description),
            dom.el("div", { class: "badge-row" },
              dom.el("span", { class: "badge" }, "⏱️ ", dom.el("strong", {}, `${Math.round(test.timeLimitSec / 60)} мин`), " лимит"),
              dom.el("span", { class: "badge" }, "🧩 ", dom.el("strong", {}, `${test.questions.length}`), " вопросов"),
              dom.el("span", { class: "badge" }, "🏁 ", dom.el("strong", {}, `${test.passPercent}%`), " порог"),
              dom.el("span", { class: "badge" }, "⭐ ", dom.el("strong", {}, bestText), " лучший")
            ),
            dom.el("div", { class: "btn-row" },
              dom.el("a", { class: "btn btn-primary", href: `#/quiz?test=${encodeURIComponent(test.id)}` }, "Начать"),
              resume ? dom.el("a", { class: "btn", href: `#/quiz?test=${encodeURIComponent(test.id)}&resume=1` }, "Продолжить") : null,
              dom.el("a", { class: "btn btn-ghost", href: "#/history" }, "История")
            )
          );
        })
      )
    );

    const right = dom.el("aside", { class: "card col-4" },
      dom.el("h2", {}, "Подсказки"),
      dom.el("p", { class: "muted" },
        "Управление с клавиатуры: ",
        dom.el("span", { class: "kbd" }, "Tab"),
        " для навигации, ",
        dom.el("span", { class: "kbd" }, "Enter"),
        " для выбора."
      ),
      dom.el("div", { class: "hr" }),
      dom.el("h3", {}, "Последняя активность"),
      attempts.length
        ? dom.el("div", {},
            dom.el("p", { class: "muted" }, "Последняя попытка:"),
            dom.el("p", {},
              dom.el("strong", {}, attempts[0].testId),
              " • ",
              `${attempts[0].percent}% (${attempts[0].score}/${attempts[0].total})`,
              " • ",
              format.formatDateTime(attempts[0].finishedAt)
            )
          )
        : dom.el("p", { class: "muted" }, "Пока нет завершённых попыток."),
      inProgress
        ? dom.el("div", {},
            dom.el("div", { class: "hr" }),
            dom.el("h3", {}, "Есть незавершённый тест"),
            dom.el("p", { class: "muted" }, "Вы можете продолжить с места, где остановились."),
            dom.el("div", { class: "btn-row" },
              dom.el("a", { class: "btn", href: `#/quiz?test=${encodeURIComponent(inProgress.testId)}&resume=1` }, "Продолжить")
            )
          )
        : null
    );

    const wrapper = dom.el("div", { class: "container" },
      dom.el("div", { class: "grid" }, left, right)
    );

    app.append(wrapper);
  };
})(window);
