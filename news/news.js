(() => {
    const root = document.querySelector('[data-news]');
    if (!root) return;
    const cards = [...root.querySelectorAll('[data-news-card]')];
    const filters = [...root.querySelectorAll('[data-news-filter]')];
    const search = root.querySelector('[data-news-search]');
    const more = root.querySelector('[data-news-more]');
    const empty = root.querySelector('[data-news-empty]');
    const status = root.querySelector('[data-news-status]');
    const pageSize = 7;
    let category = 'all';
    let limit = pageSize;
    const normalize = value => value.toLocaleLowerCase('ru').replace(/ё/g, 'е').trim();
    function render() {
        const query = normalize(search.value);
        const matches = cards.filter(card => (category === 'all' || card.dataset.category === category) && normalize(card.textContent).includes(query));
        const visible = new Set(matches.slice(0, limit));
        cards.forEach(card => { card.hidden = !visible.has(card); });
        filters.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.newsFilter === category)));
        empty.hidden = matches.length > 0;
        more.hidden = matches.length <= limit;
        status.textContent = `Показано ${visible.size} из ${matches.length}`;
    }
    filters.forEach(button => button.addEventListener('click', () => { category = button.dataset.newsFilter; limit = pageSize; render(); }));
    search.addEventListener('input', () => { limit = pageSize; render(); });
    more.addEventListener('click', () => { const previous = limit; limit += pageSize; render(); if (more.hidden) { const visible = cards.filter(card => !card.hidden); visible[previous]?.querySelector('a')?.focus(); } });
    render();
})();
