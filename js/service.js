/* ══════════════════════════════════════════════
   Dataillam — service.js
   Linked from service.html
   Depends on: GSAP + ScrollTrigger (loaded before this file)
══════════════════════════════════════════════ */

gsap.registerPlugin(ScrollTrigger);

const touch   = !window.matchMedia('(hover: hover)').matches;
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ── SCROLL PROGRESS BAR ── */
window.addEventListener('scroll', () => {
  document.getElementById('progress-bar').style.width =
    (window.scrollY / (document.body.scrollHeight - window.innerHeight)) * 100 + '%';
}, { passive: true });

/* ── NAVBAR SCROLL SHADOW ── */
window.addEventListener('scroll', () => {
  document.querySelector('.site-nav').classList.toggle('scrolled', window.scrollY > 10);
}, { passive: true });

/* ── CUSTOM CURSOR ── */
if (!touch) {
  const dot  = document.getElementById('cursorDot');
  const ring = document.getElementById('cursorRing');
  let mx = -100, my = -100, rx = -100, ry = -100;

  document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });
  document.addEventListener('mousedown', () => ring.classList.add('is-click'));
  document.addEventListener('mouseup',   () => ring.classList.remove('is-click'));
  document.addEventListener('mouseleave', () => { dot.style.opacity = 0; ring.style.opacity = 0; });
  document.addEventListener('mouseenter', () => { dot.style.opacity = 1; ring.style.opacity = 1; });

  document.querySelectorAll('a, button, [tabindex]').forEach(el => {
    el.addEventListener('mouseenter', () => ring.classList.add('is-hover'));
    el.addEventListener('mouseleave', () => ring.classList.remove('is-hover'));
  });

  (function tick() {
    dot.style.transform = `translate(${mx}px,${my}px)`;
    rx += (mx - rx) * .12;
    ry += (my - ry) * .12;
    ring.style.transform = `translate(${rx}px,${ry}px)`;
    requestAnimationFrame(tick);
  })();
}

/* ── HAMBURGER MENU ── */
const hamBtn   = document.getElementById('hamBtn');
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

/* ── PAGE ENTRANCE ANIMATION ── */
if (!reduced) {
  gsap.set(['header', '.page-hero-eyebrow', '.page-hero-title', '.page-hero-body', '.breadcrumb-bar'], { opacity: 0 });
  gsap.set('header',             { y: -80 });
  gsap.set('.breadcrumb-bar',    { y: 16 });
  gsap.set('.page-hero-eyebrow', { y: 24 });
  gsap.set('.page-hero-title',   { y: 30 });
  gsap.set('.page-hero-body',    { y: 20 });

  gsap.timeline({ delay: .1 })
    .to('header',             { y: 0, opacity: 1, duration: .65, ease: 'power3.out' })
    .to('.breadcrumb-bar',    { y: 0, opacity: 1, duration: .4  }, '-=.3')
    .to('.page-hero-eyebrow', { y: 0, opacity: 1, duration: .5  }, '-=.2')
    .to('.page-hero-title',   { opacity: 1, y: 0, duration: .8, ease: 'power2.out' }, '-=.3')
    .to('.page-hero-body',    { y: 0, opacity: 1, duration: .5  }, '-=.5');
} else {
  gsap.set(['header', '.page-hero-title', '.page-hero-body'], { opacity: 1 });
}

