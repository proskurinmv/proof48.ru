document.addEventListener('DOMContentLoaded', () => {
    function initShare() {
        /**
         * Данные, переданные из PHP-шаблона.
         *
         * Поддерживаются оба варианта:
         * window.componentResult = $arResult
         * window.componentResult = $arResult['ITEM']
         */
        const arResult = window.componentResult ?? {};

        const item = arResult.ITEM ?? arResult;


        /**
         * Находим блок социальных сетей.
         */
        const share = document.querySelector('.share');

        if (!share) {
            return;
        }

        const shareButton = share.querySelector('.share__btn, .share__button');
        const shareMenu = share.querySelector('.share__dropdown');

        if (!shareButton || !shareMenu) {
            return;
        }


        /**
         * Определяем устройство, поддерживающее
         * настоящее наведение курсором.
         *
         * На телефоне mouseenter использоваться не будет.
         */
        const hoverMedia = window.matchMedia(
            '(hover: hover) and (pointer: fine)'
        );

        /**
         * Убирает HTML-теги из переданного текста.
         */
        function getPlainText(value) {
            if (!value) {
                return '';
            }

            const temporaryElement =
                document.createElement('div');

            temporaryElement.innerHTML = String(value);

            return (
                temporaryElement.textContent
                || temporaryElement.innerText
                || ''
            )
                .replace(/\s+/g, ' ')
                .trim();
        }

        /**
         * Адрес страницы без якоря.
         */
        const pageUrl = (
            window.location.origin
            + window.location.pathname
            + window.location.search
        );

        const pageTitleElement =
            document.querySelector('.news-page__title, .title-h1, h1');

        /**
         * Сначала берём название из данных компонента.
         * Затем H1.
         * Затем document.title.
         */
        const pageTitle = getPlainText(
            item.NAME
            || pageTitleElement?.textContent
            || document.title
        );

        /**
         * Поддерживаем несколько возможных полей.
         */
        const pageDescription = getPlainText(
            item.DESCRIPTION
            || item.PREVIEW_TEXT
            || item.DETAIL_TEXT
            || ''
        );

        const pageImg = item.IMG_SRC || document.querySelector('.news-page__hero-image')?.src || '';

        /**
         * Формируем ссылки социальных сетей.
         */
        const shareUrls = {
            vk:
                'https://vk.com/share.php'
                + `?url=${encodeURIComponent(pageUrl)}`
                + `&title=${encodeURIComponent(pageTitle)}`
                + `&image=${encodeURIComponent(pageImg)}`
                + `&description=${encodeURIComponent(pageDescription)}`,

            ok:
                'https://connect.ok.ru/offer'
                + `?url=${encodeURIComponent(pageUrl)}`
                + `&title=${encodeURIComponent(pageTitle)}`,

            telegram:
                'https://t.me/share/url'
                + `?url=${encodeURIComponent(pageUrl)}`
                + `&text=${encodeURIComponent(pageTitle)}`,

            whatsapp:
                'https://wa.me/'
                + `?text=${encodeURIComponent(
                    `${pageTitle} ${pageUrl}`
                )}`,
        };

        /**
         * Действия меню — нативные кнопки, а не внешние ссылки.
         * Адрес сервиса используется только при явном выборе пользователя.
         * Сохраняем существующие классы, подписи и SVG.
         */
        const actions = Array.from(shareMenu.querySelectorAll('[data-share]'))
            .filter((element) => element.dataset.share === 'copy'
                || Object.prototype.hasOwnProperty.call(shareUrls, element.dataset.share))
            .map((element) => {
                if (element.tagName === 'BUTTON') {
                    element.type = 'button';
                    return element;
                }

                const button = document.createElement('button');
                button.type = 'button';

                for (const { name, value } of Array.from(element.attributes)) {
                    if (/^(class|id|role|title|aria-[\w-]+|data-[\w-]+)$/.test(name)) {
                        button.setAttribute(name, value);
                    }
                }

                // Не меняем существующие CSS-классы, убираем только
                // стандартную рамку и системный шрифт нативной кнопки.
                button.style.border = '0';
                button.style.fontFamily = 'inherit';
                button.append(...Array.from(element.childNodes));
                element.replaceWith(button);
                return button;
            });

        const copyButton = shareMenu.querySelector('[data-share="copy"]');
        const copyText = shareMenu.querySelector('[data-copy-text]');

        /**
         * Возвращает список доступных для фокуса
         * элементов внутри меню.
         */
        function getFocusableElements() {
            return Array.from(
                shareMenu.querySelectorAll(
                    [
                        'a[href]',
                        'button:not([disabled])',
                        '[tabindex]:not([tabindex="-1"])',
                    ].join(',')
                )
            ).filter((element) => !element.hidden);
        }

        /**
         * Проверяет, открыто ли меню.
         */
        function isMenuOpen() {
            return share.classList.contains('is-open');
        }

        /**
         * Открывает меню.
         */
        function openMenu({ focusFirst = false } = {}) {
            if (isMenuOpen()) {
                return;
            }

            /**
             * Сначала разрешаем взаимодействие.
             */
            shareMenu.inert = false;

            shareMenu.setAttribute(
                'aria-hidden',
                'false'
            );

            shareButton.setAttribute(
                'aria-expanded',
                'true'
            );

            /**
             * Затем визуально открываем меню.
             */
            share.classList.add('is-open');

            if (!focusFirst) {
                return;
            }

            /**
             * Ждём применения нового состояния,
             * после чего переводим фокус.
             */
            window.requestAnimationFrame(() => {
                const firstElement =
                    getFocusableElements()[0];

                firstElement?.focus();
            });
        }

        /**
         * Закрывает меню.
         */
        function closeMenu({ returnFocus = false } = {}) {
            if (!isMenuOpen()) {
                return;
            }

            const activeElement =
                document.activeElement;

            /**
             * Нельзя устанавливать aria-hidden="true",
             * пока фокус находится внутри меню.
             *
             * Сначала возвращаем фокус на кнопку.
             */
            if (
                returnFocus
                || (
                    activeElement
                    && shareMenu.contains(activeElement)
                )
            ) {
                shareButton.focus({
                    preventScroll: true,
                });
            }

            /**
             * Сначала визуально закрываем меню.
             */
            share.classList.remove('is-open');

            shareButton.setAttribute(
                'aria-expanded',
                'false'
            );

            shareMenu.setAttribute(
                'aria-hidden',
                'true'
            );

            /**
             * Запрещаем фокусировку и взаимодействие
             * с элементами закрытого меню.
             */
            shareMenu.inert = true;
        }

        /**
         * Начальное состояние.
         */
        share.classList.remove('is-open');

        shareButton.setAttribute(
            'aria-expanded',
            'false'
        );

        shareMenu.setAttribute(
            'aria-hidden',
            'true'
        );

        shareMenu.inert = true;

        /**
         * Открытие и закрытие по кнопке.
         */
        shareButton.addEventListener('click', (event) => {
            event.preventDefault();

            if (isMenuOpen()) {
                closeMenu();
            } else {
                /**
                 * При открытии кнопкой переводим фокус
                 * на первую ссылку.
                 */
                openMenu({
                    focusFirst: true,
                });
            }
        });

        /**
         * На компьютере сохраняем поведение при наведении,
         * которое раньше выполнялось через CSS :hover.
         */
        share.addEventListener('mouseenter', () => {
            if (!hoverMedia.matches) {
                return;
            }

            openMenu();
        });

        share.addEventListener('mouseleave', () => {
            if (!hoverMedia.matches) {
                return;
            }

            /**
             * Не закрываем меню, если пользователь
             * работает с ним с клавиатуры.
             */
            if (share.contains(document.activeElement)) {
                return;
            }

            closeMenu();
        });

        /**
         * Если клавиатурный фокус полностью покинул
         * блок share, закрываем меню.
         */
        share.addEventListener('focusout', () => {
            window.requestAnimationFrame(() => {
                const focusInside =
                    share.contains(document.activeElement);

                const mouseInside =
                    hoverMedia.matches
                    && share.matches(':hover');

                if (!focusInside && !mouseInside) {
                    closeMenu();
                }
            });
        });

        /**
         * Закрытие при клике вне блока.
         */
        document.addEventListener('click', (event) => {
            if (!(event.target instanceof Node)) {
                return;
            }

            if (share.contains(event.target)) {
                return;
            }

            closeMenu();
        });

        /**
         * Управление с клавиатуры.
         */
        document.addEventListener('keydown', (event) => {
            if (!isMenuOpen()) {
                return;
            }

            if (event.key === 'Escape') {
                event.preventDefault();

                closeMenu({
                    returnFocus: true,
                });

                return;
            }

            /**
             * Переключение между ссылками стрелками.
             */
            if (
                event.key !== 'ArrowDown'
                && event.key !== 'ArrowUp'
            ) {
                return;
            }

            const focusableElements =
                getFocusableElements();

            if (focusableElements.length === 0) {
                return;
            }

            event.preventDefault();

            const currentIndex =
                focusableElements.indexOf(
                    document.activeElement
                );

            let nextIndex;

            if (event.key === 'ArrowDown') {
                nextIndex =
                    currentIndex < 0
                        ? 0
                        : (
                        currentIndex + 1
                    ) % focusableElements.length;
            } else {
                nextIndex =
                    currentIndex <= 0
                        ? focusableElements.length - 1
                        : currentIndex - 1;
            }

            focusableElements[nextIndex].focus();
        });

        // Открываем сервис только по клику/клавиатуре, без фоновых запросов.
        actions.forEach((action) => {
            const url = shareUrls[action.dataset.share];
            if (!Object.prototype.hasOwnProperty.call(shareUrls, action.dataset.share)) return;

            action.addEventListener('click', (event) => {
                event.preventDefault();
                window.open(url, '_blank', 'noopener,noreferrer');
                closeMenu({ returnFocus: true });
            });
        });

        /**
         * Копирование ссылки.
         */
        copyButton?.addEventListener(
            'click',
            async () => {
                try {
                    await navigator.clipboard.writeText(
                        pageUrl
                    );
                } catch {
                    /**
                     * Резервный способ для старых браузеров
                     * и страниц без Clipboard API.
                     */
                    const textarea =
                        document.createElement('textarea');

                    textarea.value = pageUrl;
                    textarea.setAttribute(
                        'readonly',
                        ''
                    );

                    textarea.style.position = 'fixed';
                    textarea.style.left = '-9999px';
                    textarea.style.opacity = '0';

                    document.body.append(textarea);

                    textarea.select();
                    let copied = false;
                    try {
                        copied = document.execCommand('copy');
                    } catch {
                        // Буфер обмена может быть недоступен.
                    } finally {
                        textarea.remove();
                    }

                    if (!copied) {
                        if (typeof navigator.share === 'function') {
                            try {
                                await navigator.share({ title: pageTitle, url: pageUrl });
                                closeMenu({ returnFocus: true });
                                return;
                            } catch (error) {
                                if (error?.name === 'AbortError') return;
                            }
                        }
                        window.prompt('Скопируйте ссылку', pageUrl);
                        closeMenu({ returnFocus: true });
                        return;
                    }
                }

                if (copyText) {
                    copyText.textContent =
                        'Ссылка скопирована';

                    window.setTimeout(() => {
                        copyText.textContent =
                            'Скопировать ссылку';
                    }, 1600);
                }

                /**
                 * После копирования закрываем меню
                 * и возвращаем фокус на кнопку.
                 */
                closeMenu({
                    returnFocus: true,
                });
            }
        );



    }

    initShare();

    const nav = document.querySelector('.article-sidebar__block');
    const fixedHeader = document.querySelector('.header-navbar-position-wrap');

    if (!nav) return;

    const items = Array.from(nav.querySelectorAll('[data-target]'));

    const normalizeId = (value) => {
        return String(value || '').trim().replace(/^#/, '');
    };

    const getOffset = () => {
        const headerHeight = fixedHeader ? fixedHeader.offsetHeight : 90;
        return headerHeight + 16;
    };

    const sections = items
        .map((item) => {
            const id = normalizeId(item.dataset.target);
            const section = document.getElementById(id);

            if (!section) return null;

            return {
                id,
                section
            };
        })
        .filter(Boolean);

    if (!items.length || !sections.length) return;

    let isAutoScrolling = false;
    let scrollEndTimer = null;
    let targetId = null;

    const setActive = (id) => {
        items.forEach((item) => {
            const itemId = normalizeId(item.dataset.target);
            const isActive = itemId === id;

            item.classList.toggle('active', isActive);
            item.classList.toggle('is-active', isActive);
        });
    };

    const getCurrentSection = () => {
        const scrollPoint = window.scrollY + getOffset() + 20;

        const pageBottom =
            window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;

        if (pageBottom) {
            return sections[sections.length - 1].id;
        }

        let current = sections[0].id;

        sections.forEach(({ id, section }) => {
            if (scrollPoint >= section.offsetTop) {
                current = id;
            }
        });

        return current;
    };

    items.forEach((item) => {
        item.addEventListener('click', () => {
            const id = normalizeId(item.dataset.target);
            const target = document.getElementById(id);

            if (!target) return;

            isAutoScrolling = true;
            targetId = id;

            setActive(id);

            const top =
                window.pageYOffset +
                target.getBoundingClientRect().top -
                getOffset();

            window.scrollTo({
                top,
                behavior: 'smooth'
            });

            clearTimeout(scrollEndTimer);

            scrollEndTimer = setTimeout(() => {
                isAutoScrolling = false;
                targetId = null;
                setActive(getCurrentSection());
            }, 700);
        });
    });

    window.addEventListener('scroll', () => {
        if (isAutoScrolling) {
            if (targetId) {
                setActive(targetId);
            }

            clearTimeout(scrollEndTimer);

            scrollEndTimer = setTimeout(() => {
                isAutoScrolling = false;
                targetId = null;
                setActive(getCurrentSection());
            }, 120);

            return;
        }

        setActive(getCurrentSection());
    }, { passive: true });

    setActive(getCurrentSection());
});
