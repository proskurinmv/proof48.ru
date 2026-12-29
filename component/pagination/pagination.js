(() => {
    for (const pagination of document.querySelectorAll('[data-pagination]')) {
        const grid = document.getElementById(pagination.dataset.pagination);
        if (!grid) continue;
        const controls = pagination.querySelector('[data-pagination-controls]');
        const status = pagination.querySelector('[data-pagination-status]');
        const cards = [...grid.querySelectorAll('[data-pagination-item]')];
        const configuredPageSize = Number(pagination.dataset.pageSize);
        const pageSize = Number.isInteger(configuredPageSize) && configuredPageSize > 0 ? configuredPageSize : 9;
        const pageCount = Math.ceil(cards.length / pageSize);
        let current = 1;
        const icon = '<svg aria-hidden="true" focusable="false"><use href="#icon_arrow_right_3"></use></svg>';
        function tokens(page, total) {
            if (total <= 5) return Array.from({length: total}, (_, i) => i + 1);
            if (page <= 3) return [1, 2, 3, '…', total];
            if (page >= total - 2) return [1, '…', total - 2, total - 1, total];
            return [1, '…', page, '…', total];
        }
        function button(label, content, target, classes = '', disabled = false, selected = false) {
            const el = document.createElement('button');
            el.type = 'button';
            el.className = 'button button_ghost ' + classes;
            el.setAttribute('aria-label', label);
            el.setAttribute('aria-controls', grid.id);
            el.innerHTML = content;
            el.disabled = disabled;
            if (selected) el.setAttribute('aria-current', 'page');
            el.addEventListener('click', () => {
                if (target === current || target < 1 || target > pageCount) return;
                current = target;
                render();
                grid.focus({preventScroll: true});
                grid.scrollIntoView({block: 'start', behavior: 'instant'});
            });
            return el;
        }
        function render() {
            const start = (current - 1) * pageSize;
            cards.forEach((card, i) => { card.hidden = i < start || i >= start + pageSize; });
            pagination.hidden = pageCount <= 1;
            if (pagination.hidden) return;
            const nodes = [button('Предыдущая страница', icon, current - 1, 'button_prev', current === 1)];
            for (const token of tokens(current, pageCount)) {
                if (token === '…') {
                    const span = document.createElement('span');
                    span.className = 'pagination__ellipsis';
                    span.setAttribute('aria-hidden', 'true');
                    span.textContent = token;
                    nodes.push(span);
                } else {
                    nodes.push(button('Страница ' + token, String(token), token, '', false, token === current));
                }
            }
            nodes.push(button('Следующая страница', icon, current + 1, '', current === pageCount));
            controls.replaceChildren(...nodes);
            status.textContent = 'Страница ' + current + ' из ' + pageCount + '. Показано ' + Math.min(cards.length, start + 1) + '–' + Math.min(cards.length, start + pageSize) + ' из ' + cards.length + ' карточек.';
        }
        render();
    }
})();
