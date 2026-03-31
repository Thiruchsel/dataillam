'use strict';

/* ─── Wait for GSAP to be available ─── */
if (typeof gsap === 'undefined') {
  console.error('GSAP not loaded. Make sure gsap.min.js and ScrollTrigger.min.js are included before about.js');
}

gsap.registerPlugin(ScrollTrigger);

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const touch   = window.matchMedia('(hover: none)').matches;

/* ─── SCROLL PROGRESS BAR ─── */
const progBar = document.getElementById('progress-bar');
window.addEventListener('scroll', () => {
  const pct = Math.min(
    (window.scrollY / (document.body.scrollHeight - window.innerHeight)) * 100,
    100
  );
  progBar.style.width = pct + '%';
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

  document.querySelectorAll('a, button, [tabindex="0"], .team-card, .what-card, .what-single-card').forEach(el => {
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
window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 8);
}, { passive: true });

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
    ['header', '.breadcrumb-bar', '#pageHeroEyebrow', '#pageHeroTitle',
     '#pageHeroBody', '#pageHeroSupport', '.hero-cta-row', '#pageHeroVisual', '.hero-float-badge'],
    { opacity: 0 }
  );
  gsap.set('header',            { y: -80 });
  gsap.set('.breadcrumb-bar',   { y: 16  });
  gsap.set('#pageHeroEyebrow',  { y: 24  });
  gsap.set('#pageHeroTitle',    { y: 30  });
  gsap.set('#pageHeroBody',     { y: 20  });
  gsap.set('#pageHeroSupport',  { y: 16  });
  gsap.set('.hero-cta-row',     { y: 18  });
  gsap.set('#pageHeroVisual',   { x: 60  });
  gsap.set('.hero-float-badge', { scale: 0 });

  gsap.timeline({ delay: .1 })
    .to('header',            { y: 0, opacity: 1, duration: .65, ease: 'power3.out' })
    .to('.breadcrumb-bar',   { y: 0, opacity: 1, duration: .4  }, '-=.4')
    .to('#pageHeroEyebrow',  { y: 0, opacity: 1, duration: .5  }, '-=.25')
    .to('#pageHeroTitle',    { y: 0, opacity: 1, duration: .8, ease: 'power2.out' }, '-=.35')
    .to('#pageHeroBody',     { y: 0, opacity: 1, duration: .5  }, '-=.55')
    .to('#pageHeroSupport',  { y: 0, opacity: 1, duration: .4  }, '-=.3')
    .to('.hero-cta-row',     { y: 0, opacity: 1, duration: .45, ease: 'back.out(2)' }, '-=.2')
    .to('#pageHeroVisual',   { x: 0, opacity: 1, duration: .9,  ease: 'power2.out' }, '-=.9')
    .to('.hero-float-badge', { scale: 1, opacity: 1, duration: .4, ease: 'back.out(2.5)', stagger: .12 }, '-=.5');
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
  /* Reduced motion: show everything immediately */
  document.querySelectorAll('.reveal').forEach(el => {
    el.style.opacity   = 1;
    el.style.transform = 'none';
  });
}

/* ─── 3D TILT — Cards ─── */
if (!touch && !reduced) {
  document.querySelectorAll('.team-card, .mission-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width  - .5;
      const y = (e.clientY - r.top)  / r.height - .5;
      gsap.to(card, { rotateY: x * 8, rotateX: -y * 8, transformPerspective: 900, duration: .3 });
    });
    card.addEventListener('mouseleave', () => {
      gsap.to(card, { rotateY: 0, rotateX: 0, duration: .7, ease: 'elastic.out(1,.5)' });
    });
  });

  /* 3D TILT — Hero scene */
  const heroVisual = document.querySelector('.page-hero-visual');
  const heroScene  = document.querySelector('.hero-3d-scene');

  if (heroVisual && heroScene) {
    heroVisual.addEventListener('mousemove', e => {
      const r = heroVisual.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width  - .5;
      const y = (e.clientY - r.top)  / r.height - .5;
      gsap.to(heroScene, {
        rotateY: x * 14, rotateX: -y * 8,
        transformPerspective: 1000, transformStyle: 'preserve-3d',
        duration: .4, ease: 'power2.out'
      });
    });
    heroVisual.addEventListener('mouseleave', () => {
      gsap.to(heroScene, { rotateY: 0, rotateX: 0, duration: .9, ease: 'elastic.out(1,.4)' });
    });
  }

  /* Single image card — subtle tilt on hover */
  const singleCard = document.querySelector('.what-single-card');
  if (singleCard) {
    singleCard.addEventListener('mousemove', e => {
      const r = singleCard.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width  - .5;
      const y = (e.clientY - r.top)  / r.height - .5;
      gsap.to(singleCard, { rotateY: x * 5, rotateX: -y * 5, transformPerspective: 900, duration: .35 });
    });
    singleCard.addEventListener('mouseleave', () => {
      gsap.to(singleCard, { rotateY: 0, rotateX: 0, duration: .75, ease: 'elastic.out(1,.5)' });
    });
  }
}

/* ─── TIMELINE STAGGER ─── */
if (!reduced) {
  document.querySelectorAll('.tl-row').forEach(row => {
    const leftCard  = row.querySelector('.tl-left .tl-card');
    const rightCard = row.querySelector('.tl-right .tl-card');
    const dot       = row.querySelector('.tl-node-dot');
    const year      = row.querySelector('.tl-node-year');
    const trig      = { trigger: row, start: 'top 85%', once: true };

    if (dot)       gsap.fromTo(dot,       { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: .45, ease: 'back.out(2)',   scrollTrigger: trig });
    if (year)      gsap.fromTo(year,      { y: 8,     opacity: 0 }, { y: 0,     opacity: 1, duration: .35, delay: .25, ease: 'power2.out', scrollTrigger: trig });
    if (leftCard)  gsap.fromTo(leftCard,  { x: -50,   opacity: 0 }, { x: 0,     opacity: 1, duration: .65, delay: .1,  ease: 'power2.out', scrollTrigger: trig });
    if (rightCard) gsap.fromTo(rightCard, { x:  50,   opacity: 0 }, { x: 0,     opacity: 1, duration: .65, delay: .1,  ease: 'power2.out', scrollTrigger: trig });
  });
}

/* ─── WHAT CARDS STAGGER ─── */
if (!reduced) {
  document.querySelectorAll('.what-card').forEach((card, i) => {
    gsap.fromTo(card,
      { y: 28, opacity: 0 },
      {
        y: 0, opacity: 1, duration: .6, ease: 'power2.out',
        delay: i * .12,
        scrollTrigger: { trigger: card, start: 'top 88%', once: true }
      }
    );
  });

  /* Single image card — slide in from right */
  const singleCard = document.querySelector('.what-single-card');
  if (singleCard) {
    gsap.fromTo(singleCard,
      { x: 48, opacity: 0 },
      {
        x: 0, opacity: 1, duration: .75, ease: 'power2.out',
        scrollTrigger: { trigger: singleCard, start: 'top 88%', once: true }
      }
    );
  }
}

/* ─── BACK TO TOP ─── */
const btt = document.getElementById('btt');
window.addEventListener('scroll', () => {
  btt.classList.toggle('show', window.scrollY > 500);
}, { passive: true });
btt.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
});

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

