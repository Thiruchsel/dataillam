'use strict';

gsap.registerPlugin(ScrollTrigger);

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const touch = window.matchMedia('(hover: none)').matches;

/* ── PROGRESS BAR ── */
window.addEventListener('scroll', () => {
    document.getElementById('progress-bar').style.width =
        (window.scrollY / (document.body.scrollHeight - window.innerHeight)) * 100 + '%';
}, { passive: true });

/* ── CUSTOM CURSOR ── */
if (!touch) {
    const dot = document.getElementById('cursorDot');
    const ring = document.getElementById('cursorRing');
    let rx = 0, ry = 0, mx = 0, my = 0;

    document.addEventListener('mousemove', e => {
        mx = e.clientX;
        my = e.clientY;
        gsap.set(dot, { x: mx, y: my });
    });

    (function animateRing() {
        rx += (mx - rx) * .12;
        ry += (my - ry) * .12;
        gsap.set(ring, { x: rx, y: ry });
        requestAnimationFrame(animateRing);
    })();

    document.querySelectorAll('a, button, [tabindex="0"], .info-card, .faq-item').forEach(el => {
        el.addEventListener('mouseenter', () => ring.classList.add('is-hover'));
        el.addEventListener('mouseleave', () => ring.classList.remove('is-hover'));
    });

    document.addEventListener('mousedown', () => ring.classList.add('is-click'));
    document.addEventListener('mouseup', () => ring.classList.remove('is-click'));
    document.addEventListener('mouseleave', () => { dot.style.opacity = 0; ring.style.opacity = 0; });
    document.addEventListener('mouseenter', () => { dot.style.opacity = 1; ring.style.opacity = '.7'; });
}

/* ── NAVBAR SCROLL SHADOW ── */
const nav = document.querySelector('.site-nav');
window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 8);
}, { passive: true });

/* ── HAMBURGER MENU ── */
const hamBtn = document.getElementById('hamBtn');
const mobileNav = document.getElementById('mobileNav');

hamBtn.addEventListener('click', () => {
    const open = mobileNav.classList.toggle('open');
    hamBtn.classList.toggle('is-open', open);
    hamBtn.setAttribute('aria-expanded', open);
});

mobileNav.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
        mobileNav.classList.remove('open');
        hamBtn.classList.remove('is-open');
        hamBtn.setAttribute('aria-expanded', 'false');
    });
});

/* ── HERO ENTRANCE ANIMATION ── */
if (!reduced) {
    gsap.set(['header', '#chEyebrow', '#chTitle', '#chBody', '#contactHeroVisual'], { opacity: 0 });
    gsap.set('header', { y: -80 });
    gsap.set('#chEyebrow', { y: 24 });
    gsap.set('#chTitle', { y: 30 });
    gsap.set('#chBody', { y: 20 });
    gsap.set('#contactHeroVisual', { scale: .8 });

    gsap.timeline({ delay: .1 })
        .to('header', { y: 0, opacity: 1, duration: .65, ease: 'power3.out' })
        .to('#chEyebrow', { y: 0, opacity: 1, duration: .5 }, '-=.2')
        .to('#chTitle', { opacity: 1, y: 0, duration: .8, ease: 'power2.out' }, '-=.3')
        .to('#chBody', { y: 0, opacity: 1, duration: .5 }, '-=.5')
        .to('#contactHeroVisual', { scale: 1, opacity: 1, duration: .9, ease: 'back.out(1.5)' }, '-=.6');
} else {
    gsap.set(['header', '#contactHeroCopy', '#contactHeroVisual'], { opacity: 1 });
}

/* ── SCROLL REVEALS ── */
if (!reduced) {
    document.querySelectorAll('.reveal').forEach((el, i) => {
        gsap.fromTo(el,
            { y: 36, opacity: 0 },
            {
                y: 0, opacity: 1, duration: .75, ease: 'power2.out',
                delay: (i % 3) * .1,
                scrollTrigger: { trigger: el, start: 'top 87%', once: true }
            }
        );
    });
} else {
    document.querySelectorAll('.reveal').forEach(el => {
        el.style.opacity = 1;
        el.style.transform = 'none';
    });
}

