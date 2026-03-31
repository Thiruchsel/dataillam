'use strict';
gsap.registerPlugin(ScrollTrigger);
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const touch   = window.matchMedia('(hover: none)').matches;

/* ── Progress bar ── */
const progBar = document.getElementById('progress-bar');
window.addEventListener('scroll', () => {
  progBar.style.width = Math.min(
    (window.scrollY / (document.body.scrollHeight - window.innerHeight)) * 100, 100
  ) + '%';
}, { passive: true });

/* ── Custom cursor ── */
if (!touch) {
  const dot = document.getElementById('cursorDot'), ring = document.getElementById('cursorRing');
  let rx = 0, ry = 0, mx = 0, my = 0;
  document.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    gsap.set(dot, { x: mx, y: my });
  });
  (function animRing() {
    rx += (mx - rx) * .12; ry += (my - ry) * .12;
    gsap.set(ring, { x: rx, y: ry });
    requestAnimationFrame(animRing);
  })();
  document.querySelectorAll('a,button,[tabindex="0"]').forEach(el => {
    el.addEventListener('mouseenter', () => ring.classList.add('is-hover'));
    el.addEventListener('mouseleave', () => ring.classList.remove('is-hover'));
  });
  document.addEventListener('mousedown', () => ring.classList.add('is-click'));
  document.addEventListener('mouseup',   () => ring.classList.remove('is-click'));
}

/* ── Logo fallback ── */
['', 'Ft'].forEach(s => {
  const logo = document.getElementById('brandLogo' + s);
  const fb   = document.getElementById('brandFallback' + s);
  if (!logo || !fb) return;
  const show = () => { logo.style.display = 'none'; fb.classList.add('show'); };
  const hide = () => { logo.style.display = 'block'; fb.classList.remove('show'); };
  if (!logo.src || logo.src === window.location.href) { show(); return; }
  logo.addEventListener('error', show);
  logo.addEventListener('load',  hide);
  if (logo.complete) { logo.naturalWidth ? hide() : show(); }
});

/* ── Navbar scroll ── */
const navEl = document.querySelector('.site-nav');
window.addEventListener('scroll', () => {
  navEl.classList.toggle('scrolled', window.scrollY > 8);
}, { passive: true });

/* ── Mobile menu ── */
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

/* ── Hero GSAP entrance ── */
if (!reduced) {
  const line1  = document.querySelectorAll('.hero-line--1 .word-inner');
  const lineBD = document.querySelectorAll('.hero-line--bdaas .word-inner');
  const bar    = document.querySelector('.bar-track');
  const deco   = document.querySelectorAll('.hero-deco-line');

  gsap.set('header',     { y: -80, opacity: 0 });
  gsap.set('.hero-blob', { scale: .5, opacity: 0 });
  gsap.set('#heroChip',  { y: 20, opacity: 0 });
  gsap.set('#heroBody',  { y: 24, opacity: 0 });
  gsap.set('#ctaWrap',   { y: 18, opacity: 0 });
  if (deco.length)   gsap.set(deco,    { scaleY: 0, transformOrigin: 'top center' });
  if (bar)           gsap.set(bar,     { width: 0 });
  if (line1.length)  gsap.set(line1,   { y: '110%' });
  if (lineBD.length) gsap.set(lineBD,  { y: '110%' });

  gsap.timeline({ delay: .08 })
    .to('header',     { y: 0, opacity: 1, duration: .65, ease: 'power3.out' })
    .to('.hero-blob', { scale: 1, opacity: 1, duration: 1.4, stagger: .15, ease: 'power2.out' }, '-=.4')
    .to(deco,         { scaleY: 1, duration: .9, ease: 'power3.out', stagger: .1 }, '-=1')
    .to('#heroChip',  { y: 0, opacity: 1, duration: .5, ease: 'power2.out' }, '-=.7')
    .to(line1,        { y: '0%', duration: .75, ease: 'power3.out', stagger: .06 }, '-=.2')
    .to(lineBD,       { y: '0%', duration: .72, ease: 'power3.out', stagger: .07 }, '-=.45')
    .to(bar,          { width: 220, duration: .7, ease: 'power3.out' }, '-=.3')
    .to('#heroBody',  { y: 0, opacity: 1, duration: .55, ease: 'power2.out' }, '-=.25')
    .to('#ctaWrap',   { y: 0, opacity: 1, duration: .5, ease: 'back.out(2)' }, '-=.15');
}

