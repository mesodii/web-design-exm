(() => {
  const root = document.documentElement;
  const toast = document.getElementById("toast");

  const showToast = (text) => {
    toast.textContent = text;
    toast.classList.add("is-show");
    window.clearTimeout(showToast._t);
    showToast._t = window.setTimeout(() => toast.classList.remove("is-show"), 2200);
  };

  document.getElementById("year").textContent = new Date().getFullYear();

  // Тема: toggle + сохранение
  const THEME_KEY = "portfolioTheme";
  const themeToggle = document.getElementById("themeToggle");

  const setTheme = (theme) => {
    if (theme === "light") root.setAttribute("data-theme", "light");
    else root.removeAttribute("data-theme");
    localStorage.setItem(THEME_KEY, theme);
  };

  const savedTheme = localStorage.getItem(THEME_KEY);
  if (savedTheme) setTheme(savedTheme);

  themeToggle.addEventListener("click", () => {
    const isLight = root.getAttribute("data-theme") === "light";
    setTheme(isLight ? "dark" : "light");
    showToast(isLight ? "Тёмная тема" : "Светлая тема");
  });

  // Копирование email
  const copyEmailBtn = document.getElementById("copyEmailBtn");
  copyEmailBtn.addEventListener("click", async () => {
    const email = copyEmailBtn.dataset.email || "";
    if (!email) {
      showToast("Email не указан");
      return;
    }
    try {
      await navigator.clipboard.writeText(email);
      showToast("Email скопирован!");
    } catch {
      showToast("Не удалось скопировать (проверь разрешения браузера)");
    }
  });

  // Reveal sections on scroll
  const revealEls = document.querySelectorAll(".reveal");
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) e.target.classList.add("is-visible");
    });
  }, { threshold: 0.14 });

  revealEls.forEach(el => io.observe(el));

  // Фильтр навыков
  const filterBtns = document.querySelectorAll("[data-skill-filter]");
  const skills = document.querySelectorAll(".skill");

  const applyFilter = (value) => {
    skills.forEach(s => {
      const tag = s.dataset.skill;
      const show = value === "all" || tag === value;
      s.classList.toggle("is-hidden", !show);
    });
  };

  filterBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      filterBtns.forEach(b => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      applyFilter(btn.dataset.skillFilter);
    });
  });

  // Валидация формы (демо)
  const form = document.getElementById("contactForm");
  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const name = form.elements.namedItem("name").value.trim();
    const email = form.elements.namedItem("email").value.trim();
    const message = form.elements.namedItem("message").value.trim();

    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    if (name.length < 2) return showToast("Имя слишком короткое");
    if (!emailOk) return showToast("Проверь email");
    if (message.length < 10) return showToast("Сообщение должно быть минимум 10 символов");

    showToast("Форма заполнена корректно ✅");
  });
})();