/* ── SCROLL REVEAL ── */
if (!reduced) {
  document.querySelectorAll('.reveal').forEach((el, i) => {
    gsap.fromTo(el,
      { y: 36, opacity: 0 },
      { y: 0, opacity: 1, duration: .75, ease: 'power2.out', delay: (i % 3) * .1,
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

/* ── PROCESS TIMELINE LINE ── */
ScrollTrigger.create({
  trigger: '#processTimeline',
  start: 'top 70%',
  once: true,
  onEnter: () => document.getElementById('processTimeline').classList.add('line-visible')
});

/* ── SERVICE TIMELINES ── */
let tlAnimated = { gtm: false, bd: false };

function animateHTL(prefix) {
  const axisEl = document.getElementById(prefix === 'g' ? 'gtmAxisFill' : 'bdAxisFill');
  if (axisEl) {
    axisEl.classList.remove('animate');
    void axisEl.offsetWidth; // force reflow
    axisEl.classList.add('animate');
  }
  [0, 1, 2, 3].forEach((i, idx) => {
    setTimeout(() => {
      const dot  = document.getElementById(prefix + 'dot' + i);
      const lbl  = document.getElementById(prefix === 'g' ? 'glbl' + i : 'blbl' + i);
      const card = document.getElementById((prefix === 'g' ? 'gcard' : 'bcard') + i);
      if (dot)  dot.classList.add('lit');
      if (lbl)  lbl.classList.add('lit');
      if (card) {
        card.classList.add('visible');
        const bar = card.querySelector('.tc-bar-fill');
        if (bar) setTimeout(() => bar.classList.add('animate'), 300);
      }
    }, 400 + idx * 500);
  });
}

function showTimeline(which) {
  const tlGTM = document.getElementById('tlGTM');
  const tlBD  = document.getElementById('tlBD');
  const tabGTM = document.getElementById('tabGTM');
  const tabBD  = document.getElementById('tabBD');

  tabGTM.classList.toggle('active', which === 'gtm');
  tabBD.classList.toggle('active',  which === 'bd');
  tabBD.classList.toggle('tab-bd',  which === 'bd');

  if (which === 'gtm') {
    tlBD.classList.add('svc-timeline-wrap--hidden');
    tlGTM.classList.remove('svc-timeline-wrap--hidden');
    if (!tlAnimated.gtm) { tlAnimated.gtm = true; animateHTL('g'); }
  } else {
    tlGTM.classList.add('svc-timeline-wrap--hidden');
    tlBD.classList.remove('svc-timeline-wrap--hidden');
    if (!tlAnimated.bd) { tlAnimated.bd = true; animateHTL('b'); }
  }

  const section = document.getElementById('deep-section');
  if (section) {
    setTimeout(() => {
      window.scrollTo({
        top: section.getBoundingClientRect().top + window.scrollY - 90,
        behavior: reduced ? 'auto' : 'smooth'
      });
    }, 60);
  }
}

/* expose showTimeline globally (called via onclick in HTML) */
window.showTimeline = showTimeline;

function tryFireGTM() {
  if (tlAnimated.gtm) return;
  const section = document.getElementById('deep-section');
  if (section && section.getBoundingClientRect().top < window.innerHeight * 0.88) {
    tlAnimated.gtm = true;
    animateHTL('g');
  }
}
window.addEventListener('load',   () => setTimeout(tryFireGTM, 200));
window.addEventListener('scroll', tryFireGTM, { passive: true });
ScrollTrigger.create({
  trigger: '#deep-section',
  start: 'top 88%',
  once: true,
  onEnter: () => { if (!tlAnimated.gtm) { tlAnimated.gtm = true; animateHTL('g'); } }
});

/* ── FAQ ACCORDION ── */
document.querySelectorAll('.faq-question').forEach(button => {
  button.addEventListener('click', () => {
    const item   = button.closest('.faq-item');
    const isOpen = item.classList.toggle('open');
    button.setAttribute('aria-expanded', isOpen);

    // close others
    document.querySelectorAll('.faq-item').forEach(other => {
      if (other !== item && other.classList.contains('open')) {
        other.classList.remove('open');
        other.querySelector('.faq-question').setAttribute('aria-expanded', 'false');
      }
    });
  });
});

/* ── BACK TO TOP ── */
const btt = document.getElementById('btt');
window.addEventListener('scroll', () => btt.classList.toggle('show', window.scrollY > 500), { passive: true });
btt.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' }));

/* ── SMOOTH ANCHOR SCROLL ── */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const target = document.querySelector(a.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    window.scrollTo({
      top: target.getBoundingClientRect().top + window.scrollY - 78,
      behavior: reduced ? 'auto' : 'smooth'
    });
  });
});
