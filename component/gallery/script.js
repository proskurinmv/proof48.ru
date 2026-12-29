function updateGalleryIndex() {
    document.querySelectorAll('.js-gallery').forEach((gallery) => {
        /*
         * Если галерея уже была инициализирована,
         * отключаем старые обработчики.
         */
        if (gallery.__galleryAbortController) {
            gallery.__galleryAbortController.abort();
        }

        const controller = new AbortController();
        const signal = controller.signal;

        gallery.__galleryAbortController = controller;

        /*
         * Уникальный ID галереи.
         */
        if (!gallery.dataset.galleryUid) {
            gallery.dataset.galleryUid =
                'gallery-' +
                Date.now() +
                '-' +
                Math.random().toString(16).slice(2);
        }

        const galleryUid = gallery.dataset.galleryUid;

        /*
         * Удаляем старую модалку этой галереи.
         */
        document
            .querySelectorAll(
                '.js-fbx[data-gallery-uid="' + galleryUid + '"]'
            )
            .forEach((node) => {
                node.remove();
            });

        signal.addEventListener('abort', function () {
            document
                .querySelectorAll(
                    '.js-fbx[data-gallery-uid="' + galleryUid + '"]'
                )
                .forEach((node) => {
                    node.remove();
                });
        });

        /*
         * Основные элементы галереи.
         *
         * Поддерживаем как страницу объекта,
         * так и старый product-gallery.
         */
        const mainInner = gallery.querySelector(
            '.objects-page-slider__main-inner, .product-gallery__main-inner'
        );

        const mainImg = gallery.querySelector(
            '.js-gallery-main-img'
        );

        const thumbsWrap = gallery.querySelector(
            '.js-gallery-thumbs'
        );

        const thumbs = Array.from(
            gallery.querySelectorAll('.js-gallery-thumb')
        );

        const btnPrev = gallery.querySelector(
            '.js-gallery-prev'
        );

        const btnNext = gallery.querySelector(
            '.js-gallery-next'
        );

        if (
            !mainInner ||
            !mainImg ||
            !thumbsWrap ||
            !thumbs.length
        ) {
            return;
        }

        /*
         * Количество фото и видео.
         */
        const totalPhotos = thumbs.filter(
            (thumb) => !thumb.dataset.video
        ).length;

        const totalVideos = thumbs.filter(
            (thumb) => !!thumb.dataset.video
        ).length;

        /*
         * Iframe Rutube в основной области.
         */
        let mainIframe = gallery.querySelector(
            '.js-gallery-main-iframe'
        );

        if (!mainIframe) {
            mainIframe = document.createElement('iframe');

            mainIframe.className =
                'objects-page-slider__main-img js-gallery-main-iframe';

            mainIframe.setAttribute(
                'frameborder',
                '0'
            );

            mainIframe.setAttribute(
                'allow',
                'autoplay; encrypted-media; fullscreen; picture-in-picture'
            );

            mainIframe.setAttribute(
                'allowfullscreen',
                ''
            );

            mainIframe.title = 'Видео объекта';
            mainIframe.style.display = 'none';

            mainInner.appendChild(mainIframe);
        }

        /*
         * Остановить Rutube в основной области.
         */
        function stopMainIframe() {
            mainIframe.src = 'about:blank';
            mainIframe.style.display = 'none';
        }

        /*
         * Активный индекс.
         */
        function getActiveIndex() {
            return thumbs.findIndex((thumb) =>
                thumb.classList.contains('active')
            );
        }

        /*
         * Получаем данные фото или видео.
         */
        function getMediaFromButton(button) {
            const alt = button.dataset.alt || '';

            if (button.dataset.video) {
                return {
                    type: 'video',
                    src: button.dataset.video || '',
                    alt: alt
                };
            }

            return {
                type: 'image',

                src:
                    button.dataset.full ||
                    button.querySelector('img')?.src ||
                    '',

                alt: alt
            };
        }

        /*
         * Только переключаем active у миниатюр.
         */
        function setThumbActive(button) {
            thumbs.forEach((thumb) => {
                const active = thumb === button;

                thumb.classList.toggle(
                    'active',
                    active
                );

                thumb.setAttribute(
                    'aria-selected',
                    active ? 'true' : 'false'
                );
            });
        }

        /*
         * Плавная смена фото.
         */
        function fadeTo(src, alt) {
            mainImg.classList.add('is-fading');

            window.setTimeout(() => {
                if (src) {
                    mainImg.src = src;
                }

                mainImg.alt = alt || '';

                const removeFade = () => {
                    mainImg.classList.remove(
                        'is-fading'
                    );
                };

                mainImg.onload = removeFade;

                window.setTimeout(
                    removeFade,
                    150
                );
            }, 90);
        }

        /*
         * Выбор фото / видео.
         */
        function setActive(
            button,
            options = {}
        ) {
            const syncOnly =
                !!options.syncOnly;

            const media =
                getMediaFromButton(button);

            setThumbActive(button);

            /*
             * VIDEO
             */
            if (media.type === 'video') {
                mainImg.style.display = 'none';

                mainIframe.src =
                    media.src || '';

                mainIframe.style.display =
                    'block';

                revealThumb(button);

                return;
            }

            /*
             * PHOTO
             */
            stopMainIframe();

            mainImg.style.display = 'block';

            if (syncOnly) {
                mainImg.src =
                    media.src || '';

                mainImg.alt =
                    media.alt || '';

            } else {
                fadeTo(
                    media.src,
                    media.alt
                );
            }

            if (!syncOnly || getActiveIndex() !== 0) revealThumb(button);
        }

        /*
         * Прокрутка вертикальных миниатюр.
         */
        function revealThumb(button) {
            if (!thumbsWrap.contains(button)) return;
            const item = button.getBoundingClientRect();
            const rail = thumbsWrap.getBoundingClientRect();
            const top = item.top < rail.top ? item.top - rail.top : item.bottom > rail.bottom ? item.bottom - rail.bottom : 0;
            const left = item.left < rail.left ? item.left - rail.left : item.right > rail.right ? item.right - rail.right : 0;
            if (top || left) thumbsWrap.scrollBy({top, left, behavior: 'smooth'});
        }

        function scrollThumbsBy(direction) {
            const step =
                (thumbs[0]?.offsetHeight || 80) +
                14;

            thumbsWrap.scrollBy({
                top: direction * step,
                behavior: 'smooth'
            });
        }

        /*
         * Состояние стрелок миниатюр.
         */
        function updateThumbArrows() {
            const maxScroll =
                thumbsWrap.scrollHeight -
                thumbsWrap.clientHeight;

            const atTop =
                thumbsWrap.scrollTop <= 1;

            const atBottom =
                thumbsWrap.scrollTop >=
                maxScroll - 1;

            btnPrev?.classList.toggle(
                'is-disabled',
                atTop || maxScroll <= 0
            );

            btnNext?.classList.toggle(
                'is-disabled',
                atBottom || maxScroll <= 0
            );
            if (btnPrev) btnPrev.disabled = atTop || maxScroll <= 0;
            if (btnNext) btnNext.disabled = atBottom || maxScroll <= 0;
        }

        /*
         * =====================================
         * FBX
         * =====================================
         */

        const fbx =
            document.createElement('div');

        fbx.className =
            'fbx js-fbx';

        fbx.dataset.galleryUid =
            galleryUid;

        fbx.innerHTML = `
            <div
                class="fbx__overlay-close js-fbx-close"
                aria-hidden="true"
            ></div>

            <div
                class="fbx__dialog"
                role="dialog"
                aria-modal="true"
                aria-label="Галерея"
            >

                <aside class="fbx__side">

                    <div class="fbx__side-head">
                        <span
                            class="fbx__count js-fbx-total"
                        ></span>
                    </div>

                    <div
                        class="fbx__thumbs js-fbx-thumbs"
                    ></div>

                </aside>

                <div class="fbx__main">

                    <button
                        class="button button-circle fbx__close js-fbx-close"
                        type="button"
                        aria-label="Закрыть"
                    >
                        <svg aria-hidden="true">
                            <use
                                xlink:href="#icon_close"
                            ></use>
                        </svg>
                    </button>

                    <button
                        class="button button-circle fbx__nav fbx__nav-prev js-fbx-prev"
                        type="button"
                        aria-label="Назад"
                    >
                        <svg aria-hidden="true">
                            <use
                                xlink:href="#icon_arrow_right"
                            ></use>
                        </svg>
                    </button>

                    <button
                        class="button button-circle fbx__nav fbx__nav-next js-fbx-next"
                        type="button"
                        aria-label="Вперед"
                    >
                        <svg aria-hidden="true">
                            <use
                                xlink:href="#icon_arrow_right"
                            ></use>
                        </svg>
                    </button>

                    <div class="fbx__img-wrap">

                        <img
                            class="fbx__img js-fbx-img"
                            alt=""
                        >

                    </div>

                    <div
                        class="fbx__caption js-fbx-caption"
                    ></div>

                </div>

            </div>
        `;

        document.body.appendChild(fbx);

        const fbxThumbs =
            fbx.querySelector(
                '.js-fbx-thumbs'
            );

        const fbxImg =
            fbx.querySelector(
                '.js-fbx-img'
            );

        const fbxCaption =
            fbx.querySelector(
                '.js-fbx-caption'
            );

        const fbxTotal =
            fbx.querySelector(
                '.js-fbx-total'
            );

        const fbxPrev =
            fbx.querySelector(
                '.js-fbx-prev'
            );

        const fbxNext =
            fbx.querySelector(
                '.js-fbx-next'
            );

        const closeButtons =
            Array.from(
                fbx.querySelectorAll(
                    '.js-fbx-close'
                )
            );

        /*
         * Rutube iframe внутри FBX.
         */
        const fbxIframe =
            document.createElement(
                'iframe'
            );

        fbxIframe.className =
            'fbx__img js-fbx-iframe';

        fbxIframe.setAttribute(
            'frameborder',
            '0'
        );

        fbxIframe.setAttribute(
            'allow',
            'autoplay; encrypted-media; fullscreen; picture-in-picture'
        );

        fbxIframe.setAttribute(
            'allowfullscreen',
            ''
        );

        fbxIframe.title = 'Видео объекта';
        fbxIframe.style.display =
            'none';

        fbxImg.parentElement.appendChild(
            fbxIframe
        );

        /*
         * Остановить Rutube в FBX.
         */
        function stopFbxIframe() {
            fbxIframe.src = 'about:blank';

            fbxIframe.style.display =
                'none';
        }

        /*
         * Миниатюры внутри FBX.
         */
        fbxThumbs.replaceChildren(...thumbs.map((thumb, index) => {
            const button = document.createElement('button');
            button.className = 'fbx__thumb js-fbx-thumb';
            button.type = 'button';
            button.dataset.index = String(index);
            button.setAttribute('aria-label', thumb.dataset.alt || `Фото ${index + 1}`);
            const preview = thumb.querySelector('img');
            if (preview) button.appendChild(preview.cloneNode(true));
            return button;
        }));

        const fbxThumbButtons =
            Array.from(
                fbx.querySelectorAll(
                    '.js-fbx-thumb'
                )
            );

        let currentIndex = 0;
        let lastFocus = null;

        /*
         * Блокировка страницы.
         */
        function lockScroll(lock) {
            document.documentElement
                .style
                .overflow =
                lock
                    ? 'hidden'
                    : '';
        }

        /*
         * Отрисовка текущего элемента FBX.
         */
        function renderFbx() {
            const button =
                thumbs[currentIndex];

            if (!button) {
                return;
            }

            const media =
                getMediaFromButton(
                    button
                );

            /*
             * Счетчик.
             */
            if (totalVideos > 0) {
                fbxTotal.textContent =
                    `${totalPhotos} фото | ${totalVideos} видео`;

            } else {
                fbxTotal.textContent =
                    `${totalPhotos} фото`;
            }

            fbxCaption.textContent =
                media.alt || '';

            /*
             * VIDEO
             */
            if (media.type === 'video') {
                fbxImg.style.display =
                    'none';

                fbxIframe.src =
                    media.src || '';

                fbxIframe.style.display =
                    'block';

                /*
                 * Основное видео останавливаем,
                 * чтобы одновременно не играло
                 * два Rutube.
                 */
                stopMainIframe();

            } else {
                /*
                 * PHOTO
                 */
                stopFbxIframe();

                fbxImg.style.display =
                    'block';

                fbxImg.src =
                    media.src || '';

                fbxImg.alt =
                    media.alt || '';
            }

            /*
             * Синхронизируем active.
             */
            setThumbActive(button);

            /*
             * Active в FBX.
             */
            fbxThumbButtons.forEach(
                (thumbButton) => {

                    thumbButton.classList.toggle(
                        'active',

                        Number(
                            thumbButton.dataset.index
                        ) === currentIndex
                    );
                }
            );

            fbxThumbButtons[
                currentIndex
                ]?.scrollIntoView({
                block: 'nearest',
                inline: 'nearest',
                behavior: 'smooth'
            });

            /*
             * Стрелки FBX.
             */
            fbxPrev?.classList.toggle(
                'is-disabled',
                currentIndex === 0
            );

            fbxNext?.classList.toggle(
                'is-disabled',

                currentIndex ===
                thumbs.length - 1
            );
        }

        /*
         * Открыть FBX.
         */
        function openFbx(index) {
            lastFocus =
                document.activeElement;

            currentIndex =
                Math.max(
                    0,

                    Math.min(
                        index,
                        thumbs.length - 1
                    )
                );

            fbx.classList.add(
                'is-open'
            );

            lockScroll(true);

            renderFbx();
            fbx.querySelector(".fbx__close").focus();
        }

        /*
         * Закрыть FBX.
         */
        function closeFbx() {
            fbx.classList.remove(
                'is-open'
            );

            lockScroll(false);

            /*
             * Останавливаем Rutube
             * внутри модалки.
             */
            stopFbxIframe();

            /*
             * Возвращаем выбранный элемент
             * в основную галерею.
             */
            const button =
                thumbs[currentIndex];

            if (button) {
                setActive(
                    button,
                    {
                        syncOnly: true
                    }
                );
            }

            if (
                lastFocus &&
                typeof lastFocus.focus ===
                'function'
            ) {
                lastFocus.focus();
            }
        }

        /*
         * Следующий / предыдущий
         * элемент FBX.
         */
        function goFbx(direction) {
            const nextIndex =
                currentIndex +
                direction;

            if (
                nextIndex < 0 ||
                nextIndex >=
                thumbs.length
            ) {
                return;
            }

            currentIndex =
                nextIndex;

            renderFbx();
        }

        /*
         * =====================================
         * КЛИКИ ОСНОВНОЙ ГАЛЕРЕИ
         * =====================================
         */

        gallery.addEventListener(
            'click',

            function (event) {
                const thumbButton =
                    event.target.closest(
                        '.js-gallery-thumb'
                    );

                /*
                 * Клик по миниатюре.
                 */
                if (
                    thumbButton &&
                    gallery.contains(
                        thumbButton
                    ) &&
                    !mainInner.contains(
                        thumbButton
                    )
                ) {
                    const thumbIndex =
                        thumbs.indexOf(
                            thumbButton
                        );

                    setActive(
                        thumbButton
                    );

                    /*
                     * ВАЖНО:
                     *
                     * Rutube iframe не передает
                     * click родителю.
                     *
                     * Поэтому при клике
                     * на видео-превью
                     * сразу открываем FBX.
                     */
                    if (
                        thumbButton.dataset.video &&
                        thumbIndex !== -1
                    ) {
                        openFbx(
                            thumbIndex
                        );
                    }

                    return;
                }

                /*
                 * Клик по большой фотографии.
                 */
                const mainHit =
                    event.target.closest(
                        '.objects-page-slider__main-inner, .product-gallery__main-inner'
                    );

                if (
                    mainHit &&
                    gallery.contains(
                        mainHit
                    )
                ) {
                    const activeIndex =
                        getActiveIndex();

                    const activeButton =
                        thumbs[
                            activeIndex === -1
                                ? 0
                                : activeIndex
                            ];

                    /*
                     * Для фото открываем FBX.
                     *
                     * Видео уже открывается
                     * при клике на превью.
                     */
                    if (
                        !activeButton
                            ?.dataset
                            .video
                    ) {
                        openFbx(
                            activeIndex === -1
                                ? 0
                                : activeIndex
                        );
                    }
                }
            },

            {
                signal
            }
        );

        /*
         * Стрелки миниатюр.
         */
        mainInner.addEventListener('keydown', (event) => {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                openFbx(Math.max(0, getActiveIndex()));
            }
        }, {signal});

        btnPrev?.addEventListener(
            'click',

            function () {
                scrollThumbsBy(-1);

                window.setTimeout(
                    updateThumbArrows,
                    220
                );
            },

            {
                signal
            }
        );

        btnNext?.addEventListener(
            'click',

            function () {
                scrollThumbsBy(1);

                window.setTimeout(
                    updateThumbArrows,
                    220
                );
            },

            {
                signal
            }
        );

        thumbsWrap.addEventListener(
            'scroll',
            updateThumbArrows,
            {
                passive: true,
                signal
            }
        );

        window.addEventListener(
            'resize',
            updateThumbArrows,
            {
                signal
            }
        );

        /*
         * =====================================
         * FBX EVENTS
         * =====================================
         */

        /*
         * Миниатюры FBX.
         */
        fbxThumbs.addEventListener(
            'click',

            function (event) {
                const thumbButton =
                    event.target.closest(
                        '.js-fbx-thumb'
                    );

                if (!thumbButton) {
                    return;
                }

                currentIndex =
                    Number(
                        thumbButton.dataset.index
                    );

                renderFbx();
            },

            {
                signal
            }
        );

        /*
         * Стрелки FBX.
         */
        fbxPrev?.addEventListener(
            'click',

            function () {
                goFbx(-1);
            },

            {
                signal
            }
        );

        fbxNext?.addEventListener(
            'click',

            function () {
                goFbx(1);
            },

            {
                signal
            }
        );

        /*
         * Закрытие FBX.
         */
        closeButtons.forEach(
            (button) => {

                button.addEventListener(
                    'click',
                    closeFbx,
                    {
                        signal
                    }
                );
            }
        );

        /*
         * Клавиатура.
         */
        document.addEventListener(
            'keydown',

            function (event) {
                if (
                    !fbx.classList.contains(
                        'is-open'
                    )
                ) {
                    return;
                }

                if (
                    event.key ===
                    'Escape'
                ) {
                    closeFbx();
                }

                if (
                    event.key ===
                    'ArrowLeft'
                ) {
                    goFbx(-1);
                }

                if (
                    event.key ===
                    'ArrowRight'
                ) {
                    goFbx(1);
                }
            },

            {
                signal
            }
        );

        /*
         * Swipe.
         */
        const swipeTarget =
            fbx.querySelector(
                '.fbx__img-wrap'
            );

        let startX = 0;
        let startY = 0;

        swipeTarget.addEventListener(
            'touchstart',

            function (event) {
                const touch =
                    event.touches[0];

                startX =
                    touch.clientX;

                startY =
                    touch.clientY;
            },

            {
                passive: true,
                signal
            }
        );

        swipeTarget.addEventListener(
            'touchend',

            function (event) {
                if (
                    !fbx.classList.contains(
                        'is-open'
                    )
                ) {
                    return;
                }

                const touch =
                    event.changedTouches[0];

                const diffX =
                    touch.clientX -
                    startX;

                const diffY =
                    touch.clientY -
                    startY;

                if (
                    Math.abs(diffX) >
                    40 &&

                    Math.abs(diffX) >
                    Math.abs(diffY)
                ) {
                    if (diffX < 0) {
                        goFbx(1);

                    } else {
                        goFbx(-1);
                    }
                }
            },

            {
                passive: true,
                signal
            }
        );

        /*
         * Первый запуск.
         */
        updateThumbArrows();
        const observer = new ResizeObserver(updateThumbArrows);
        observer.observe(thumbsWrap);
        signal.addEventListener("abort", () => observer.disconnect(), {once: true});

        const startIndex =
            getActiveIndex();

        setActive(
            thumbs[
                startIndex === -1
                    ? 0
                    : startIndex
                ],

            {
                syncOnly: true
            }
        );
    });
}


/*
 * Запуск галереи.
 */
if (
    document.readyState ===
    'loading'
) {
    document.addEventListener(
        'DOMContentLoaded',
        updateGalleryIndex
    );

} else {
    updateGalleryIndex();
}