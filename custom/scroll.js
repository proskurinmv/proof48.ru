/* PROOF — progressive enhancement: native motion, then Lenis + GSAP when available. */
(() => {
    'use strict';

    function initProofMotion() {
        const root = document.documentElement;
        const hero = document.querySelector('#home.hero');
        const main = hero?.closest('main');
        if (!main || main.dataset.proofMotionReady === 'true') return;
        main.dataset.proofMotionReady = 'true';
        const reduced = matchMedia('(prefers-reduced-motion: reduce)');
        const desktop = matchMedia('(min-width: 1201px) and (min-height: 720px) and (pointer: fine)');
        const progressBar = document.querySelector('.scroll-progress__bar');
        // Find complete class tokens by suffix, regardless of the Bitrix block name.
        const hasClass = (el, pattern) => [...el.classList].some(name => pattern.test(name));
        const cardClass = /(?:__card|__[a-z0-9-]+-card|__benefit)$/i;
        const itemClass = /__item$/i;
        const listClass = /__list$/i;
        const imageClass = /(?:__media|__gallery-item)$/i;
        const contentClass = /(?:__description|_{1,2}eyebrow-row|__map-panel)$/i;
        const excluded = 'nav, footer, form, [role="navigation"], [role="banner"], [role="contentinfo"], .breadcrumbs, .stats';
        const revealTypes = new Map();
        const sectionHeadings = new Set();

        const topSection = el => {
            let outer = null;
            for (let parent = el.parentElement; parent && parent !== main; parent = parent.parentElement) {
                if (parent.tagName === 'SECTION') outer = parent;
            }
            return outer;
        };
        const belongsToList = (el, section) => {
            for (let parent = el.parentElement; parent && parent !== section; parent = parent.parentElement) {
                if (hasClass(parent, listClass)) return true;
            }
            return false;
        };
        const insideReveal = (el, section) => {
            for (let parent = el.parentElement; parent && parent !== section; parent = parent.parentElement) {
                if (revealTypes.has(parent)) return true;
            }
            return false;
        };

        // Parents are visited first: a benefit animates as a whole, not icon + text.
        for (const el of main.querySelectorAll('h2, [class]')) {
            const section = topSection(el);
            if (!section || section === hero || el.closest(excluded) || insideReveal(el, section)) continue;

            let type;
            if (hasClass(el, cardClass) || (hasClass(el, itemClass) && belongsToList(el, section))) {
                type = 'card';
            } else if (hasClass(el, imageClass)) {
                type = 'image';
            } else if (hasClass(el, contentClass) || (el.tagName === 'H2' && !sectionHeadings.has(section))) {
                type = 'content';
                if (el.tagName === 'H2') sectionHeadings.add(section);
            }
            if (type) revealTypes.set(el, type);
        }
        const reveals = [...revealTypes.keys()];
        const motionType = el => revealTypes.get(el);
        const stagger = el => Math.min([...el.parentElement.children].filter(child => revealTypes.has(child)).indexOf(el), 3) * 70;

        // A background is a separate media layer; never move the section or its content.
        const sectionSelector = 'section';
        const backgroundClass = /__background$/i;
        const backgroundLayers = [...main.querySelectorAll('[class*="__background"], .hero__image')];
        const images = backgroundLayers.filter(el => {
            const section = el.closest(sectionSelector);
            if (!section || section === el || !main.contains(section) || el.closest(excluded)) return false;
            if (section === hero && el.classList.contains('hero__image')) return true;
            if (!hasClass(el, backgroundClass)) return false;
            if (el.matches('img, video')) return true;
            if (el.matches('picture')) return !!el.querySelector('img') &&
                ![...el.querySelectorAll('img')].some(img => hasClass(img, backgroundClass));
            return !el.textContent.trim() && !el.querySelector('a, button, input, select, textarea, form, [tabindex], [contenteditable]') &&
                ![...el.querySelectorAll('[class*="__background"]')].some(child => hasClass(child, backgroundClass)) &&
                getComputedStyle(el).backgroundImage !== 'none';
        });
        let observer, frame = 0, cleanupGsap = null, librariesReady = false, librariesLoading = false;
        const formatProgress = () => {
            const max = root.scrollHeight - innerHeight;
            const fraction = max > 0 ? Math.max(0, Math.min(1, scrollY / max)) : 0;
            if (progressBar) progressBar.style.transform = `scaleX(${fraction})`;
        };
        const nativeParallax = () => {
            if (reduced.matches || !desktop.matches || cleanupGsap) return;
            const positions = images.flatMap(img => {
                const section = img.closest(sectionSelector);
                return section && main.contains(section) ? [{ img, rect: section.getBoundingClientRect() }] : [];
            });
            positions.forEach(({ img, rect }) => {
                if (rect.bottom < 0 || rect.top > innerHeight) return;
                const amount = Math.max(-1, Math.min(1, (innerHeight / 2 - (rect.top + rect.height / 2)) / (innerHeight / 2 + rect.height / 2)));
                img.style.transform = `translate3d(0, ${amount * 44}px, 0) scale(1.08)`;
            });
        };
        const onFrame = () => { frame = 0; formatProgress(); nativeParallax(); };
        const schedule = () => { if (!frame) frame = requestAnimationFrame(onFrame); };
        const clearNative = () => {
            observer?.disconnect();
            root.classList.remove('motion-native');
            reveals.forEach(el => {
                el.removeAttribute('data-motion-pending');
                el.removeAttribute('data-motion-visible');
                el.style.removeProperty('--motion-delay');
            });
            images.forEach(img => img.style.removeProperty('transform'));
        };
        const startNative = () => {
            if (reduced.matches || !('IntersectionObserver' in window)) return;
            root.classList.add('motion-native');
            observer?.disconnect();
            observer = new IntersectionObserver(entries => entries.forEach(entry => {
                const el = entry.target;
                if (entry.isIntersecting) {
                    el.removeAttribute('data-motion-pending');
                    el.setAttribute('data-motion-visible', '');
                } else if (!el.contains(document.activeElement)) {
                    el.removeAttribute('data-motion-visible');
                    el.setAttribute('data-motion-pending', motionType(el));
                }
            }), { rootMargin: '-8% 0px -8% 0px', threshold: 0.08 });
            reveals.forEach(el => {
                el.style.setProperty('--motion-delay', `${Math.max(0, stagger(el))}ms`);
                el.setAttribute('data-motion-pending', motionType(el));
                observer.observe(el);
            });
            schedule();
        };
        // Keyboard navigation must never focus an invisible element.
        main.addEventListener('focusin', event => {
            const el = event.target.closest('[data-motion-pending]');
            if (el) {
                el.removeAttribute('data-motion-pending');
                el.setAttribute('data-motion-visible', '');
            }
        });
        const startGsap = () => {
            if (!librariesReady || reduced.matches || cleanupGsap) return;
            const { gsap, ScrollTrigger, Lenis } = window;
            clearNative();
            gsap.registerPlugin(ScrollTrigger);
            const mm = gsap.matchMedia();
            let lenis = null;
            let tick = null;
            // Observe actual intersection, including the independently scrolling panel bodies.
            // ScrollTrigger is used only for the outer page parallax.
            startNative();
            mm.add('(min-width: 1201px) and (min-height: 720px) and (pointer: fine)', () => {
                lenis = new Lenis({
                    smoothWheel: true,
                    syncTouch: false,
                    autoRaf: false,
                    anchors: true,
                    lerp: .12,
                    wheelMultiplier: .9
                });
                lenis.on('scroll', ScrollTrigger.update);
                tick = time => lenis?.raf(time * 1000);
                gsap.ticker.add(tick);
                images.forEach(img => {
                    const section = img.closest(sectionSelector);
                    if (!section || !main.contains(section)) return;
                    gsap.fromTo(img, { y: -32, scale: 1.08 }, { y: 32, scale: 1.08, ease: 'none', scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: .8 } });
                });
                return () => {
                    gsap.ticker.remove(tick);
                    lenis?.destroy(); lenis = null; tick = null;
                };
            });
            cleanupGsap = () => { mm.revert(); clearNative(); cleanupGsap = null; };
            document.fonts?.ready.then(() => { if (cleanupGsap) ScrollTrigger.refresh(); });
            window.addEventListener('load', () => { if (cleanupGsap) ScrollTrigger.refresh(); }, { once: true });
            ScrollTrigger.refresh();
        };
        const loadScript = (src, check) => new Promise((resolve, reject) => {
            if (check()) { resolve(); return; }
            const script = document.createElement('script');
            script.src = src; script.async = true;
            const timeout = setTimeout(() => { script.remove(); reject(new Error('CDN timeout')); }, 5000);
            script.onload = () => { clearTimeout(timeout); check() ? resolve() : reject(new Error('Missing library')); };
            script.onerror = () => { clearTimeout(timeout); script.remove(); reject(new Error('CDN unavailable')); };
            document.head.append(script);
        });
        const loadLibraries = async () => {
            if (librariesLoading || librariesReady || reduced.matches) return;
            librariesLoading = true;
            try {
                await Promise.all([
                    loadScript('https://cdn.jsdelivr.net/npm/lenis@1.3.27/dist/lenis.min.js', () => window.Lenis),
                    loadScript('https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/gsap.min.js', () => window.gsap).then(() => loadScript('https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/ScrollTrigger.min.js', () => window.ScrollTrigger))
                ]);
                librariesReady = true;
                startGsap();
            } catch (error) { /* Keep the native implementation; the site works offline. */ }
            finally { librariesLoading = false; }
        };
        const applyPreference = () => {
            if (reduced.matches) { cleanupGsap?.(); clearNative(); }
            else if (librariesReady) startGsap();
            else { startNative(); loadLibraries(); }
            schedule();
        };
        window.addEventListener('scroll', schedule, { passive: true });
        window.addEventListener('resize', schedule, { passive: true });
        desktop.addEventListener('change', () => { if (!desktop.matches && !cleanupGsap) images.forEach(img => img.style.removeProperty('transform')); schedule(); });
        reduced.addEventListener('change', applyPreference);
        applyPreference();
        if (!reduced.matches && scrollY < 30 && !location.hash) {
            const heroItems = main.querySelectorAll('.hero .hero__eyebrow, .hero .hero__title, .hero .hero__description, .hero .hero__actions, .stats .stats__item');
            heroItems.forEach((el, i) => el.animate?.([{ opacity: .15, transform: 'translateY(18px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 780, delay: Math.min(i, 5) * 85, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' }));
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initProofMotion, { once: true });
    } else {
        initProofMotion();
    }
})();
