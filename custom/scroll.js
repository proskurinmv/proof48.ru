/* PROOF — Universal scroll experience */

(() => {
    'use strict';

    function initProofMotion() {
        const root = document.documentElement;
        const main = document.querySelector('main');

        if (!main || main.dataset.proofMotionReady === 'true') {
            return;
        }

        main.dataset.proofMotionReady = 'true';

        const hasClass = (el, pattern) => [...el.classList].some(name => pattern.test(name));

        const hero = [...main.querySelectorAll('section, [data-hero]')]
            .find(el => el.hasAttribute('data-hero') || hasClass(el, /(?:^hero$|__hero$)/i));

        const reduced = matchMedia('(prefers-reduced-motion: reduce)');

        const desktop = matchMedia('(min-width: 1201px) and (min-height: 720px) and (pointer: fine)');

        const progressBar = document.querySelector('.scroll-progress__bar');

        /* Automatic BEM detection */

        const cardClass = /(?:__card|__[a-z0-9-]+-card|__benefit)$/i;
        const itemClass = /__item$/i;
        const listClass = /__list$/i;
        const imageClass = /(?:__media|__gallery-item|__image-wrap)$/i;
        const contentClass = /(?:__description|_{1,2}eyebrow-row|__map-panel)$/i;
        const backgroundClass = /(?:__background|__hero-background)$/i;
        const heroImageClass = /(?:hero__image|__hero-image)$/i;

        const excluded = ['nav', 'footer', 'header', 'form', '[role="navigation"]', '[role="banner"]', '[role="contentinfo"]', '[data-motion-ignore]', '.breadcrumbs', '.stats'].join(', ');

        const revealTypes = new Map();
        const sectionHeadings = new Set();

        /* Section detection */

        const topSection = el => {
            let outer = null;

            for (let parent = el; parent && parent !== main; parent = parent.parentElement) {
                if (parent.tagName === 'SECTION') {
                    outer = parent;
                }
            }

            return outer;
        };

        const belongsToList = (el, section) => {
            for (let parent = el.parentElement; parent && parent !== section; parent = parent.parentElement) {
                if (hasClass(parent, listClass)) {
                    return true;
                }
            }

            return false;
        };

        const insideReveal = el => {
            for (let parent = el.parentElement; parent && parent !== main; parent = parent.parentElement) {
                if (revealTypes.has(parent)) {
                    return true;
                }
            }

            return false;
        };

        /* Parallax layers */

        const backgroundLayers = [...main.querySelectorAll('[class*="__background"], ' + '[class*="hero__image"], ' + '[class*="__hero-image"], ' + '[class*="__hero-background"], ' + '[data-parallax]')];

        const images = backgroundLayers.filter(el => {
            const section = el.closest('section');

            if (!section || section === el || !main.contains(section) || el.closest(excluded)) {
                return false;
            }

            if (el.hasAttribute('data-parallax')) {
                return true;
            }

            if (hero && hero.contains(el) && hasClass(el, heroImageClass)) {
                return true;
            }

            if (!hasClass(el, backgroundClass)) {
                return false;
            }

            if (el.matches('img, video')) {
                return true;
            }

            if (el.matches('picture')) {
                return (!!el.querySelector('img') && ![...el.querySelectorAll('img')].some(img => hasClass(img, backgroundClass)));
            }

            return (!el.textContent.trim() && !el.querySelector('a, button, input, select, textarea, ' + 'form, [tabindex], [contenteditable]') && !backgroundLayers.some(child => child !== el && el.contains(child)) && getComputedStyle(el).backgroundImage !== 'none');
        });

        const parallaxElements = images.filter(el => !images.some(parent => parent !== el && parent.contains(el)));

        const parallaxSet = new Set(parallaxElements);

        const originalTransforms = new Map(parallaxElements.map(el => [el, el.style.transform]));

        /* Reveal elements */

        for (const el of main.querySelectorAll('h2, [class], [data-reveal]')) {
            const section = topSection(el);
            const explicit = el.hasAttribute('data-reveal');

            if (el.closest('[data-motion-ignore]') || parallaxSet.has(el) || insideReveal(el)) {
                continue;
            }

            if (!explicit && (!section || hero?.contains(el) || el.closest(excluded))) {
                continue;
            }

            let type;

            if (explicit) {
                const value = el.dataset.reveal;

                if (value === 'none' || value === 'false') {
                    continue;
                }

                type = ['card', 'image'].includes(value) ? value : 'content';

            } else if (hasClass(el, cardClass) || (hasClass(el, itemClass) && belongsToList(el, section))) {
                type = 'card';

            } else if (hasClass(el, imageClass)) {
                type = 'image';

            } else if (hasClass(el, contentClass) || (el.tagName === 'H2' && !sectionHeadings.has(section))) {
                type = 'content';
            }

            if (type) {
                revealTypes.set(el, type);

                if (el.tagName === 'H2') {
                    sectionHeadings.add(section);
                }
            }
        }

        const reveals = [...revealTypes.keys()];

        const motionType = el => revealTypes.get(el);

        const stagger = el => {
            const siblings = [...el.parentElement.children].filter(child => revealTypes.has(child));

            return Math.max(0, Math.min(siblings.indexOf(el), 3)) * 70;
        };

        let observer;
        let frame = 0;
        let cleanupGsap = null;
        let librariesReady = false;
        let librariesLoading = false;

        const heroAnimations = [];

        /* Scroll progress */

        const formatProgress = () => {
            const max = root.scrollHeight - innerHeight;

            const fraction = max > 0 ? Math.max(0, Math.min(1, scrollY / max)) : 0;

            if (progressBar) {
                progressBar.style.transform = `scaleX(${fraction})`;
            }
        };

        /* Native parallax */

        const restoreParallax = () => {
            parallaxElements.forEach(el => {
                el.style.transform = originalTransforms.get(el) || '';
            });
        };

        const nativeParallax = () => {
            if (reduced.matches || !desktop.matches || cleanupGsap) {
                return;
            }

            const positions = parallaxElements.flatMap(img => {
                const section = img.closest('section');

                return section ? [{
                    img, rect: section.getBoundingClientRect()
                }] : [];
            });

            positions.forEach(({img, rect}) => {
                if (rect.bottom < 0 || rect.top > innerHeight) {
                    return;
                }

                const amount = Math.max(-1, Math.min(1, (innerHeight / 2 - (rect.top + rect.height / 2)) / (innerHeight / 2 + rect.height / 2)));

                img.style.transform = `translate3d(0, ${amount * 44}px, 0) scale(1.08)`;
            });
        };

        /* Request animation frame */

        const onFrame = () => {
            frame = 0;

            formatProgress();
            nativeParallax();
        };

        const schedule = () => {
            if (!frame) {
                frame = requestAnimationFrame(onFrame);
            }
        };

        /* Clear native effects */

        const clearNative = () => {
            observer?.disconnect();

            root.classList.remove('motion-native');

            reveals.forEach(el => {
                el.removeAttribute('data-motion-pending');
                el.removeAttribute('data-motion-visible');
                el.removeAttribute('data-motion-type');

                el.style.removeProperty('--motion-delay');
            });

            restoreParallax();
        };

        /* Native reveal */

        const showElement = el => {
            el.removeAttribute('data-motion-pending');
            el.setAttribute('data-motion-visible', '');
        };

        const hideElement = el => {
            el.removeAttribute('data-motion-visible');

            el.setAttribute('data-motion-pending', motionType(el));
        };

        const startNative = () => {
            if (reduced.matches || !('IntersectionObserver' in window)) {
                return;
            }

            root.classList.add('motion-native');

            observer?.disconnect();

            observer = new IntersectionObserver(entries => {
                entries.forEach(entry => {
                    const el = entry.target;

                    if (entry.isIntersecting) {
                        showElement(el);
                    } else if (!el.contains(document.activeElement)) {
                        hideElement(el);
                    }
                });
            }, {
                rootMargin: '-8% 0px -8% 0px', threshold: 0.08
            });

            reveals.forEach(el => {
                el.style.setProperty('--motion-delay', `${stagger(el)}ms`);

                el.setAttribute('data-motion-type', motionType(el));

                if (el.contains(document.activeElement)) {
                    showElement(el);
                } else {
                    hideElement(el);
                }

                observer.observe(el);
            });

            schedule();
        };

        /* Keyboard accessibility */

        main.addEventListener('focusin', event => {
            if (event.target instanceof Element) {
                const el = event.target.closest('[data-motion-pending]');

                if (el) {
                    showElement(el);
                }
            }
        });

        /* GSAP and Lenis */

        const startGsap = () => {
            if (!librariesReady || reduced.matches || cleanupGsap) {
                return;
            }

            const {gsap, ScrollTrigger, Lenis} = window;

            clearNative();

            gsap.registerPlugin(ScrollTrigger);

            const mm = gsap.matchMedia();

            startNative();

            try {
                mm.add('(min-width: 1201px) and (min-height: 720px) and (pointer: fine)', () => {
                    const lenis = new Lenis({
                        smoothWheel: true,
                        syncTouch: false,
                        autoRaf: false,
                        anchors: true,
                        lerp: .12,
                        wheelMultiplier: .9
                    });

                    lenis.on('scroll', ScrollTrigger.update);

                    const tick = time => {
                        lenis.raf(time * 1000);
                    };

                    gsap.ticker.add(tick);

                    parallaxElements.forEach(img => {
                        const section = img.closest('section');

                        if (!section) return;

                        gsap.fromTo(img, {
                            y: -32, scale: 1.08
                        }, {
                            y: 32, scale: 1.08, ease: 'none',

                            scrollTrigger: {
                                trigger: section, start: 'top bottom', end: 'bottom top', scrub: .8
                            }
                        });
                    });

                    return () => {
                        gsap.ticker.remove(tick);
                        lenis.destroy();
                    };
                });
            } catch (error) {
                mm.revert();
                restoreParallax();
                schedule();

                return;
            }

            cleanupGsap = () => {
                mm.revert();
                clearNative();

                cleanupGsap = null;
            };

            document.fonts?.ready.then(() => {
                if (cleanupGsap) {
                    ScrollTrigger.refresh();
                }
            });

            window.addEventListener('load', () => {
                if (cleanupGsap) {
                    ScrollTrigger.refresh();
                }
            }, {once: true});

            ScrollTrigger.refresh();
        };

        /* CDN loader */

        const loadScript = (src, check) => new Promise((resolve, reject) => {
            if (check()) {
                resolve();
                return;
            }

            const script = document.createElement('script');

            script.src = src;
            script.async = true;

            const timeout = setTimeout(() => {
                script.remove();

                reject(new Error('CDN timeout'));
            }, 5000);

            script.onload = () => {
                clearTimeout(timeout);

                check() ? resolve() : reject(new Error('Missing library'));
            };

            script.onerror = () => {
                clearTimeout(timeout);

                script.remove();

                reject(new Error('CDN unavailable'));
            };

            document.head.append(script);
        });

        /* Load libraries */

        const loadLibraries = async () => {
            if (librariesLoading || librariesReady || reduced.matches) {
                return;
            }

            librariesLoading = true;

            try {
                await Promise.all([loadScript('https://cdn.jsdelivr.net/npm/lenis@1.3.27/dist/lenis.min.js', () => window.Lenis),

                    loadScript('https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/gsap.min.js', () => window.gsap).then(() => loadScript('https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/ScrollTrigger.min.js', () => window.ScrollTrigger))]);

                librariesReady = true;

                startGsap();

            } catch (error) {
                /* Native fallback remains active. */
            } finally {
                librariesLoading = false;
            }
        };

        /* Motion preferences */

        const applyPreference = () => {
            if (reduced.matches) {
                heroAnimations.forEach(animation => {
                    animation.cancel();
                });

                cleanupGsap?.();

                clearNative();

            } else if (librariesReady) {
                startGsap();

            } else {
                startNative();

                loadLibraries();
            }

            schedule();
        };

        /* Events */

        window.addEventListener('scroll', schedule, {passive: true});

        window.addEventListener('resize', schedule, {passive: true});

        desktop.addEventListener('change', () => {
            if (!desktop.matches && !cleanupGsap) {
                restoreParallax();
            }

            schedule();
        });

        reduced.addEventListener('change', applyPreference);

        applyPreference();

        /* Universal Hero animation */

        if (hero && !reduced.matches && scrollY < 30 && !location.hash) {
            const heroItems = [...hero.querySelectorAll('h1, [class]')].filter(el => {
                if (revealTypes.has(el) || insideReveal(el) || el.closest('[data-motion-ignore]')) {
                    return false;
                }

                return (el.tagName === 'H1' || hasClass(el, /(?:hero__(?:eyebrow|title|description|actions)|__hero-(?:eyebrow|title|description|actions)|^stats__item)$/i));
            });

            heroItems.forEach((el, i) => {
                const animation = el.animate?.([{
                    opacity: .15, transform: 'translateY(18px)'
                }, {
                    opacity: 1, transform: 'translateY(0)'
                }], {
                    duration: 780, delay: Math.min(i, 5) * 85, easing: 'cubic-bezier(.22, 1, .36, 1)', fill: 'backwards'
                });

                if (animation) {
                    heroAnimations.push(animation);
                }
            });
        }
    }

    /* Initialization */

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initProofMotion, {once: true});
    } else {
        initProofMotion();
    }
})();