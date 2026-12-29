'use strict';

const callback = document.querySelector('#object-callback');
if (callback) {
    const form = callback.querySelector('[data-object-form]');
    const status = callback.querySelector('.object-callback__status');
    let opener;
    document.querySelectorAll('[data-object-apply]').forEach(button => button.addEventListener('click', () => {
        opener = button;
        status.hidden = true;
        if (button.closest('.header__mobile-actions')) {
            const toggle = document.querySelector('[data-header-toggle]');
            if (toggle?.getAttribute('aria-expanded') === 'true') toggle.click();
        }
        callback.showModal();
    }));
    callback.querySelector('.object-callback__close').addEventListener('click', () => callback.close());
    callback.addEventListener('click', event => {
        if (event.target !== callback) return;
        const bounds = callback.getBoundingClientRect();
        if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) callback.close();
    });
    callback.addEventListener('close', () => {
        if (opener?.getClientRects().length) opener.focus();
        else document.querySelector('[data-header-toggle]')?.focus();
    });
    form.addEventListener('submit', event => {
        event.preventDefault();
        const phone = form.elements.phone;
        if (phone.value.replace(/\D/g, '').length < 10) {
            phone.setCustomValidity('Введите корректный номер телефона');
            phone.reportValidity();
            return;
        }
        status.hidden = false;
        status.textContent = 'Демонстрационная форма. Данные не отправлены: необходимо подключить обработчик Битрикс.';
    });
    form.elements.phone.addEventListener('input', () => form.elements.phone.setCustomValidity(''));
}