/* ── Hero parallax blobs ── */
if (!touch && !reduced) {
  document.querySelector('.hero')?.addEventListener('mousemove', e => {
    const x = (e.clientX / window.innerWidth - .5) * 2;
    const y = (e.clientY / window.innerHeight - .5) * 2;
    gsap.to('.hero-blob--a', { x: x * -30, y: y * -20, duration: 1.2 });
    gsap.to('.hero-blob--b', { x: x * 20,  y: y * 15,  duration: 1 });
    gsap.to('.hero-blob--c', { x: x * 15,  y: y * 10,  duration: .8 });
  });
}

/* ── Sticky BD button ── */
(function () {
  const btn     = document.getElementById('stickyBdBtn');
  const hero    = document.getElementById('hero');
  const pillars = document.getElementById('pillars');   // §3 — triggers compact
  const footer  = document.querySelector('.site-footer');
  const stickyText = btn?.querySelector('.sticky-bd-text');

  if (!btn || !hero) return;

  const ORIGINAL_TEXT = 'Business Development as a Service';
  const COMPACT_TEXT  = 'BDaaS';

  let isVisible  = false;
  let isCompact  = false;
  let ticking    = false;

  function update() {
    const hb = hero.getBoundingClientRect().bottom;
    const ft = footer ? footer.getBoundingClientRect().top : window.innerHeight + 1;

    // Visibility: show after hero ends, hide near footer
    const shouldShow = hb < 0 && ft > window.innerHeight * .9;
    if (shouldShow !== isVisible) {
      isVisible = shouldShow;
      btn.classList.toggle('visible', shouldShow);
    }

    // Compact/BDaaS: activate when pillars section scrolls past top of viewport
    if (pillars && stickyText) {
      const pillarsTop = pillars.getBoundingClientRect().top;
      const shouldCompact = shouldShow && pillarsTop <= 0;

      if (shouldCompact !== isCompact) {
        isCompact = shouldCompact;
        if (shouldCompact) {
          btn.classList.add('compact');
          stickyText.textContent = COMPACT_TEXT;
        } else {
          btn.classList.remove('compact');
          stickyText.textContent = ORIGINAL_TEXT;
        }
      }
    }

    ticking = false;
  }

  window.addEventListener('scroll', () => {
    if (!ticking) { requestAnimationFrame(update); ticking = true; }
  }, { passive: true });

  update();
})();