/* ── 3D CARD TILT ── */
if (!touch && !reduced) {
    document.querySelectorAll('.info-card').forEach(card => {
        card.addEventListener('mousemove', e => {
            const r = card.getBoundingClientRect();
            gsap.to(card, {
                rotateY: ((e.clientX - r.left) / r.width - .5) * 8,
                rotateX: -((e.clientY - r.top) / r.height - .5) * 8,
                transformPerspective: 900,
                duration: .3
            });
        });
        card.addEventListener('mouseleave', () => {
            gsap.to(card, { rotateY: 0, rotateX: 0, duration: .7, ease: 'elastic.out(1,.5)' });
        });
    });
}

/* ── FAQ TOGGLE ── */
function toggleFaq(btn) {
    const item = btn.closest('.faq-item');
    const wasOpen = item.classList.contains('open');
    document.querySelectorAll('.faq-item.open').forEach(i => i.classList.remove('open'));
    if (!wasOpen) item.classList.add('open');
}

// Expose globally so inline onclick handlers work
window.toggleFaq = toggleFaq;

/* ── DARK MODE ── */
(function () {
    const btn = document.getElementById('themeToggle');
    const body = document.body;
    const icon = btn.querySelector('i');
    const saved = localStorage.getItem('dataillam-theme');
    const osDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

    if ((saved || (osDark ? 'dark' : 'light')) === 'dark') apply('dark');

    btn.addEventListener('click', () => {
        const next = body.dataset.theme === 'dark' ? 'light' : 'dark';
        apply(next);
        localStorage.setItem('dataillam-theme', next);
        if (!reduced) gsap.fromTo(icon, { rotation: 0 }, { rotation: 360, duration: .45, ease: 'power2.out' });
    });

    function apply(t) {
        body.dataset.theme = t;
        icon.className = t === 'dark' ? 'bi bi-sun' : 'bi bi-moon';
        btn.setAttribute('aria-label', t === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
    }
})();

/* ── BACK TO TOP ── */
const btt = document.getElementById('btt');
window.addEventListener('scroll', () => {
    btt.classList.toggle('show', window.scrollY > 500);
}, { passive: true });
btt.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
});

/* ── SMOOTH ANCHOR SCROLL ── */
document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
        const href = a.getAttribute('href');
        if (href === '#') return;
        const target = document.querySelector(href);
        if (!target) return;
        e.preventDefault();
        window.scrollTo({
            top: target.getBoundingClientRect().top + window.scrollY - 78,
            behavior: reduced ? 'auto' : 'smooth'
        });
    });
});

/* ── CONTACT FORM ── */
(function () {
    const form = document.getElementById('contactForm');
    const btnS = document.getElementById('submitBtn');
    const stat = document.getElementById('formStatus');
    if (!form) return;

    const inputs = form.querySelectorAll('.fl-input, .fl-select');

    const validate = f => {
        const ok = f.checkValidity();
        f.classList.toggle('is-err', !ok);
        f.classList.toggle('is-good', ok);
        return ok;
    };

    inputs.forEach(inp => {
        inp.addEventListener('blur', () => validate(inp));
        inp.addEventListener('input', () => { if (inp.classList.contains('is-err')) validate(inp); });
        inp.addEventListener('change', () => { if (inp.classList.contains('is-err')) validate(inp); });
    });

    form.addEventListener('submit', async e => {
        e.preventDefault();
        let ok = true;
        inputs.forEach(f => { if (!validate(f)) ok = false; });

        if (!ok) {
            if (!reduced) gsap.to(form, { keyframes: { x: [-6, 6, -4, 4, -2, 2, 0] }, duration: .4 });
            stat.textContent = 'Please fix the errors above.';
            return;
        }

        btnS.classList.add('loading');
        btnS.disabled = true;

        await new Promise(r => setTimeout(r, 1200));

        btnS.classList.remove('loading');
        btnS.classList.add('success');
        btnS.querySelector('.btn-txt').textContent = 'Sent ✓';
        stat.textContent = 'Message sent! We will be in touch shortly.';

        if (!reduced) gsap.fromTo(btnS, { scale: .9 }, { scale: 1, duration: .5, ease: 'elastic.out(1,.5)' });

        setTimeout(() => {
            form.reset();
            inputs.forEach(f => f.classList.remove('is-err', 'is-good'));
            btnS.classList.remove('success');
            btnS.disabled = false;
            btnS.querySelector('.btn-txt').textContent = 'Send Message';
            stat.textContent = '';
        }, 3500);
    });
})();
