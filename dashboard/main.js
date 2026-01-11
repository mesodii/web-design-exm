import { Dashboard } from './js/Dashboard.js';

class App {
    constructor() {
        this.dashboard = null;
        this.init();
    }

    async init() {
        // Ждем полной загрузки DOM
        await this.waitForDOM();
        
        // Создаем дашборд
        this.dashboard = new Dashboard('dashboard');
        
        // Назначаем обработчики
        this.setupEventListeners();
        
        // Обновляем статистику
        this.updateStats();
        
        // Добавляем начальные виджеты с задержкой
        setTimeout(() => {
            this.addInitialWidgets();
        }, 100);
    }

    waitForDOM() {
        return new Promise(resolve => {
            if (document.readyState === 'loading') {
                document.addEventListener('DOMContentLoaded', resolve);
            } else {
                resolve();
            }
        });
    }

    setupEventListeners() {
        // Кнопки добавления виджетов
        document.getElementById('add-todo').addEventListener('click', () => {
            this.dashboard.addWidget('todo');
            this.updateStats();
        });

        document.getElementById('add-quote').addEventListener('click', () => {
            this.dashboard.addWidget('quote');
            this.updateStats();
        });

        document.getElementById('add-weather').addEventListener('click', () => {
            this.dashboard.addWidget('weather');
            this.updateStats();
        });

        document.getElementById('add-crypto').addEventListener('click', () => {
            this.dashboard.addWidget('crypto');
            this.updateStats();
        });

        // Наблюдаем за изменениями в DOM для обновления статистики
        this.setupMutationObserver();
    }

    addInitialWidgets() {
        if (this.dashboard && this.dashboard.widgetsCount === 0) {
            // Добавляем по одному виджету каждого типа для демонстрации
            this.dashboard.addWidget('todo');
            setTimeout(() => {
                this.dashboard.addWidget('quote');
                this.updateStats();
            }, 300);
        }
    }

    updateStats() {
        const widgetCount = this.dashboard ? this.dashboard.widgetsCount : 0;
        document.getElementById('widget-count').textContent = widgetCount;
    }

    setupMutationObserver() {
        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                if (mutation.type === 'childList') {
                    this.updateStats();
                }
            });
        });

        const dashboardElement = document.getElementById('dashboard');
        if (dashboardElement) {
            observer.observe(dashboardElement, {
                childList: true,
                subtree: true
            });
        }
    }
}

// Инициализация приложения
const app = new App();