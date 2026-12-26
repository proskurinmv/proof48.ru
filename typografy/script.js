// aside scroll
document.addEventListener('DOMContentLoaded', () => {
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

//

const share = document.querySelector('.share');
const shareButton = share.querySelector('.share__button');
const shareMenu = share.querySelector('.share__dropdown');
const copyButton = share.querySelector('[data-share="copy"]');
const copyText = share.querySelector('[data-copy-text]');

const pageUrl = window.location.href;
const pageTitle = document.title;

const shareUrls = {
    vk: `https://vk.com/share.php?url=${encodeURIComponent(pageUrl)}&title=${encodeURIComponent(pageTitle)}`,
    ok: `https://connect.ok.ru/offer?url=${encodeURIComponent(pageUrl)}&title=${encodeURIComponent(pageTitle)}`,
    telegram: `https://t.me/share/url?url=${encodeURIComponent(pageUrl)}&text=${encodeURIComponent(pageTitle)}`,
    whatsapp: `https://wa.me/?text=${encodeURIComponent(`${pageTitle} ${pageUrl}`)}`,
};

share.querySelectorAll('a[data-share]').forEach((link) => {
    const service = link.dataset.share;

    link.href = shareUrls[service];
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
});

function setMenuState(isOpen) {
    share.classList.toggle('is-open', isOpen);
    shareButton.setAttribute('aria-expanded', String(isOpen));
    shareMenu.setAttribute('aria-hidden', String(!isOpen));
}

share.addEventListener('mouseenter', () => setMenuState(true));
share.addEventListener('mouseleave', () => setMenuState(false));

shareButton.addEventListener('click', () => {
    const isOpen = shareButton.getAttribute('aria-expanded') === 'true';
    setMenuState(!isOpen);
});

document.addEventListener('click', (event) => {
    if (!share.contains(event.target)) {
        setMenuState(false);
    }
});

document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
        setMenuState(false);
        shareButton.focus();
    }
});

copyButton.addEventListener('click', async () => {
    try {
        await navigator.clipboard.writeText(pageUrl);
    } catch {
        const input = document.createElement('textarea');

        input.value = pageUrl;
        input.setAttribute('readonly', '');
        input.style.position = 'fixed';
        input.style.opacity = '0';
        document.body.append(input);
        input.select();
        document.execCommand('copy');
        input.remove();
    }

    copyText.textContent = 'Ссылка скопирована';

    window.setTimeout(() => {
        copyText.textContent = 'Скопировать ссылку';
    }, 1600);
});
