// js/data/tests.js
// Вопросы хранятся локально — без бэкенда (подходит для экзамена).
// Формат: { id, title, description, timeLimitSec, passPercent, questions: [...] }
// Вопрос: { q, options: [{text, hint?}], correctIndex, explanation }

(function (w) {
  "use strict";

  const EduQuiz = (w.EduQuiz = w.EduQuiz || {});
  const data = (EduQuiz.data = EduQuiz.data || {});

  const TESTS = [
  {
    id: "web-basics",
    title: "Основы веба: HTML + CSS",
    description: "Семантика, доступность и базовые CSS-концепции.",
    timeLimitSec: 8 * 60,
    passPercent: 65,
    questions: [
      {
        q: "Какой элемент лучше всего подходит для основного содержимого страницы?",
        options: [
          { text: "<div>" , hint: "Универсальный контейнер" },
          { text: "<main>", hint: "Семантика для главного содержимого" },
          { text: "<section>", hint: "Раздел документа" },
          { text: "<aside>", hint: "Боковой контент" }
        ],
        correctIndex: 1,
        explanation: "<main> предназначен для уникального основного содержимого документа (обычно один на странице)."
      },
      {
        q: "Что делает атрибут alt у тега <img>?",
        options: [
          { text: "Задаёт выравнивание картинки" },
          { text: "Содержит альтернативный текст для доступности и на случай, если изображение не загрузится" },
          { text: "Определяет размер изображения" },
          { text: "Включает ленивую загрузку" }
        ],
        correctIndex: 1,
        explanation: "alt помогает скринридерам и показывается вместо изображения, если оно не загрузилось."
      },
      {
        q: "Какой способ подключения CSS наиболее правильный для производительности и поддержки?",
        options: [
          { text: "Inline-стили прямо в HTML на каждом элементе" },
          { text: "Тег <style> с CSS внутри каждой страницы" },
          { text: "Внешний файл через <link rel='stylesheet' href='...'>" },
          { text: "Через атрибут background в HTML" }
        ],
        correctIndex: 2,
        explanation: "Внешний CSS-файл кешируется и упрощает поддержку проекта."
      },
      {
        q: "Как работает CSS-специфичность?",
        options: [
          { text: "Всегда побеждает правило, написанное ниже" },
          { text: "Побеждает правило с более высокой специфичностью (inline > id > class > tag)" },
          { text: "Побеждает правило с большим количеством пробелов" },
          { text: "Всегда побеждает правило из первого подключенного файла" }
        ],
        correctIndex: 1,
        explanation: "Приоритет определяется специфичностью селектора; порядок важен только при равной специфичности."
      },
      {
        q: "Что такое адаптивная вёрстка?",
        options: [
          { text: "Страница меняет структуру/стили под разные экраны" },
          { text: "Страница всегда фиксированной ширины" },
          { text: "Сайт работает только в Chrome" },
          { text: "Наличие анимаций" }
        ],
        correctIndex: 0,
        explanation: "Адаптивность достигается гибкими сетками, медиа-запросами, относительными единицами и т.д."
      },
      {
        q: "Какой meta-тег чаще всего нужен для корректной адаптивности на мобильных устройствах?",
        options: [
          { text: "<meta charset='utf-8'>" },
          { text: "<meta name='viewport' content='width=device-width, initial-scale=1'>" },
          { text: "<meta name='robots' content='index,follow'>" },
          { text: "<meta http-equiv='refresh' content='30'>" }
        ],
        correctIndex: 1,
        explanation: "Viewport сообщает браузеру, как масштабировать страницу на мобильных устройствах."
      }
    ]
  },

  {
    id: "js-fundamentals",
    title: "JavaScript: базовая логика",
    description: "Типы, массивы, функции, DOM-события.",
    timeLimitSec: 10 * 60,
    passPercent: 60,
    questions: [
      {
        q: "Что вернёт выражение: typeof null ?",
        options: [
          { text: "'null'" },
          { text: "'object'" },
          { text: "'undefined'" },
          { text: "'number'" }
        ],
        correctIndex: 1,
        explanation: "Это историческая особенность JS: typeof null возвращает 'object'."
      },
      {
        q: "Какое значение у NaN в сравнении само с собой: NaN === NaN ?",
        options: [
          { text: "true" },
          { text: "false" },
          { text: "зависит от браузера" },
          { text: "выбросит ошибку" }
        ],
        correctIndex: 1,
        explanation: "NaN не равен ничему, включая самого себя. Для проверки используют Number.isNaN(...)."
      },
      {
        q: "Как правильно добавить обработчик клика на кнопку?",
        options: [
          { text: "button.onClick = handler" },
          { text: "button.addEventListener('click', handler)" },
          { text: "button.addHandler('click', handler)" },
          { text: "button.listen('click', handler)" }
        ],
        correctIndex: 1,
        explanation: "Стандартный способ — addEventListener."
      },
      {
        q: "Что делает метод Array.prototype.map?",
        options: [
          { text: "Фильтрует элементы по условию" },
          { text: "Создаёт новый массив, применяя функцию к каждому элементу" },
          { text: "Сортирует массив" },
          { text: "Удаляет элемент по индексу" }
        ],
        correctIndex: 1,
        explanation: "map не изменяет исходный массив и возвращает новый."
      },
      {
        q: "Что означает 'event delegation' (делегирование событий)?",
        options: [
          { text: "Назначение обработчика одному родителю вместо многих дочерних элементов" },
          { text: "События работают только на input" },
          { text: "Отмена события через preventDefault" },
          { text: "Смена контекста this" }
        ],
        correctIndex: 0,
        explanation: "Делегирование повышает производительность и упрощает код при динамических списках."
      },
      {
        q: "Как получить значение из LocalStorage?",
        options: [
          { text: "localStorage.get('key')" },
          { text: "localStorage.getItem('key')" },
          { text: "localStorage.read('key')" },
          { text: "storage.load('key')" }
        ],
        correctIndex: 1,
        explanation: "Используют localStorage.getItem и setItem."
      }
    ]
  },

  {
    id: "ux-ui",
    title: "UX/UI: интерфейсы и доступность",
    description: "Навигация, доступность, визуальная коммуникация.",
    timeLimitSec: 9 * 60,
    passPercent: 70,
    questions: [
      {
        q: "Что такое 'affordance' в UX?",
        options: [
          { text: "Подсказка пользователю о том, как элемент можно использовать" },
          { text: "Оптимизация изображений" },
          { text: "Скрытие навигации" },
          { text: "Использование только модальных окон" }
        ],
        correctIndex: 0,
        explanation: "Affordance — свойства/подсказки, которые показывают, как взаимодействовать с объектом."
      },
      {
        q: "Какой контраст текста и фона считается минимально рекомендуемым для обычного текста (WCAG AA)?",
        options: [
          { text: "1.5:1" },
          { text: "3:1" },
          { text: "4.5:1" },
          { text: "10:1" }
        ],
        correctIndex: 2,
        explanation: "WCAG AA: 4.5:1 для обычного текста (есть исключения для крупного)."
      },
      {
        q: "Зачем нужен 'debounce' в интерфейсах?",
        options: [
          { text: "Чтобы увеличивать FPS" },
          { text: "Чтобы ограничивать частоту выполнения функции (например, при вводе в поиск)" },
          { text: "Чтобы менять тему сайта" },
          { text: "Чтобы отключить события" }
        ],
        correctIndex: 1,
        explanation: "Debounce уменьшает количество вызовов функции при частых событиях (input/scroll)."
      },
      {
        q: "Какой элемент лучше подходит для группы радиокнопок с общей подписью?",
        options: [
          { text: "<div>" },
          { text: "<fieldset> + <legend>" },
          { text: "<span>" },
          { text: "<article>" }
        ],
        correctIndex: 1,
        explanation: "fieldset/legend семантически объединяют элементы формы и улучшают доступность."
      },
      {
        q: "Что такое 'progressive disclosure'?",
        options: [
          { text: "Скрытие информации навсегда" },
          { text: "Постепенное раскрытие деталей по мере необходимости" },
          { text: "Всегда показывать максимум информации сразу" },
          { text: "Удаление лишних шагов" }
        ],
        correctIndex: 1,
        explanation: "Показываем только нужное сейчас, а детали — по запросу (details/accordion/steps)."
      },
      {
        q: "Для чего обычно используют aria-live?",
        options: [
          { text: "Чтобы изменить цвет элемента" },
          { text: "Чтобы сообщать скринридерам об обновлении контента (например, таймер/уведомления)" },
          { text: "Чтобы ускорить загрузку" },
          { text: "Чтобы сделать flexbox" }
        ],
        correctIndex: 1,
        explanation: "aria-live помогает доступно озвучивать динамические изменения интерфейса."
      }
    ]
  }
];

function getTestById(id){
  return TESTS.find(t => t.id === id) || null;
}

data.TESTS = TESTS;
data.getTestById = getTestById;
})(window);
