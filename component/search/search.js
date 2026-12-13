
// Search
const normalizeSearch = (value) =>
    value.toLocaleLowerCase('ru').replace(/ё/g, 'е').trim();

document.querySelectorAll('[data-search]').forEach((wrap) => {
    const input = wrap.querySelector('[data-search-input]');
    if (!input) return;

    const groups = wrap.querySelectorAll('[data-search-group]');

    function search() {
        const words = normalizeSearch(input.value)
            .split(/\s+/)
            .filter(Boolean);

        (groups.length ? groups : [wrap]).forEach((group) => {
            let found = 0;

            group.querySelectorAll('[data-search-item]').forEach((item) => {
                const title = item.querySelector('[data-search-title]') ||
                    item.querySelector('h1, h2, h3, h4, h5, h6');

                const text = normalizeSearch(title?.textContent || '');
                const matches = words.every((word) => text.includes(word));

                item.hidden = !matches;

                if (matches) found++;
            });

            const empty = group.querySelector('[data-search-empty]');
            if (empty) empty.hidden = found > 0;
        });
    }

    input.addEventListener('input', search);
    search();
});
