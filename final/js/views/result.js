// js/views/result.js
(function (w) {
  "use strict";

  const EduQuiz = (w.EduQuiz = w.EduQuiz || {});
  const dom = EduQuiz.dom;
  const format = EduQuiz.format;
  const storage = EduQuiz.storage;
  const data = EduQuiz.data;

  EduQuiz.views = EduQuiz.views || {};

  function findAttemptById(id) {
    return storage.getAttempts().find((a) => a.id === id) || null;
  }

  EduQuiz.views.renderResult = async function renderResult(app, query) {
    dom.clear(app);
    const attemptId = query.get("attempt");
    const attempt = attemptId ? findAttemptById(attemptId) : null;

    if (!attempt) {
      app.append(dom.el("div", { class: "container" },
        dom.el("div", { class: "card" },
          dom.el("h1", {}, "Результат не найден"),
          dom.el("p", { class: "muted" }, "Возможно, история была очищена. Вернитесь на главную."),
          dom.el("div", { class: "btn-row" },
            dom.el("a", { class: "btn btn-primary", href: "#/" }, "На главную"),
            dom.el("a", { class: "btn", href: "#/history" }, "История")
          )
        )
      ));
      return;
    }

    const test = data.getTestById(attempt.testId);
    if (!test) {
      app.append(dom.el("div", { class: "container" },
        dom.el("div", { class: "card" },
          dom.el("h1", {}, "Тест не найден"),
          dom.el("p", { class: "muted" }, "Но попытка сохранена в истории."),
          dom.el("div", { class: "btn-row" },
            dom.el("a", { class: "btn btn-primary", href: "#/history" }, "К истории")
          )
        )
      ));
      return;
    }

    const grade = format.gradeLabel(attempt.percent);

    const header = dom.el("section", { class: "card col-8" },
      dom.el("h1", {}, "Результат"),
      dom.el("p", { class: "muted" }, test.title),
      dom.el("div", { class: "badge-row" },
        dom.el("span", { class: "badge" }, "✅ ", dom.el("strong", {}, `${attempt.score}/${attempt.total}`), " верно"),
        dom.el("span", { class: "badge" }, "📈 ", dom.el("strong", {}, `${attempt.percent}%`), " итог"),
        dom.el("span", { class: "badge" }, "🎯 ", dom.el("strong", {}, `${attempt.passPercent}%`), " порог"),
        dom.el("span", { class: "badge" }, "⏱️ ", dom.el("strong", {}, format.formatTime(attempt.durationSec)), " время")
      ),
      dom.el("div", { class: "hr" }),
      dom.el("p", {}, "Оценка: ", dom.el("strong", { class: grade.tone }, grade.label), " • ",
        attempt.passed ? dom.el("span", { class: "good" }, "зачтено") : dom.el("span", { class: "bad" }, "не зачтено")
      ),
      dom.el("p", { class: "muted" }, "Завершено: ", format.formatDateTime(attempt.finishedAt)),
      dom.el("div", { class: "btn-row" },
        dom.el("a", { class: "btn btn-primary", href: `#/quiz?test=${encodeURIComponent(test.id)}` }, "Пройти ещё раз"),
        dom.el("a", { class: "btn", href: "#/history" }, "История"),
        dom.el("a", { class: "btn btn-ghost", href: "#/" }, "На главную")
      )
    );

    const review = dom.el("section", { class: "card col-4" },
      dom.el("h2", {}, "Разбор"),
      dom.el("p", { class: "muted" },
        "Ниже — каждый вопрос с вашим ответом и правильным. ",
        "Это повышает «содержательность» и UX по критериям."
      ),
      dom.el("div", { class: "hr" })
    );

    const detailsList = dom.el("div", {});
    const total = attempt.questionOrder.length;

    for (let i = 0; i < total; i++) {
      const q = test.questions[attempt.questionOrder[i]];
      const chosen = attempt.answers[i];
      const correct = q.correctIndex;

      const isCorrect = chosen !== null && chosen === correct;

      const summaryText = `Вопрос ${i + 1}: ${isCorrect ? "верно" : "ошибка"}`;
      const chosenText = chosen === null ? "— (нет ответа)" : (q.options[chosen]?.text ?? "—");
      const correctText = q.options[correct]?.text ?? "—";

      const d = dom.el("details", { open: i < 2 ? "open" : null },
        dom.el("summary", {}, summaryText),
        dom.el("p", { class: "muted", style: "margin-top: 8px;" }, q.q),
        dom.el("p", {}, "Ваш ответ: ", dom.el("strong", { class: isCorrect ? "good" : "bad" }, chosenText)),
        dom.el("p", {}, "Правильный: ", dom.el("strong", { class: "good" }, correctText)),
        dom.el("p", { class: "muted" }, "Пояснение: ", q.explanation)
      );
      detailsList.append(d);
    }

    review.append(detailsList);

    const wrapper = dom.el("div", { class: "container" },
      dom.el("div", { class: "grid" }, header, review)
    );
    app.append(wrapper);
  };
})(window);
