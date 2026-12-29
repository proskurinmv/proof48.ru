'use strict';

for (const gallery of document.querySelectorAll('.object-gallery')) {
    const thumbs = [...gallery.querySelectorAll('.object-gallery__thumb')];
    const main = gallery.querySelector('.object-gallery__image');
    const count = gallery.querySelector('.object-gallery__count');
    const dialog = gallery.querySelector('.object-gallery__dialog');
    const fullImage = dialog.querySelector('.object-gallery__dialog-image');
    const fullCount = dialog.querySelector('.object-gallery__dialog-count');
    const thumbRail = gallery.querySelector('.object-gallery__thumbs');
    const controls = [...gallery.querySelectorAll('[data-step]')];
    const opener = gallery.querySelector('.object-gallery__image-button');
    let index = 0;

    function show(next) {
        index = Math.max(0, Math.min(thumbs.length - 1, next));
        const active = thumbs[index];
        const src = active.querySelector('img').getAttribute('src');
        const alt = `Кровля ЦОД «Калининский», фотография ${index + 1}`;
        const label = `${String(index + 1).padStart(2, '0')} / ${String(thumbs.length).padStart(2, '0')}`;
        main.src = fullImage.src = src;
        main.alt = fullImage.alt = alt;
        count.textContent = fullCount.textContent = label;
        thumbs.forEach((button, i) => button.setAttribute('aria-current', String(i === index)));
        controls.forEach(button => {
            button.disabled = Number(button.dataset.step) < 0 ? index === 0 : index === thumbs.length - 1;
        });
        const r = active.getBoundingClientRect();
        const rail = thumbRail.getBoundingClientRect();
        if (r.top < rail.top) thumbRail.scrollTop += r.top - rail.top;
        else if (r.bottom > rail.bottom) thumbRail.scrollTop += r.bottom - rail.bottom;
        if (r.left < rail.left) thumbRail.scrollLeft += r.left - rail.left;
        else if (r.right > rail.right) thumbRail.scrollLeft += r.right - rail.right;
    }

    thumbs.forEach((button, i) => button.addEventListener('click', () => show(i)));
    controls.forEach(button => button.addEventListener('click', () => show(index + Number(button.dataset.step))));
    opener.addEventListener('click', () => {
        show(index);
        dialog.showModal();
    });
    dialog.querySelector('.object-gallery__close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => {
        if (event.target === dialog) {
            const bounds = dialog.getBoundingClientRect();
            if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
        }
    });
    dialog.addEventListener('close', () => opener.focus());
    gallery.addEventListener('keydown', event => {
        const direction = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[event.key];
        if (direction !== undefined) {
            event.preventDefault();
            show(index + direction);
        }
    });
    let touchX = null;
    main.addEventListener('touchstart', event => { touchX = event.changedTouches[0].clientX; }, { passive: true });
    main.addEventListener('touchend', event => {
        if (touchX === null) return;
        const delta = event.changedTouches[0].clientX - touchX;
        if (Math.abs(delta) > 50) show(index + (delta < 0 ? 1 : -1));
        touchX = null;
    }, { passive: true });
    show(0);
}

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
