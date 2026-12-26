(function () {
    'use strict';

    const preloader = document.querySelector('.vienna-preloader');
    if (preloader) {
        const hidePreloader = () => {
            window.setTimeout(() => preloader.classList.add('is-hidden'), 350);
        };
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', hidePreloader, { once: true });
        } else {
            hidePreloader();
        }
    }

    document.addEventListener('DOMContentLoaded', () => {
        const header = document.querySelector('.vienna-header');

    window.addEventListener('scroll', () => {
        if (!header) return;
        header.classList.toggle('is-fixed', window.scrollY > window.innerHeight * 0.75);
    }, { passive: true });

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                revealObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.reveal').forEach((element) => revealObserver.observe(element));

    const panels = document.querySelectorAll('.explore-panel');
    panels.forEach((panel) => {
        panel.addEventListener('mouseenter', () => {
            panels.forEach((item) => item.classList.remove('is-active'));
            panel.classList.add('is-active');
        });
    });

    const giftingTrigger = document.querySelector('[data-gifting-trigger]');
    const giftingDialog = document.getElementById('gifting-coming-soon');

    giftingTrigger?.addEventListener('click', (event) => {
        event.preventDefault();
        if (giftingDialog?.showModal) giftingDialog.showModal();
    });

    document.querySelectorAll('[data-close-gifting]').forEach((button) => {
        button.addEventListener('click', () => giftingDialog?.close());
    });

    giftingDialog?.addEventListener('click', (event) => {
        if (event.target === giftingDialog) giftingDialog.close();
    });

    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const heroMedia = document.querySelector('.hero-media');
        window.addEventListener('scroll', () => {
            const y = window.scrollY;
            if (heroMedia && y < window.innerHeight) heroMedia.style.transform = `translateY(${y * 0.12}px)`;
        }, { passive: true });
    }
    });
})();
