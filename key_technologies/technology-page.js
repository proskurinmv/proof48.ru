// Static preview: no submissions, analytics or personal data persistence.
// The Bitrix form handler can replace the submit listener when integrated.
(() => {
    const form = document.querySelector('[data-technology-form]');
    if (!form) return;
    const file = form.elements.attachment;
    const phone = form.elements.phone;
    const filename = form.querySelector('[data-file-name]');
    const remove = form.querySelector('[data-remove-file]');
    const status = form.querySelector('[data-form-status]');
    const submit = form.querySelector('[type=submit]');

    const updateFile = () => {
        filename.textContent = file.files[0]?.name || '';
        remove.hidden = !file.files.length;
    };
    file.addEventListener('change', updateFile);
    remove.addEventListener('click', () => {
        file.value = '';
        updateFile();
        file.focus();
    });
    phone.addEventListener('input', () => phone.setCustomValidity(''));

    form.addEventListener('submit', event => {
        event.preventDefault();
        const digits = phone.value.replace(/\D/g, '');
        phone.setCustomValidity(digits.length >= 10 && digits.length <= 15 ? '' : 'Введите корректный номер телефона');
        if (!form.reportValidity()) return;
        status.textContent = 'Форма проверена. Отправка заявки будет подключена в Битриксе.';
        status.hidden = false;
    });
    submit.disabled = false;
})();
