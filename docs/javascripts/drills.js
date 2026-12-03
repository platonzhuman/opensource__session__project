(() => {

if (/\/(ai|da)\//.test(location.pathname)) {
  document.body.classList.add("doodle-course-page");
}

  const STORE = "learning.drills.v1";
  const load = () => {
    try {
      return JSON.parse(localStorage.getItem(STORE) || "{}");
    } catch {
      return {};
    }
  };
  const save = (data) => {
    try {
      localStorage.setItem(STORE, JSON.stringify(data));
    } catch {
      /* приватный режим — просто не сохраняем */
    }
  };
  const keyFor = (drill, index) =>
    `${location.pathname}#${drill.dataset.kind || "drill"}-${index}`;

  const fmt = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  const state = load();

  const resetScroll = () => {
    document.querySelectorAll('.mission-step pre, .mission-step .highlight, .mission-step .md-typeset__table').forEach((el) => { el.scrollLeft = 0; });
    document.body.scrollLeft = 0;
  };
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-next], [data-prev]')) setTimeout(resetScroll, 60);
  });
  resetScroll();

  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-next], [data-prev]')) {
      setTimeout(() => window.scrollTo({ top: 0, behavior: 'smooth' }), 80);
    }
  });



  document.querySelectorAll(".drill").forEach((drill, index) => {
    const kind = drill.dataset.kind || "explain";
    const button = drill.querySelector(".drill__start");
    const timer = drill.querySelector(".drill__timer");
    const answer = drill.querySelector(".drill__answer");
    const key = keyFor(drill, index);

    if (state[key] && timer) {
      timer.textContent = "готово";
      timer.classList.add("is-done");
      drill.classList.add("is-done");
    }

    if (answer) {
      answer.addEventListener("toggle", () => {
        if (answer.open) {
          state[key] = true;
          save(state);
          drill.classList.add("is-done");
          if (timer && kind === "bug") timer.textContent = "разобрано";
        }
      });
    }

    if (!button) return;

    if (kind === "bug" && answer) {
      button.addEventListener("click", () => {
        answer.open = !answer.open;
      });
      return;
    }

    let left = Number(drill.dataset.seconds) || 90;
    let tick = null;
    if (timer) timer.textContent = fmt(left);

    button.addEventListener("click", () => {
      if (tick) {
        clearInterval(tick);
        tick = null;
        button.classList.remove("is-running");
        button.textContent = "Старт";
        return;
      }
      left = Number(drill.dataset.seconds) || 90;
      if (timer) {
        timer.textContent = fmt(left);
        timer.classList.remove("is-done");
      }
      button.classList.add("is-running");
      button.textContent = "Пауза";
      tick = setInterval(() => {
        left -= 1;
        if (timer) timer.textContent = fmt(Math.max(0, left));
        if (left <= 0) {
          clearInterval(tick);
          tick = null;
          button.classList.remove("is-running");
          button.textContent = "Ещё раз";
          if (timer) timer.classList.add("is-done");
          state[key] = true;
          save(state);
          drill.classList.add("is-done");
        }
      }, 1000);
    });
  });
})();
