// js/views/quiz.js
(function (w) {
  "use strict";

  const EduQuiz = (w.EduQuiz = w.EduQuiz || {});
  const dom = EduQuiz.dom;
  const format = EduQuiz.format;
  const storage = EduQuiz.storage;
  const data = EduQuiz.data;
  const quizEngine = EduQuiz.quizEngine;

  EduQuiz.views = EduQuiz.views || {};

  function createSettingsForm({ test, onStart }) {
    const shuffleId = "shuffleOpt";
    const countId = "countOpt";

    const maxQ = test.questions.length;

    const form = dom.el("form", { class: "card" },
      dom.el("h2", {}, "Настройки перед стартом"),
      dom.el("p", { class: "muted" }, "Можно перемешать вопросы и ограничить количество. Это влияет только на текущую попытку."),
      dom.el("div", { class: "hr" }),

      dom.el("label", {},
        dom.el("input", { id: shuffleId, type: "checkbox", checked: "checked" }),
        dom.el("span", {}, dom.el("strong", {}, "Перемешать вопросы"), " (рекомендуется)")
      ),

      dom.el("div", { style: "height: 12px" }),

      dom.el("label", { for: countId }, dom.el("strong", {}, "Количество вопросов")),
      dom.el("select", { id: countId },
        ...[maxQ, Math.min(5, maxQ), Math.min(8, maxQ)]
          .filter((v, i, arr) => arr.indexOf(v) === i)
          .sort((a, b) => a - b)
          .map((v) => dom.el("option", { value: String(v) }, String(v)))
      ),

      dom.el("div", { class: "btn-row" },
        dom.el("button", { class: "btn btn-primary", type: "submit" }, "Начать тест"),
        dom.el("a", { class: "btn btn-ghost", href: "#/" }, "Назад")
      )
    );

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const shuffle = dom.qs(`#${shuffleId}`, form).checked;
      const limitQuestions = Number(dom.qs(`#${countId}`, form).value);
      onStart({ shuffle, limitQuestions });
    });

    return form;
  }

  EduQuiz.views.renderQuiz = async function renderQuiz(app, query) {
    dom.clear(app);
    const testId = query.get("test");
    const resume = query.get("resume") === "1";

    const test = data.getTestById(testId);
    if (!test) {
      app.append(dom.el("div", { class: "container" },
        dom.el("div", { class: "card" },
          dom.el("h1", {}, "Тест не найден"),
          dom.el("p", { class: "muted" }, "Проверьте ссылку и попробуйте ещё раз."),
          dom.el("div", { class: "btn-row" },
            dom.el("a", { class: "btn btn-primary", href: "#/" }, "На главную")
          )
        )
      ));
      return;
    }

    const container = dom.el("div", { class: "container" });
    const layout = dom.el("div", { class: "grid" });
    container.append(layout);
    app.append(container);

    // If resume requested and we have snapshot, jump straight into quiz
    let attempt = null;
    let remainingSec = test.timeLimitSec;

    if (resume) {
      const snap = storage.loadInProgress();
      if (snap && snap.testId === test.id) {
        attempt = snap.attempt;
        remainingSec = snap.remainingSec ?? test.timeLimitSec;
        EduQuiz.toast?.("Продолжаем с сохранённого места", "Данные восстановлены из LocalStorage.");
      } else {
        EduQuiz.toast?.("Нет сохранённой попытки", "Начинаем новую попытку.");
      }
    }

    const headerCard = dom.el("section", { class: "card col-8" },
      dom.el("h1", {}, test.title),
      dom.el("p", { class: "muted" }, test.description),
      dom.el("div", { class: "badge-row" },
        dom.el("span", { class: "badge" }, "⏱️ ", dom.el("strong", {}, `${Math.round(test.timeLimitSec / 60)} мин`), " лимит"),
        dom.el("span", { class: "badge" }, "🧩 ", dom.el("strong", {}, `${test.questions.length}`), " вопросов в банке"),
        dom.el("span", { class: "badge" }, "🏁 ", dom.el("strong", {}, `${test.passPercent}%`), " порог")
      )
    );

    const sideCard = dom.el("aside", { class: "card col-4" },
      dom.el("h2", {}, "Правила"),
      dom.el("ul", { class: "muted", style: "margin: 8px 0 0; padding-left: 18px;" },
        dom.el("li", {}, "Таймер идёт во время прохождения."),
        dom.el("li", {}, "Ответы сохраняются автоматически."),
        dom.el("li", {}, "Можно завершить досрочно и посмотреть разбор ошибок.")
      ),
      dom.el("div", { class: "hr" }),
      dom.el("p", { class: "muted" }, "Совет: если случайно обновите страницу — нажмите «Продолжить» на главной.")
    );

    layout.append(headerCard, sideCard);

    // If no attempt yet, show settings
    if (!attempt) {
      const settings = createSettingsForm({
        test,
        onStart: ({ shuffle, limitQuestions }) => {
          attempt = quizEngine.buildAttempt({ test, shuffle, limitQuestions });
          remainingSec = test.timeLimitSec;

          // Save initial snapshot (so resume works immediately)
          storage.saveInProgress({ testId: test.id, remainingSec, attempt });

          startQuizUI();
        }
      });

      headerCard.append(dom.el("div", { class: "hr" }), settings);
      return;
    }

    // else start quiz immediately
    startQuizUI();

    function startQuizUI() {
      // clear header card content and render quiz UI within it
      headerCard.innerHTML = "";
      headerCard.append(
        dom.el("h1", {}, test.title),
        dom.el("p", { class: "muted" }, "Отвечайте на вопросы. Таймер остановится автоматически при завершении.")
      );

      const metaRow = dom.el("div", { class: "badge-row" });
      const timerPill = dom.el("span", { class: "pill timer", role: "status", "aria-live": "polite" },
        "⏱️ ", dom.el("strong", {}, format.formatTime(remainingSec))
      );
      const progPill = dom.el("span", { class: "pill" },
        "📌 ", dom.el("strong", {}, "0%"), " прогресс"
      );
      const qPill = dom.el("span", { class: "pill" },
        "🧩 ", dom.el("strong", {}, `1/${attempt.questionOrder.length}`), " вопрос"
      );
      metaRow.append(timerPill, progPill, qPill);

      const progress = dom.el("div", { class: "progress", role: "progressbar", "aria-valuemin": "0", "aria-valuemax": "100", "aria-valuenow": "0" },
        dom.el("div", { style: "width: 0%" })
      );

      const questionRegion = dom.el("div", { style: "margin-top: 14px" });

      const actions = dom.el("div", { class: "btn-row" });
      const prevBtn = dom.el("button", { class: "btn", type: "button" }, "Назад");
      const nextBtn = dom.el("button", { class: "btn btn-primary", type: "button", disabled: "disabled" }, "Далее");
      const saveExitBtn = dom.el("button", { class: "btn btn-ghost", type: "button" }, "Сохранить и выйти");
      const finishBtn = dom.el("button", { class: "btn btn-danger", type: "button" }, "Завершить");

      actions.append(prevBtn, nextBtn, saveExitBtn, finishBtn);

      headerCard.append(metaRow, dom.el("div", { style: "height: 10px" }), progress, questionRegion, dom.el("div", { class: "hr" }), actions);

      const timer = new EduQuiz.CountdownTimer(remainingSec, ({ remainingSec: rem, text }) => {
        remainingSec = rem;
        timerPill.querySelector("strong").textContent = text;

        timerPill.classList.remove("warn", "bad");
        if (rem <= 30) timerPill.classList.add("bad");
        else if (rem <= 90) timerPill.classList.add("warn");

        // Save snapshot every ~5s (and when moving between questions)
        maybeAutosave();

        if (rem <= 0) {
          EduQuiz.toast?.("Время вышло", "Тест будет завершён автоматически.");
          finish(true);
        }
      });

      let lastAutosave = 0;

      function maybeAutosave(force = false) {
        const now = Date.now();
        if (!force && now - lastAutosave < 5000) return;
        lastAutosave = now;
        storage.saveInProgress({ testId: test.id, remainingSec, attempt });
      }

      function renderQuestion() {
        const idx = format.clamp(attempt.currentIndex, 0, attempt.questionOrder.length - 1);
        attempt.currentIndex = idx;

        const qIndex = attempt.questionOrder[idx];
        const q = test.questions[qIndex];

        const answeredCount = attempt.answers.filter((a) => a !== null).length;
        const percent = Math.round((answeredCount / attempt.answers.length) * 100);

        // update UI badges/progress
        progPill.querySelector("strong").textContent = `${percent}%`;
        qPill.querySelector("strong").textContent = `${idx + 1}/${attempt.questionOrder.length}`;
        const bar = progress.firstElementChild;
        bar.style.width = `${percent}%`;
        progress.setAttribute("aria-valuenow", String(percent));

        prevBtn.disabled = idx === 0;
        const isLast = idx === attempt.questionOrder.length - 1;
        nextBtn.textContent = isLast ? "К результату" : "Далее";

        // build question UI
        questionRegion.innerHTML = "";
        const title = dom.el("h2", {}, `Вопрос ${idx + 1}`);
        const text = dom.el("p", { class: "muted", style: "font-size: 15px; margin-top: 6px;" }, q.q);

        const fieldsetId = `q-${attempt.id}-${idx}`;
        const fs = dom.el("fieldset", { "aria-describedby": `${fieldsetId}-desc` },
          dom.el("legend", {}, "Выберите один вариант ответа")
        );
        const desc = dom.el("p", { id: `${fieldsetId}-desc`, class: "muted", style: "margin: 0 0 8px;" },
          "Подсказка: используйте Tab для перехода и пробел/Enter для выбора."
        );

        const selected = attempt.answers[idx];
        q.options.forEach((opt, optIndex) => {
          const radioId = `${fieldsetId}-opt-${optIndex}`;
          const label = dom.el("label", { class: "option", for: radioId },
            dom.el("input", {
              type: "radio",
              name: fieldsetId,
              id: radioId,
              value: String(optIndex),
              checked: selected === optIndex ? "checked" : null
            }),
            dom.el("span", {},
              dom.el("span", { class: "opt-text" }, opt.text),
              opt.hint ? dom.el("span", { class: "opt-sub" }, opt.hint) : null
            )
          );

          label.addEventListener("change", () => {
            attempt.answers[idx] = optIndex;
            nextBtn.disabled = false;
            maybeAutosave(true);
          });

          fs.append(label);
        });

        questionRegion.append(title, text, desc, fs);

        // If already answered, allow next
        nextBtn.disabled = attempt.answers[idx] === null;

        // Move focus to first radio (better UX)
        const firstInput = fs.querySelector("input");
        if (firstInput) firstInput.focus({ preventScroll: true });
      }

      function goNext() {
        const idx = attempt.currentIndex;
        const isLast = idx === attempt.questionOrder.length - 1;
        if (isLast) {
          finish(false);
          return;
        }
        attempt.currentIndex = idx + 1;
        maybeAutosave(true);
        renderQuestion();
      }

      function goPrev() {
        attempt.currentIndex = format.clamp(attempt.currentIndex - 1, 0, attempt.questionOrder.length - 1);
        maybeAutosave(true);
        renderQuestion();
      }

      function finish(auto = false) {
        timer.pause();
        maybeAutosave(true);

        if (!auto) {
          const unanswered = attempt.answers.filter((a) => a === null).length;
          if (unanswered > 0) {
            const ok = confirm(`Есть ${unanswered} неотвеченных. Всё равно завершить?`);
            if (!ok) {
              timer.start();
              return;
            }
          }
        }

        const result = quizEngine.scoreAttempt({ test, attempt, finishedAt: Date.now() });
        storage.addAttempt(result);
        storage.clearInProgress();

        // go to result route with attemptId
        EduQuiz.router.navigate(`#/result?attempt=${encodeURIComponent(result.id)}`);
      }

      prevBtn.addEventListener("click", goPrev);
      nextBtn.addEventListener("click", goNext);

      saveExitBtn.addEventListener("click", () => {
        maybeAutosave(true);
        EduQuiz.toast?.("Сохранено", "Можно продолжить позже с главной страницы.");
        EduQuiz.router.navigate("#/");
      });

      finishBtn.addEventListener("click", () => finish(false));

      // Prevent accidental leave
      const beforeUnload = (e) => {
        if (attempt && attempt.answers.some((a) => a !== null)) {
          e.preventDefault();
          e.returnValue = "";
        }
      };
      w.addEventListener("beforeunload", beforeUnload);

      // Start
      renderQuestion();
      timer.start();

      // When route changes away, cleanup
      const cleanup = () => {
        timer.pause();
        w.removeEventListener("beforeunload", beforeUnload);
        w.removeEventListener("hashchange", cleanup);
      };
      w.addEventListener("hashchange", cleanup);
    }
  };
})(window);
