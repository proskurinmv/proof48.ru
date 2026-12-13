// Tabs
document.addEventListener('DOMContentLoaded', () => {
    document.addEventListener('click', (event) => {
        const tab = event.target.closest('.js-tabs .js-tab');

        if (!tab) return;

        const tabsWrapper = tab.closest('.js-tabs');
        const tabKey = tab.dataset.tab;

        tabsWrapper.querySelectorAll('.js-tab').forEach((item) => {
            item.classList.remove('active');
        });

        tabsWrapper.querySelectorAll('.js-tab-content').forEach((content) => {
            content.classList.remove('js-tab-active');
        });

        tab.classList.add('active');

        tabsWrapper
            .querySelector(`.js-tab-content[data-tab-content="${tabKey}"]`)
            ?.classList.add('js-tab-active');
    });
});