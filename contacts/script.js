(() => {
    const form = document.querySelector('[data-contact-form]');
    const toggle = document.querySelector('.contacts-page__details-toggle');
    const extra = document.getElementById('contacts-extra');
    const mobile = window.matchMedia('(max-width: 768px)');
    let expanded = false;
    function syncFields() {
        extra.hidden = mobile.matches && !expanded;
        toggle.setAttribute('aria-expanded', String(mobile.matches ? expanded : true));
    }
    toggle.addEventListener('click', () => { expanded = !expanded; syncFields(); });
    mobile.addEventListener('change', syncFields);
    syncFields();

    const files = form.querySelector('input[type="file"]');
    const fileLabel = form.querySelector('[data-file-label]');
    files.addEventListener('change', () => {
        fileLabel.textContent = files.files.length === 0 ? 'Прикрепить проект / ТЗ / фотографии'
            : files.files.length === 1 ? files.files[0].name : 'Выбрано файлов: ' + files.files.length;
    });
    const phone = form.querySelector('input[name="phone"]');
    phone.addEventListener('input', () => phone.setCustomValidity(''));
    form.addEventListener('submit', event => {
        event.preventDefault();
        if (phone.value.replace(/\D/g, '').length < 10) {
            phone.setCustomValidity('Укажите телефон с кодом города или оператора.');
            phone.reportValidity();
            return;
        }
        // Демонстрационная форма. Подключение Bitrix выполняется отдельно.
        const status = form.querySelector('.contacts-page__status');
        status.hidden = false;
        status.textContent = 'Поля проверены. Это локальный макет — заявка не отправлена.';
    });

    const projects = Array.from(document.querySelectorAll('[data-project]'));
    const counter = document.querySelector('.contacts-page__counter');
    let active = 0;
    function renderProjects() {
        projects.forEach((card, i) => { card.hidden = mobile.matches && i !== active; });
        counter.textContent = (active + 1) + ' / ' + projects.length;
    }
    function step(direction) { active = (active + direction + projects.length) % projects.length; renderProjects(); }
    document.querySelector('.contacts-page__carousel-button_prev').addEventListener('click', () => step(-1));
    document.querySelector('.contacts-page__carousel-button_next').addEventListener('click', () => step(1));
    mobile.addEventListener('change', renderProjects);
    renderProjects();
})();
