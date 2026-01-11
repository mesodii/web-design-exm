// js/views/history.js
(function (w) {
  "use strict";

  const EduQuiz = (w.EduQuiz = w.EduQuiz || {});
  const dom = EduQuiz.dom;
  const format = EduQuiz.format;
  const storage = EduQuiz.storage;

  EduQuiz.views = EduQuiz.views || {};

  EduQuiz.views.renderHistory = async function renderHistory(app) {
    dom.clear(app);

    const attempts = storage.getAttempts();

    const card = dom.el("section", { class: "card" },
      dom.el("h1", {}, "История попыток"),
      dom.el("p", { class: "muted" },
        "Здесь сохраняются последние попытки (до 60). ",
        "Это демонстрирует работу с данными и состоянием."
      ),
      dom.el("div", { class: "btn-row" },
        dom.el("a", { class: "btn btn-primary", href: "#/" }, "На главную"),
        dom.el("button", { class: "btn btn-danger", type: "button", disabled: attempts.length ? null : "disabled" }, "Очистить историю")
      )
    );

    const clearBtn = card.querySelector(".btn-danger");
    clearBtn.addEventListener("click", () => {
      const ok = confirm("Точно очистить всю историю попыток?");
      if (!ok) return;
      storage.clearAttempts();
      location.hash = "#/history"; // rerender
    });

    if (!attempts.length) {
      card.append(dom.el("div", { class: "hr" }),
        dom.el("p", { class: "muted" }, "Пока нет завершённых попыток.")
      );
    } else {
      const table = dom.el("table", { class: "table", style: "margin-top: 14px;" },
        dom.el("thead", {},
          dom.el("tr", {},
            dom.el("th", {}, "Когда"),
            dom.el("th", {}, "Тест"),
            dom.el("th", {}, "Результат"),
            dom.el("th", {}, "Время"),
            dom.el("th", {}, "Действие")
          )
        )
      );

      const tbody = dom.el("tbody", {});
      attempts.forEach((a) => {
        tbody.append(
          dom.el("tr", {},
            dom.el("td", {}, format.formatDateTime(a.finishedAt)),
            dom.el("td", {}, a.testId),
            dom.el("td", {}, `${a.percent}% (${a.score}/${a.total})`, " ", a.passed ? dom.el("span", { class: "good" }, "✓") : dom.el("span", { class: "bad" }, "✗")),
            dom.el("td", {}, format.formatTime(a.durationSec)),
            dom.el("td", {}, dom.el("a", { class: "btn", href: `#/result?attempt=${encodeURIComponent(a.id)}` }, "Открыть"))
          )
        );
      });

      table.append(tbody);
      card.append(dom.el("div", { class: "hr" }), table);
    }

    app.append(dom.el("div", { class: "container" }, card));
  };
})(window);
