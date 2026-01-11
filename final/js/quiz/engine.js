// js/quiz/engine.js
(function (w) {
  "use strict";

  const EduQuiz = (w.EduQuiz = w.EduQuiz || {});
  const quizEngine = (EduQuiz.quizEngine = EduQuiz.quizEngine || {});

  const clamp = EduQuiz.format?.clamp;

  quizEngine.buildAttempt = function buildAttempt({ test, shuffle = true, limitQuestions = null }) {
    const total = test.questions.length;
    const count = (typeof clamp === "function") ? clamp(limitQuestions ?? total, 1, total) : Math.max(1, Math.min(total, limitQuestions ?? total));

    // order indexes
    const order = Array.from({ length: total }, (_, i) => i);
    if (shuffle) {
      for (let i = order.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [order[i], order[j]] = [order[j], order[i]];
      }
    }

    const picked = order.slice(0, count);

    return {
      id: w.crypto?.randomUUID ? w.crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      testId: test.id,
      startedAt: Date.now(),
      timeLimitSec: test.timeLimitSec,
      passPercent: test.passPercent,
      questionOrder: picked,
      answers: Array.from({ length: count }, () => null), // выбранный вариант
      currentIndex: 0
    };
  };

  quizEngine.scoreAttempt = function scoreAttempt({ test, attempt, finishedAt }) {
    const total = attempt.questionOrder.length;
    let correct = 0;

    for (let i = 0; i < total; i++) {
      const q = test.questions[attempt.questionOrder[i]];
      const a = attempt.answers[i];
      if (a !== null && a === q.correctIndex) correct++;
    }

    const percent = total ? Math.round((correct / total) * 100) : 0;
    const durationSec = Math.max(0, Math.round((finishedAt - attempt.startedAt) / 1000));

    return {
      id: attempt.id,
      testId: attempt.testId,
      startedAt: attempt.startedAt,
      finishedAt,
      durationSec,
      score: correct,
      total,
      percent,
      passPercent: attempt.passPercent,
      passed: percent >= attempt.passPercent,
      questionOrder: attempt.questionOrder,
      answers: attempt.answers
    };
  };
})(window);
