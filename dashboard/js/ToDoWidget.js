import { UIComponent } from './UIComponent.js';

export class ToDoWidget extends UIComponent {
    constructor(config = {}) {
        super({
            title: config.title || 'Список дел',
            id: config.id,
            canMinimize: true,
            canClose: true
        });

        // Начальные задачи
        this.tasks = [
            { id: 1, text: 'Изучить ООП в JavaScript', completed: true },
            { id: 2, text: 'Создать UI компоненты', completed: true },
            { id: 3, text: 'Реализовать работу с API', completed: false },
            { id: 4, text: 'Выгрузить проект на GitHub', completed: false }
        ];

        this.nextId = this.tasks.length > 0 ? Math.max(...this.tasks.map(t => t.id)) + 1 : 1;
    }

    addTask(text) {
        if (!text.trim()) return;

        const newTask = {
            id: this.nextId++,
            text: text.trim(),
            completed: false,
            createdAt: new Date().toISOString()
        };

        this.tasks.push(newTask);
        this.updateStats();
        this.renderTaskList();
    }

    deleteTask(taskId) {
        this.tasks = this.tasks.filter(task => task.id !== taskId);
        this.updateStats();
        this.renderTaskList();
    }

    toggleTask(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (task) {
            task.completed = !task.completed;
            this.updateStats();
            this.renderTaskList();
        }
    }

    updateStats() {
        const total = this.tasks.length;
        const completed = this.tasks.filter(t => t.completed).length;
        const title = `Список дел (${completed}/${total})`;
        this.updateTitle(title);
    }

    renderTaskList() {
        const taskList = this.contentElement.querySelector('.task-list');
        if (!taskList) return;

        taskList.innerHTML = '';

        if (this.tasks.length === 0) {
            const emptyMessage = document.createElement('div');
            emptyMessage.className = 'empty-message';
            emptyMessage.innerHTML = `
                <i class="fas fa-check-circle"></i>
                <p>Все задачи выполнены!</p>
            `;
            taskList.appendChild(emptyMessage);
            return;
        }

        this.tasks.forEach(task => {
            const taskItem = document.createElement('div');
            taskItem.className = `task-item ${task.completed ? 'completed' : ''}`;
            taskItem.dataset.taskId = task.id;
            taskItem.innerHTML = `
                <div class="task-checkbox">
                    <input type="checkbox" ${task.completed ? 'checked' : ''} id="task-${task.id}">
                    <label for="task-${task.id}"></label>
                </div>
                <div class="task-text">${this.escapeHtml(task.text)}</div>
                <button class="task-delete-btn" title="Удалить">
                    <i class="fas fa-trash"></i>
                </button>
            `;

            // Обработчики событий
            const checkbox = taskItem.querySelector('input[type="checkbox"]');
            checkbox.addEventListener('change', () => this.toggleTask(task.id));

            const deleteBtn = taskItem.querySelector('.task-delete-btn');
            deleteBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.deleteTask(task.id);
            });

            taskList.appendChild(taskItem);
        });
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    renderContent() {
        const content = document.createElement('div');
        content.className = 'todo-content';

        // Форма добавления задачи
        const form = document.createElement('div');
        form.className = 'todo-form';
        form.innerHTML = `
            <input type="text" class="todo-input" placeholder="Добавить новую задачу...">
            <button class="todo-add-btn">
                <i class="fas fa-plus"></i>
            </button>
        `;

        // Список задач
        const taskList = document.createElement('div');
        taskList.className = 'task-list';

        // Статистика
        const stats = document.createElement('div');
        stats.className = 'todo-stats';
        stats.innerHTML = `
            <span class="stats-item">
                <i class="fas fa-tasks"></i> Всего: ${this.tasks.length}
            </span>
            <span class="stats-item">
                <i class="fas fa-check-circle"></i> Выполнено: ${this.tasks.filter(t => t.completed).length}
            </span>
        `;

        content.appendChild(form);
        content.appendChild(taskList);
        content.appendChild(stats);

        // Обработчики событий
        const input = form.querySelector('.todo-input');
        const addBtn = form.querySelector('.todo-add-btn');

        const addTaskHandler = () => {
            this.addTask(input.value);
            input.value = '';
            input.focus();
        };

        addBtn.addEventListener('click', addTaskHandler);
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') addTaskHandler();
        });

        return content;
    }

    render() {
        const widget = super.render();
        const content = this.renderContent();
        
        this.contentElement.appendChild(content);
        this.renderTaskList();
        this.updateStats();
        
        return widget;
    }
}