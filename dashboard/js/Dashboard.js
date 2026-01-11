export class Dashboard {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        this.widgets = new Map();
        this.widgetTypes = {
            'todo': 'Список дел',
            'quote': 'Случайная цитата'
        };
        
        this.widgetCounters = {};
        Object.keys(this.widgetTypes).forEach(type => {
            this.widgetCounters[type] = 0;
        });
        
        this.init();
    }

    init() {
        if (!this.container) {
            console.error('Контейнер дашборда не найден');
            return;
        }

        this.container.innerHTML = '';
        this.container.className = 'dashboard-grid';
    }

    generateWidgetId(type) {
        this.widgetCounters[type]++;
        return `${type}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    }

    generateWidgetTitle(type) {
        const baseTitle = this.widgetTypes[type];
        const count = this.widgetCounters[type];
        return count > 1 ? `${baseTitle} ${count}` : baseTitle;
    }

    async addWidget(type) {
        try {
            let WidgetClass;
            let config = {
                id: this.generateWidgetId(type),
                title: this.generateWidgetTitle(type)
            };

            // Динамический импорт модулей
            switch(type) {
                case 'todo':
                    WidgetClass = (await import('./ToDoWidget.js')).ToDoWidget;
                    break;
                case 'quote':
                    WidgetClass = (await import('./QuoteWidget.js')).QuoteWidget;
                    break;
                default:
                    throw new Error(`Неизвестный тип виджета: ${type}`);
            }

            // Создаем экземпляр виджета
            const widget = new WidgetClass(config);
            
            // Добавляем в коллекцию
            this.widgets.set(config.id, widget);
            
            // Рендерим и добавляем в DOM
            const widgetElement = widget.render();
            this.container.appendChild(widgetElement);
            
            // Анимация появления
            this.animateWidgetAppearance(widgetElement);
            
            return widget;

        } catch (error) {
            console.error('Ошибка при добавлении виджета:', error);
            this.showNotification(`Ошибка: ${error.message}`, 'error');
            return null;
        }
    }

    removeWidget(widgetId) {
        const widget = this.widgets.get(widgetId);
        
        if (widget) {
            // Уничтожаем виджет
            widget.destroy();
            
            // Удаляем из коллекции
            this.widgets.delete(widgetId);
            
            this.showNotification('Виджет удален', 'success');
        }
    }

    getWidget(widgetId) {
        return this.widgets.get(widgetId);
    }

    getAllWidgets() {
        return Array.from(this.widgets.values());
    }

    animateWidgetAppearance(element) {
        element.style.transform = 'translateY(20px) scale(0.95)';
        element.style.opacity = '0';
        element.style.transition = 'transform 0.3s ease, opacity 0.3s ease';

        requestAnimationFrame(() => {
            element.style.transform = 'translateY(0) scale(1)';
            element.style.opacity = '1';
        });
    }

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 25px;
            border-radius: 10px;
            background: white;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
            transform: translateX(100%);
            opacity: 0;
            transition: all 0.3s ease;
            z-index: 1000;
            max-width: 350px;
            border-left: 4px solid ${type === 'success' ? '#2ecc71' : type === 'error' ? '#e74c3c' : '#3498db'};
        `;

        document.body.appendChild(notification);

        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
            notification.style.opacity = '1';
        }, 10);

        setTimeout(() => {
            notification.style.transform = 'translateX(100%)';
            notification.style.opacity = '0';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }

    clearAll() {
        this.widgets.forEach(widget => {
            widget.destroy();
        });
        
        this.widgets.clear();
        this.container.innerHTML = '';
    }

    get widgetsCount() {
        return this.widgets.size;
    }
}