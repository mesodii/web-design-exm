export class UIComponent {
    constructor(config = {}) {
        this.id = config.id || `widget-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        this.title = config.title || 'Виджет';
        this.canMinimize = config.canMinimize !== undefined ? config.canMinimize : true;
        this.canClose = config.canClose !== undefined ? config.canClose : true;
        this.isMinimized = false;
        this.element = null;
        
        // Стилизация
        this.colors = [
            '#3498db', '#2ecc71', '#e74c3c', '#f39c12', 
            '#9b59b6', '#1abc9c', '#d35400', '#c0392b'
        ];
        this.color = this.colors[Math.floor(Math.random() * this.colors.length)];
    }

    render() {
        // Создаем обертку виджета
        const widget = document.createElement('div');
        widget.className = 'widget';
        widget.id = this.id;
        widget.dataset.widgetId = this.id;
        widget.style.borderTop = `4px solid ${this.color}`;

        // Заголовок виджета
        const header = document.createElement('div');
        header.className = 'widget-header';
        header.innerHTML = `
            <div class="widget-title">
                <i class="fas fa-cube widget-icon" style="color: ${this.color}"></i>
                <h3>${this.title}</h3>
            </div>
            <div class="widget-controls">
                ${this.canMinimize ? 
                    `<button class="widget-btn minimize-btn" title="Свернуть">
                        <i class="fas ${this.isMinimized ? 'fa-expand-alt' : 'fa-minus'}"></i>
                    </button>` : ''
                }
                ${this.canClose ? 
                    `<button class="widget-btn close-btn" title="Закрыть">
                        <i class="fas fa-times"></i>
                    </button>` : ''
                }
            </div>
        `;

        // Контент виджета
        const content = document.createElement('div');
        content.className = 'widget-content';
        content.style.display = this.isMinimized ? 'none' : 'block';

        // Собираем виджет
        widget.appendChild(header);
        widget.appendChild(content);

        // Сохраняем ссылки
        this.element = widget;
        this.contentElement = content;
        this.minimizeBtn = widget.querySelector('.minimize-btn');
        this.closeBtn = widget.querySelector('.close-btn');

        // Назначаем обработчики
        this.bindEvents();

        return widget;
    }

    bindEvents() {
        if (this.minimizeBtn) {
            this.minimizeBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.toggleMinimize();
            });
        }

        if (this.closeBtn) {
            this.closeBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.destroy();
            });
        }
    }

    toggleMinimize() {
        this.isMinimized = !this.isMinimized;
        this.contentElement.style.display = this.isMinimized ? 'none' : 'block';
        
        if (this.minimizeBtn) {
            const icon = this.minimizeBtn.querySelector('i');
            icon.className = this.isMinimized ? 'fas fa-expand-alt' : 'fas fa-minus';
        }
    }

    updateTitle(newTitle) {
        this.title = newTitle;
        if (this.element) {
            const titleElement = this.element.querySelector('.widget-title h3');
            if (titleElement) {
                titleElement.textContent = newTitle;
            }
        }
    }

    destroy() {
        if (this.element && this.element.parentNode) {
            // Анимация закрытия
            this.element.style.transform = 'scale(0.8)';
            this.element.style.opacity = '0';
            this.element.style.transition = 'transform 0.3s ease, opacity 0.3s ease';

            setTimeout(() => {
                this.element.parentNode.removeChild(this.element);
                this.element = null;
            }, 300);
        }
        
        // Вызываем пользовательский метод очистки
        if (typeof this.onDestroy === 'function') {
            this.onDestroy();
        }
    }

    renderContent() {
        // Абстрактный метод, должен быть переопределен в дочерних классах
        throw new Error('Метод renderContent должен быть реализован в дочернем классе');
    }
}// JavaScript Document