import { UIComponent } from './UIComponent.js';

export class QuoteWidget extends UIComponent {
    constructor(config = {}) {
        super({
            title: config.title || 'Случайная цитата',
            id: config.id,
            canMinimize: true,
            canClose: true
        });

        this.apiUrl = 'https://api.quotable.io/random';
        this.isLoading = false;

        // Резервные цитаты
        this.fallbackQuotes = [
            {
                content: "Лучший способ взяться за что-то — перестать говорить и начать делать.",
                author: "Уолт Дисней",
                tags: ["Мотивация"]
            },
            {
                content: "Успех — это способность идти от одной неудачи к другой, не теряя энтузиазма.",
                author: "Уинстон Черчилль",
                tags: ["Успех", "Настойчивость"]
            }
        ];

        this.currentQuote = null;
    }

    async fetchQuote() {
        if (this.isLoading) return;
        
        this.isLoading = true;
        this.showLoadingState();

        try {
            const response = await fetch(this.apiUrl);
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            
            this.currentQuote = {
                content: data.content,
                author: data.author || 'Неизвестный автор',
                tags: data.tags || []
            };

            this.displayQuote(this.currentQuote);
            
        } catch (error) {
            console.error('Ошибка при загрузке цитаты:', error);
            this.useFallbackQuote();
        } finally {
            this.isLoading = false;
        }
    }

    useFallbackQuote() {
        const randomIndex = Math.floor(Math.random() * this.fallbackQuotes.length);
        this.currentQuote = this.fallbackQuotes[randomIndex];
        this.displayQuote(this.currentQuote);
    }

    showLoadingState() {
        const quoteText = this.contentElement?.querySelector('.quote-text');
        const quoteAuthor = this.contentElement?.querySelector('.quote-author');
        
        if (quoteText) quoteText.textContent = 'Загрузка цитаты...';
        if (quoteAuthor) quoteAuthor.textContent = '';
    }

    displayQuote(quote) {
        const quoteText = this.contentElement?.querySelector('.quote-text');
        const quoteAuthor = this.contentElement?.querySelector('.quote-author');
        const quoteTags = this.contentElement?.querySelector('.quote-tags');

        if (quoteText) {
            quoteText.textContent = `"${quote.content}"`;
        }

        if (quoteAuthor) {
            quoteAuthor.textContent = `— ${quote.author}`;
        }

        if (quoteTags && quote.tags && quote.tags.length > 0) {
            quoteTags.innerHTML = '';
            quote.tags.forEach(tag => {
                const tagElement = document.createElement('span');
                tagElement.className = 'tag';
                tagElement.textContent = tag;
                quoteTags.appendChild(tagElement);
            });
        }
    }

    renderContent() {
        const content = document.createElement('div');
        content.className = 'quote-content';

        // Контейнер для цитаты
        const quoteContainer = document.createElement('div');
        quoteContainer.className = 'quote-container';
        
        const quoteText = document.createElement('div');
        quoteText.className = 'quote-text';
        quoteText.textContent = '"Загрузка цитаты..."';
        
        const quoteAuthor = document.createElement('div');
        quoteAuthor.className = 'quote-author';
        
        const quoteTags = document.createElement('div');
        quoteTags.className = 'quote-tags';

        // Кнопка обновления
        const buttonContainer = document.createElement('div');
        buttonContainer.className = 'quote-controls';
        
        const refreshBtn = document.createElement('button');
        refreshBtn.className = 'refresh-btn';
        refreshBtn.innerHTML = '<i class="fas fa-sync-alt"></i> Новая цитата';
        
        // Информация об источнике
        const sourceInfo = document.createElement('div');
        sourceInfo.className = 'source-info';
        sourceInfo.innerHTML = `
            <i class="fas fa-database"></i>
            <span>Источник: Quotable API</span>
        `;

        // Сборка
        quoteContainer.appendChild(quoteText);
        quoteContainer.appendChild(quoteAuthor);
        quoteContainer.appendChild(quoteTags);
        
        buttonContainer.appendChild(refreshBtn);
        
        content.appendChild(quoteContainer);
        content.appendChild(buttonContainer);
        content.appendChild(sourceInfo);

        // Обработчики событий
        refreshBtn.addEventListener('click', () => this.fetchQuote());

        return content;
    }

    render() {
        const widget = super.render();
        const content = this.renderContent();
        
        this.contentElement.appendChild(content);
        
        // Загружаем первую цитату
        setTimeout(() => this.fetchQuote(), 100);
        
        return widget;
    }
}