/* ── Scroll-triggered animations ── */
if (!reduced) {

  gsap.fromTo('.prob-eyebrow', { x: -30, opacity: 0 }, { x: 0, opacity: 1, duration: .6, ease: 'power2.out',
    scrollTrigger: { trigger: '.prob-eyebrow', start: 'top 88%', once: true } });

  const h2 = document.getElementById('probH2');
  if (h2) {
    h2.innerHTML = h2.innerHTML.replace(/(<[^>]+>)|([^<]+)/g, (m, tag, txt) => {
      if (tag) return tag;
      return txt.replace(/(\S+)/g, '<span style="display:inline-block;overflow:hidden"><span class="word-inner" style="display:inline-block">$1</span></span> ');
    });
    ScrollTrigger.create({ trigger: h2, start: 'top 86%', once: true, onEnter() {
      gsap.fromTo(h2.querySelectorAll('.word-inner'), { y: '110%', opacity: 0 },
        { y: '0%', opacity: 1, duration: .65, ease: 'power3.out', stagger: .04 });
    }});
  }

  gsap.fromTo('.prob-sub', { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: .7, ease: 'power2.out', delay: .2,
    scrollTrigger: { trigger: '.prob-sub', start: 'top 88%', once: true } });
  gsap.fromTo('#probImageCard', { x: 60, opacity: 0 }, { x: 0, opacity: 1, duration: 1, ease: 'power3.out',
    scrollTrigger: { trigger: '#probImageCard', start: 'top 85%', once: true } });

  gsap.fromTo('#pillarsIntro', { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .7, ease: 'power3.out',
    scrollTrigger: { trigger: '#pillarsIntro', start: 'top 88%', once: true } });
  gsap.fromTo('#pillarBiz', { x: -60, opacity: 0 }, { x: 0, opacity: 1, duration: .9, ease: 'power3.out',
    scrollTrigger: { trigger: '#pillarsGrid', start: 'top 85%', once: true } });
  gsap.fromTo('#pillarOps', { x: 60, opacity: 0 }, { x: 0, opacity: 1, duration: .9, ease: 'power3.out', delay: .12,
    scrollTrigger: { trigger: '#pillarsGrid', start: 'top 85%', once: true } });

  const bgWord = document.querySelector('.symptoms-bg-word');
  if (bgWord) gsap.to(bgWord, { x: '-16%',
    scrollTrigger: { trigger: '.merged-symptoms-part', start: 'top bottom', end: 'bottom top', scrub: 1.5 } });

  ['#symstmt1', '#symstmt2'].forEach((sel, i) => {
    gsap.fromTo(sel, { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: .85, ease: 'power3.out', delay: i * .18,
      scrollTrigger: { trigger: sel, start: 'top 86%', once: true } });
  });

  gsap.fromTo('#imbEyebrow', { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: .5, ease: 'power2.out',
    scrollTrigger: { trigger: '#imbEyebrow', start: 'top 88%', once: true } });

  const imbH = document.getElementById('imbHeadline');
  if (imbH) {
    imbH.innerHTML = imbH.innerHTML.replace(/(<[^>]+>)|([^<]+)/g, (m, tag, txt) => {
      if (tag) return tag;
      return txt.replace(/(\S+)/g, '<span style="display:inline-block;overflow:hidden"><span class="word-inner" style="display:inline-block">$1</span></span> ');
    });
    ScrollTrigger.create({ trigger: imbH, start: 'top 85%', once: true, onEnter() {
      gsap.fromTo(imbH.querySelectorAll('.word-inner'), { y: '110%', opacity: 0 },
        { y: '0%', opacity: 1, duration: .65, ease: 'power3.out', stagger: .04 });
    }});
  }

  gsap.fromTo('#imbSub', { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: .7, ease: 'power2.out', delay: .2,
    scrollTrigger: { trigger: '#imbSub', start: 'top 88%', once: true } });

  ['.imb-card--1', '.imb-card--2', '.imb-card--3'].forEach((sel, i) => {
    gsap.fromTo(sel, { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: .75, ease: 'power3.out', delay: i * .15,
      scrollTrigger: { trigger: sel, start: 'top 88%', once: true } });
  });

  gsap.fromTo('#simpleFlow', { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .8, ease: 'power3.out',
    scrollTrigger: { trigger: '#simpleFlow', start: 'top 90%', once: true } });

  gsap.fromTo('#solEyebrow', { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: .5, ease: 'power2.out',
    scrollTrigger: { trigger: '#solEyebrow', start: 'top 88%', once: true } });

  const solH = document.getElementById('solHeadline');
  if (solH) {
    solH.innerHTML = solH.innerHTML.replace(/(<[^>]+>)|([^<]+)/g, (m, tag, txt) => {
      if (tag) return tag;
      return txt.replace(/(\S+)/g, '<span style="display:inline-block;overflow:hidden"><span class="word-inner" style="display:inline-block">$1</span></span> ');
    });
    ScrollTrigger.create({ trigger: solH, start: 'top 85%', once: true, onEnter() {
      gsap.fromTo(solH.querySelectorAll('.word-inner'), { y: '110%', opacity: 0 },
        { y: '0%', opacity: 1, duration: .65, ease: 'power3.out', stagger: .05 });
    }});
  }

  gsap.fromTo('#solSub', { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: .7, ease: 'power2.out', delay: .2,
    scrollTrigger: { trigger: '#solSub', start: 'top 90%', once: true } });
  gsap.fromTo('#solCard1', { x: -60, opacity: 0 }, { x: 0, opacity: 1, duration: .9, ease: 'power3.out',
    scrollTrigger: { trigger: '#solCard1', start: 'top 88%', once: true } });
  gsap.fromTo('#solCard2', { x: 60, opacity: 0 }, { x: 0, opacity: 1, duration: .9, ease: 'power3.out', delay: .12,
    scrollTrigger: { trigger: '#solCard2', start: 'top 88%', once: true } });

  ['#solCard1', '#solCard2'].forEach(sel => {
    const card = document.querySelector(sel);
    if (!card) return;
    ScrollTrigger.create({ trigger: card, start: 'top 80%', once: true, onEnter() {
      gsap.fromTo(card.querySelectorAll('.sol-service-item'), { x: -10, opacity: 0 },
        { x: 0, opacity: 1, duration: .4, ease: 'power2.out', stagger: .1, delay: .35 });
    }});
  });

  gsap.fromTo('#solCta', { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: .8, ease: 'power3.out',
    scrollTrigger: { trigger: '#solCta', start: 'top 90%', once: true } });

  gsap.fromTo('.section-h2', { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .8, ease: 'power3.out',
    scrollTrigger: { trigger: '.section-h2', start: 'top 88%', once: true } });

  document.querySelectorAll('.faq-item').forEach((item, i) => {
    gsap.fromTo(item, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .6, ease: 'power2.out', delay: i * .07,
      scrollTrigger: { trigger: item, start: 'top 90%', once: true } });
  });

  gsap.fromTo('.contact-h2', { x: -60, opacity: 0 }, { x: 0, opacity: 1, duration: 1, ease: 'power3.out',
    scrollTrigger: { trigger: '.contact-h2', start: 'top 85%', once: true } });
  gsap.fromTo('.contact-p',  { x: -40, opacity: 0 }, { x: 0, opacity: 1, duration: .8, ease: 'power3.out', delay: .15,
    scrollTrigger: { trigger: '.contact-p', start: 'top 88%', once: true } });

  document.querySelectorAll('.field-wrap').forEach((fw, i) => {
    gsap.fromTo(fw, { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: .5, ease: 'power2.out', delay: i * .07,
      scrollTrigger: { trigger: fw, start: 'top 92%', once: true } });
  });

  document.querySelectorAll('.site-footer [class^="col-"]').forEach((col, i) => {
    gsap.fromTo(col, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .6, ease: 'power2.out', delay: i * .08,
      scrollTrigger: { trigger: col, start: 'top 92%', once: true } });
  });

  if (!touch) {
    document.querySelectorAll('.btn-red').forEach(b => {
      b.addEventListener('mousemove', e => {
        const r = b.getBoundingClientRect();
        gsap.to(b, { x: (e.clientX - r.left - r.width / 2) * .2, y: (e.clientY - r.top - r.height / 2) * .2, duration: .4, ease: 'power2.out' });
      });
      b.addEventListener('mouseleave', () => gsap.to(b, { x: 0, y: 0, duration: .6, ease: 'elastic.out(1,.5)' }));
    });
    document.querySelectorAll('.imb-card').forEach(c => {
      c.addEventListener('mouseenter', () => gsap.to(c, { x: 3, duration: .3, ease: 'power2.out' }));
      c.addEventListener('mouseleave', () => gsap.to(c, { x: 0, duration: .5, ease: 'elastic.out(1,.5)' }));
    });
    // Card z-index on hover for glow overflow
    document.querySelectorAll('.sol-card').forEach(card => {
      card.addEventListener('mouseenter', () => { card.style.zIndex = '2'; });
      card.addEventListener('mouseleave', () => { card.style.zIndex = ''; });
    });
  }
}

