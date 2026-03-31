'use strict';
gsap.registerPlugin(ScrollTrigger);

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const touch   = window.matchMedia('(hover: none)').matches;

/* ─── SCROLL PROGRESS BAR ─── */
window.addEventListener('scroll', () => {
  document.getElementById('progress-bar').style.width =
    (window.scrollY / (document.body.scrollHeight - window.innerHeight)) * 100 + '%';
}, { passive: true });

/* ─── CUSTOM CURSOR ─── */
if (!touch) {
  const dot  = document.getElementById('cursorDot');
  const ring = document.getElementById('cursorRing');
  let rx = 0, ry = 0, mx = 0, my = 0;

  document.addEventListener('mousemove', e => {
    mx = e.clientX;
    my = e.clientY;
    gsap.set(dot, { x: mx, y: my });
  });

  (function animRing() {
    rx += (mx - rx) * .12;
    ry += (my - ry) * .12;
    gsap.set(ring, { x: rx, y: ry });
    requestAnimationFrame(animRing);
  })();

  document.querySelectorAll('a, button, [tabindex="0"], .culture-card, .benefit-card, .job-card').forEach(el => {
    el.addEventListener('mouseenter', () => ring.classList.add('is-hover'));
    el.addEventListener('mouseleave', () => ring.classList.remove('is-hover'));
  });

  document.addEventListener('mousedown',  () => ring.classList.add('is-click'));
  document.addEventListener('mouseup',    () => ring.classList.remove('is-click'));
  document.addEventListener('mouseleave', () => { dot.style.opacity = 0; ring.style.opacity = 0; });
  document.addEventListener('mouseenter', () => { dot.style.opacity = 1; ring.style.opacity = '.7'; });
}

/* ─── NAVBAR SCROLL SHADOW ─── */
const nav = document.querySelector('.site-nav');
window.addEventListener('scroll', () => nav.classList.toggle('scrolled', window.scrollY > 8), { passive: true });

/* ─── MOBILE NAV ─── */
const hamBtn    = document.getElementById('hamBtn');
const mobileNav = document.getElementById('mobileNav');

hamBtn.addEventListener('click', () => {
  const open = mobileNav.classList.toggle('open');
  hamBtn.classList.toggle('is-open', open);
  hamBtn.setAttribute('aria-expanded', open);
});

mobileNav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
  mobileNav.classList.remove('open');
  hamBtn.classList.remove('is-open');
  hamBtn.setAttribute('aria-expanded', 'false');
}));

/* ─── PAGE LOAD ANIMATION ─── */
if (!reduced) {
  gsap.set(
    ['header', '.page-hero-eyebrow', '#pageHeroTitle', '.page-hero-body', '.hero-cta-row', '#pageHeroVisual'],
    { opacity: 0 }
  );
  gsap.set('header',              { y: -80 });
  gsap.set('.page-hero-eyebrow',  { y: 24  });
  gsap.set('#pageHeroTitle',      { y: 30  });
  gsap.set('.page-hero-body',     { y: 20  });
  gsap.set('.hero-cta-row',       { y: 18  });
  gsap.set('#pageHeroVisual',     { x: 60  });

  gsap.timeline({ delay: .1 })
    .to('header',             { y: 0, opacity: 1, duration: .65, ease: 'power3.out' })
    .to('.page-hero-eyebrow', { y: 0, opacity: 1, duration: .5  }, '-=.2')
    .to('#pageHeroTitle',     { y: 0, opacity: 1, duration: .8,  ease: 'power2.out' }, '-=.3')
    .to('.page-hero-body',    { y: 0, opacity: 1, duration: .5  }, '-=.5')
    .to('.hero-cta-row',      { y: 0, opacity: 1, duration: .45, ease: 'back.out(2)' }, '-=.1')
    .to('#pageHeroVisual',    { x: 0, opacity: 1, duration: .9,  ease: 'power2.out' }, '-=.8');
} else {
  gsap.set(['header', '#pageHeroCopy', '#pageHeroVisual'], { opacity: 1 });
}

/* ─── SCROLL REVEALS ─── */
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
    el.style.opacity   = 1;
    el.style.transform = 'none';
  });
}

/* ─── CARD 3D TILT ─── */
if (!touch && !reduced) {
  document.querySelectorAll('.culture-card, .job-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const r = card.getBoundingClientRect();
      gsap.to(card, {
        rotateY:             ((e.clientX - r.left) / r.width  - .5) * 8,
        rotateX:            -((e.clientY - r.top)  / r.height - .5) * 8,
        transformPerspective: 900,
        duration: .3
      });
    });
    card.addEventListener('mouseleave', () => {
      gsap.to(card, { rotateY: 0, rotateX: 0, duration: .7, ease: 'elastic.out(1,.5)' });
    });
  });
}

/* ─── DARK MODE ─── */
(function darkMode() {
  const btn    = document.getElementById('themeToggle');
  const body   = document.body;
  const icon   = btn.querySelector('i');
  const saved  = localStorage.getItem('dataillam-theme');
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
    icon.className     = t === 'dark' ? 'bi bi-sun' : 'bi bi-moon';
    btn.setAttribute('aria-label', t === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
  }
})();

/* ─── BACK TO TOP ─── */
const btt = document.getElementById('btt');
window.addEventListener('scroll', () => btt.classList.toggle('show', window.scrollY > 500), { passive: true });
btt.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' }));

/* ─── SMOOTH ANCHOR SCROLL ─── */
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
