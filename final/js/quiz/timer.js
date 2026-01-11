// js/quiz/timer.js
(function (w) {
  "use strict";

  const EduQuiz = (w.EduQuiz = w.EduQuiz || {});
  const formatTime = EduQuiz.format?.formatTime || ((sec) => {
    const s = Math.max(0, Math.floor(sec));
    const mm = String(Math.floor(s / 60)).padStart(2, "0");
    const ss = String(s % 60).padStart(2, "0");
    return `${mm}:${ss}`;
  });

  class CountdownTimer {
    constructor(totalSec, onTick) {
      this.totalSec = totalSec;
      this.remainingSec = totalSec;
      this.onTick = onTick;
      this._t = null;
      this._last = null;
    }

    start() {
      if (this._t) return;
      this._last = performance.now();
      this._t = setInterval(() => this._step(), 250);
      this._notify();
    }

    pause() {
      if (!this._t) return;
      clearInterval(this._t);
      this._t = null;
    }

    stop() {
      this.pause();
      this.remainingSec = 0;
      this._notify();
    }

    setRemaining(sec) {
      this.remainingSec = sec;
      this._notify();
    }

    _step() {
      const now = performance.now();
      const dt = (now - this._last) / 1000;
      this._last = now;
      this.remainingSec -= dt;

      if (this.remainingSec <= 0) {
        this.remainingSec = 0;
        this._notify();
        this.pause();
        return;
      }

      this._notify();
    }

    _notify() {
      if (typeof this.onTick === "function") {
        this.onTick({
          remainingSec: this.remainingSec,
          totalSec: this.totalSec,
          text: formatTime(this.remainingSec),
          ratio: this.totalSec ? this.remainingSec / this.totalSec : 0
        });
      }
    }
  }

  EduQuiz.CountdownTimer = CountdownTimer;
})(window);