/* ── FAQ accordion ── */
document.querySelectorAll('.faq-question').forEach(btn => {
  btn.addEventListener('click', () => {
    const item   = btn.closest('.faq-item');
    const isOpen = item.classList.contains('open');
    document.querySelectorAll('.faq-item').forEach(i => {
      i.classList.remove('open');
      i.querySelector('.faq-question').setAttribute('aria-expanded', 'false');
    });
    if (!isOpen) {
      item.classList.add('open');
      btn.setAttribute('aria-expanded', 'true');
    }
  });
});

/* ── Contact form ── */
(function () {
  const form    = document.getElementById('contactForm');
  const btnS    = document.getElementById('submitBtn');
  const success = document.getElementById('formSuccess');
  const stat    = document.getElementById('formStatus');
  if (!form) return;

  const PERSONAL_DOMAINS = new Set([
    'gmail.com','googlemail.com',
    'yahoo.com','yahoo.co.in','yahoo.co.uk','yahoo.com.au','ymail.com','rocketmail.com',
    'hotmail.com','hotmail.co.uk','hotmail.in','hotmail.fr',
    'outlook.com','outlook.in','live.com','live.in','msn.com',
    'icloud.com','me.com','mac.com',
    'aol.com','aim.com',
    'rediffmail.com',
    'protonmail.com','proton.me',
    'zohomail.com',
    'mail.com','email.com','inbox.com',
    'gmx.com','gmx.de','gmx.net',
    'tutanota.com','tutamail.com',
    'fastmail.com','fastmail.fm',
    'yandex.com','yandex.ru',
    'qq.com','163.com','126.com',
  ]);

  function isValidEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()); }
  function isCompanyEmail(v) {
    if (!isValidEmail(v)) return false;
    const domain = v.trim().split('@')[1].toLowerCase();
    return !PERSONAL_DOMAINS.has(domain);
  }

  function validateField(f) {
    const val = f.value.trim();
    let ok = true;
    let errMsg = '';

    if (f.tagName === 'SELECT') {
      // UPDATED: both #fsize and #findustry are now selects
      ok     = val !== '';
      errMsg = f.id === 'fsize'
        ? 'Please select your company size.'
        : 'Please select your industry.';
    } else if (f.id === 'femail') {
      if (!val) {
        ok = false; errMsg = 'Please enter your company email address.';
      } else if (!isValidEmail(val)) {
        ok = false; errMsg = 'Please enter a valid email address.';
      } else if (!isCompanyEmail(val)) {
        ok = false; errMsg = 'Please use your company email address (personal emails are not accepted).';
      }
      const errSpan = document.getElementById('femailErr');
      if (errSpan) errSpan.textContent = errMsg;
    } else {
      ok = val.length > 0;
    }

    f.classList.toggle('is-err',  !ok);
    f.classList.toggle('is-good',  ok && val.length > 0);
    return ok;
  }

  const requiredFields = form.querySelectorAll('[required]');

  requiredFields.forEach(f => {
    const evt = f.tagName === 'SELECT' ? 'change' : 'blur';
    f.addEventListener(evt, () => {
      validateField(f);
      if (f.tagName === 'SELECT') syncSelect(f);
    });
    if (f.tagName !== 'SELECT') {
      f.addEventListener('input', () => { if (f.classList.contains('is-err')) validateField(f); });
    }
  });

  function syncSelect(sel) {
    const hasVal = sel.value !== '';
    sel.classList.toggle('has-value',            hasVal);
    sel.classList.toggle('placeholder-selected', !hasVal);
    sel.style.color = hasVal ? '#ffffff' : 'rgba(255,255,255,0)';
  }

  // Sync all selects on init
  form.querySelectorAll('select').forEach(syncSelect);

  form.addEventListener('submit', async e => {
    e.preventDefault();
    let allOk = true;
    requiredFields.forEach(f => { if (!validateField(f)) allOk = false; });
    form.querySelectorAll('select').forEach(syncSelect);

    if (!allOk) {
      if (stat) stat.textContent = 'Please fix the errors above.';
      const firstErr = form.querySelector('.fl-input.is-err, .fl-select.is-err');
      firstErr?.focus();
      if (!reduced) {
        gsap.fromTo(form, { x: -6 }, { x: 6, duration: .07, ease: 'none', yoyo: true, repeat: 5,
          onComplete: () => gsap.set(form, { x: 0 }) });
      }
      return;
    }

    btnS.classList.add('loading');
    btnS.disabled = true;

    /* TODO: replace timeout with real fetch / EmailJS send */
    await new Promise(r => setTimeout(r, 1400));

    btnS.classList.remove('loading');
    btnS.classList.add('success');
    btnS.querySelector('.btn-txt').textContent = 'Sent ✓';
    if (success) success.classList.add('show');
    if (stat) stat.textContent = 'Message sent!';
    if (!reduced) gsap.fromTo(btnS, { scale: .9 }, { scale: 1, duration: .5, ease: 'elastic.out(1,.5)' });

    setTimeout(() => {
      form.reset();
      requiredFields.forEach(f => f.classList.remove('is-err', 'is-good'));
      form.querySelectorAll('select').forEach(syncSelect);
      btnS.classList.remove('success');
      btnS.disabled = false;
      btnS.querySelector('.btn-txt').textContent = 'Submit';
      if (success) success.classList.remove('show');
      if (stat) stat.textContent = '';
    }, 4000);
  });
})();

/* ── Back to top ── */
const btt = document.getElementById('btt');
window.addEventListener('scroll', () => btt.classList.toggle('show', window.scrollY > 500), { passive: true });
btt.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' }));

/* ── Smooth anchor links ── */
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
