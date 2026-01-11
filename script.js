/* Catalog logic (no build tools, no server required) */
(function () {
  'use strict';

  const PROJECTS = [
  {
    "id": "eduquiz",
    "title": "EduQuiz — образовательная платформа с тестами",
    "href": "final/index.html",
    "tags": [
      "Тесты",
      "Таймер",
      "Прогресс"
    ],
    "description": "Прохождение тестов с таймером, подсчётом баллов, прогрессом и историей попыток."
  },
  {
    "id": "portfolio",
    "title": "Портфолио",
    "href": "portfolio/index.html",
    "tags": [
      "UI",
      "Адаптив"
    ],
    "description": "Личная витрина работ/страниц."
  },
  {
    "id": "platformer",
    "title": "Platformer — мини-игра",
    "href": "platformer/index.html",
    "tags": [
      "Canvas",
      "Игра"
    ],
    "description": "Интерактивный проект в формате мини-игры."
  },
  {
    "id": "dashboard",
    "title": "Dashboard",
    "href": "dashboard/index.html",
    "tags": [
      "Дашборд",
      "Интерфейс"
    ],
    "description": "Страница-дашборд с интерфейсными блоками."
  }
];

  const THEME_KEY = 'works_catalog_theme_v1';
  const THEMES = ['system', 'light', 'dark'];

  const els = {
    grid: document.getElementById('grid'),
    empty: document.getElementById('empty'),
    countPill: document.getElementById('countPill'),
    metaText: document.getElementById('metaText'),
    searchInput: document.getElementById('searchInput'),
    sortSelect: document.getElementById('sortSelect'),
    resetBtn: document.getElementById('resetBtn'),
    emptyResetBtn: document.getElementById('emptyResetBtn'),
    openAllBtn: document.getElementById('openAllBtn'),
    themeBtn: document.getElementById('themeBtn'),
    themeIcon: document.getElementById('themeIcon'),
  };

  const state = {
    query: '',
    sort: 'title',
  };

  function escapeHtml(str) {
    return String(str)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#039;');
  }

  function setTheme(mode) {
    // mode: system | light | dark
    localStorage.setItem(THEME_KEY, mode);

    const html = document.documentElement;
    if (mode === 'system') {
      html.removeAttribute('data-theme');
      els.themeIcon.textContent = '◐';
      els.themeBtn.title = 'Тема: системная';
    } else {
      html.setAttribute('data-theme', mode);
      els.themeIcon.textContent = mode === 'light' ? '☀' : '☾';
      els.themeBtn.title = mode === 'light' ? 'Тема: светлая' : 'Тема: тёмная';
    }
  }

  function getTheme() {
    const saved = localStorage.getItem(THEME_KEY);
    return THEMES.includes(saved) ? saved : 'system';
  }

  function cycleTheme() {
    const current = getTheme();
    const idx = THEMES.indexOf(current);
    const next = THEMES[(idx + 1) % THEMES.length];
    setTheme(next);
  }

  function normalize(str) {
    return String(str || '')
      .toLowerCase()
      .replace(/ё/g, 'е')
      .trim();
  }

  function matches(project, q) {
    if (!q) return true;
    const hay = normalize(
      project.title + ' ' +
      (project.description || '') + ' ' +
      project.href + ' ' +
      (project.tags || []).join(' ')
    );
    return hay.includes(q);
  }

  function sortProjects(list, sortKey) {
    const copy = list.slice();
    copy.sort((a, b) => {
      const av = normalize(a[sortKey]);
      const bv = normalize(b[sortKey]);
      if (av < bv) return -1;
      if (av > bv) return 1;
      return 0;
    });
    return copy;
  }

  function render() {
    const q = normalize(state.query);
    let list = PROJECTS.filter(p => matches(p, q));
    list = sortProjects(list, state.sort);

    els.countPill.textContent = `${list.length} проектов`;
    els.metaText.textContent = q
      ? `Фильтр: «${state.query}»`
      : 'Без фильтра (показаны все проекты)';

    if (list.length === 0) {
      els.grid.innerHTML = '';
      els.empty.hidden = false;
      return;
    }
    els.empty.hidden = true;

    const html = list.map(p => {
      const tags = (p.tags || []).map(t => `<span class="tag">${escapeHtml(t)}</span>`).join('');
      const safeTitle = escapeHtml(p.title);
      const safeDesc = escapeHtml(p.description || '');
      const safePath = escapeHtml(p.href);
      const href = encodeURI('./' + p.href);

      return `
        <article class="card">
          <div class="card__top">
            <div>
              <h3 class="card__title">${safeTitle}</h3>
              <p class="card__desc">${safeDesc}</p>
            </div>
            <span class="badge" aria-label="Тип проекта">HTML/CSS/JS</span>
          </div>

          <p class="card__path">${safePath}</p>

          <div class="tags" aria-label="Теги проекта">${tags}</div>

          <div class="card__actions">
            <a class="link-btn link-btn--primary" href="${href}">Открыть</a>
            <a class="link-btn" href="${href}" target="_blank" rel="noopener">В новой вкладке</a>
          </div>
        </article>
      `;
    }).join('');

    els.grid.innerHTML = html;
  }

  function resetFilters() {
    state.query = '';
    state.sort = 'title';
    els.searchInput.value = '';
    els.sortSelect.value = 'title';
    render();
  }

  function openAllInTabs() {
    // Open filtered & sorted list
    const q = normalize(state.query);
    let list = PROJECTS.filter(p => matches(p, q));
    list = sortProjects(list, state.sort);

    // Browsers may block if too many; here it's small
    for (const p of list) {
      const href = encodeURI('./' + p.href);
      window.open(href, '_blank', 'noopener');
    }
  }

  // Wire up UI
  els.searchInput.addEventListener('input', (e) => {
    state.query = e.target.value;
    render();
  });

  els.sortSelect.addEventListener('change', (e) => {
    state.sort = e.target.value;
    render();
  });

  els.resetBtn.addEventListener('click', resetFilters);
  els.emptyResetBtn.addEventListener('click', resetFilters);
  els.openAllBtn.addEventListener('click', openAllInTabs);

  els.themeBtn.addEventListener('click', cycleTheme);

  // Init
  setTheme(getTheme());
  render();
})();
