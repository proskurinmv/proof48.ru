(() => {
    'use strict';
    const root = document.querySelector('.liquid-roof');
    if (!root) return;

    const callback = root.querySelector('#liquid-callback');
    const example = root.querySelector('#liquid-example');
    let opener = null;

    const openDialog = (dialog, trigger) => {
        if (!dialog || dialog.open || typeof dialog.showModal !== 'function') return;
        opener = trigger;
        dialog.showModal();
    };

    document.addEventListener('click', event => {
        const callbackTrigger = event.target.closest('[data-liquid-open]');
        if (callbackTrigger && callback) {
            event.preventDefault();
            openDialog(callback, callbackTrigger);
        }
        const exampleTrigger = event.target.closest('[data-liquid-case]');
        if (exampleTrigger && root.contains(exampleTrigger)) openDialog(example, exampleTrigger);
    });

    for (const dialog of [callback, example]) {
        if (!dialog) continue;
        dialog.querySelectorAll('[data-liquid-close]').forEach(button => {
            button.addEventListener('click', () => dialog.close());
        });
        dialog.addEventListener('click', event => {
            if (event.target !== dialog) return;
            const bounds = dialog.getBoundingClientRect();
            if (event.clientX < bounds.left || event.clientX > bounds.right ||
                event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
        });
        dialog.addEventListener('close', () => {
            if (opener?.isConnected && opener.getClientRects().length) opener.focus();
            opener = null;
        });
    }

    for (const form of root.querySelectorAll('[data-liquid-form]')) {
        const phone = form.querySelector('[name="phone"]');
        const consent = form.querySelector('[name="consent"]');
        const error = form.querySelector('[data-liquid-error]');
        const success = form.querySelector('[data-liquid-success]');
        const fileInput = form.querySelector('[type="file"]');
        const fileLabel = form.querySelector('[data-liquid-filename]');
        if (!phone || !consent || !error || !success) continue;

        const clearError = () => {
            form.querySelectorAll('[aria-invalid]').forEach(field => field.removeAttribute('aria-invalid'));
            error.hidden = true;
            error.textContent = '';
        };
        const fail = (field, message) => {
            field.setAttribute('aria-invalid', 'true');
            error.textContent = message;
            error.hidden = false;
            field.focus();
        };
        form.addEventListener('input', () => { clearError(); success.hidden = true; });
        consent.addEventListener('change', clearError);
        if (fileInput && fileLabel) {
            fileInput.addEventListener('change', () => {
                fileLabel.textContent = fileInput.files?.[0]?.name || 'Прикрепить файл';
            });
        }
        form.addEventListener('submit', event => {
            event.preventDefault();
            clearError();
            success.hidden = true;
            const name = form.querySelector('[name="name"]');
            if (name?.required && !name.value.trim()) {
                fail(name, 'Укажите ваше имя');
                return;
            }
            const digits = phone.value.replace(/\D/g, '');
            if (!/^\+?[\d\s()\-]+$/.test(phone.value.trim()) ||
                !((digits.length === 11 && /^[78]/.test(digits)) || digits.length === 10)) {
                fail(phone, 'Укажите корректный номер телефона');
                return;
            }
            if (!consent.checked) {
                fail(consent, 'Подтвердите согласие на обработку персональных данных');
                return;
            }
            const area = form.querySelector('[name="area"]');
            if (area && !area.checkValidity()) { fail(area, 'Укажите корректную площадь кровли'); return; }
            // Local demo only. Never send or store contact data here.
            form.reset();
            if (fileLabel) fileLabel.textContent = 'Прикрепить файл';
            success.hidden = false;
        });
    }
})();
