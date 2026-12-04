/* ADVERSE · site.js · page behaviours on top of app.js
   loader (Anduril 1.5 s + roller), mobile menu, marquee, video hover, word reveal + chapter counter (Anduril /space),
   numbered subnav highlight (Palantir), portfolio tabs (Applied), form fallback. */
(() => {
  const root = document.documentElement, reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const A = window.ADVERSE || {};

  /* ---- loader */
  const loader = document.querySelector('.loader');
  let seen = false; try { seen = sessionStorage.getItem('intro') === '1'; sessionStorage.setItem('intro', '1'); } catch (_) {}
  if (loader && seen) loader.remove();   // the intro plays once, on the first page of the visit
  if (loader && !seen) {
    const pct = loader.querySelector('[data-pct]'); const t0 = performance.now(), dur = reduce ? 0 : 1700;
    if (A.lenis) A.lenis.stop();
    const tick = now => { const p = dur ? Math.min(1, (now - t0) / dur) : 1; if (pct) pct.textContent = String(Math.round(p * 100)).padStart(3, '0'); if (p < 1) requestAnimationFrame(tick); else finish(); };
    const finish = () => { loader.classList.add('done'); if (A.lenis) A.lenis.start(); setTimeout(() => loader.remove(), 700); };
    requestAnimationFrame(tick);
  }

  /* ---- mobile menu */
  const burger = document.querySelector('.burger'), menu = document.querySelector('.menu');
  if (burger && menu) burger.addEventListener('click', () => { const open = menu.classList.toggle('open'); burger.textContent = open ? 'Close' : 'Menu'; burger.setAttribute('aria-expanded', open); root.classList.toggle('menu-open', open); if (A.lenis) open ? A.lenis.stop() : A.lenis.start(); });

  /* ---- marquee: duplicate the track once so it loops seamlessly */
  document.querySelectorAll('.marquee .track').forEach(t => { t.innerHTML += t.innerHTML; });

  /* ---- videos: play on hover (fine pointer) or when in view (touch) */
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  document.querySelectorAll('video[data-hover]').forEach(v => {
    v.muted = true; v.loop = true; v.playsInline = true;
    const host = v.closest('a, .prow, .project') || v;
    if (fine) { host.addEventListener('mouseenter', () => v.play().catch(() => {})); host.addEventListener('mouseleave', () => v.pause()); }
    else { new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? v.play().catch(() => {}) : v.pause()), { threshold: .5 }).observe(v); }
  });
  document.querySelectorAll('video[autoplay]').forEach(v => { v.muted = true; v.play().catch(() => {}); });
  /* ---- data-auto: the chapter films. Same picture as autoplay, but each one downloads and starts only when it is one screen away, and rests once two screens past */
  const auto = new IntersectionObserver(es => es.forEach(e => { const v = e.target; if (e.isIntersecting) { if (v.preload === 'none') v.preload = 'auto'; v.play().catch(() => {}); } else if (!v.paused) v.pause(); }), { rootMargin: '100% 0px 100% 0px' });
  document.querySelectorAll('video[data-auto]').forEach(v => auto.observe(v));

  /* ---- word reveal, scrubbed by scroll */
  const revealWords = el => { el.querySelectorAll('.w').forEach((w, i) => { w.classList.remove('on'); w.style.transitionDelay = (i * 35) + 'ms'; }); requestAnimationFrame(() => requestAnimationFrame(() => el.querySelectorAll('.w').forEach(w => w.classList.add('on')))); };
  document.querySelectorAll('.words').forEach(el => {
    const words = el.textContent.trim().split(/\s+/); el.innerHTML = words.map(w => `<span class="w">${w}</span>`).join(' ');
    const spans = el.querySelectorAll('.w');
    if (el.hasAttribute('data-stagger')) { if (!el.closest('[hidden]')) setTimeout(() => revealWords(el), 300); return; }
    if (window.gsap && window.ScrollTrigger && !reduce) {
      ScrollTrigger.create({ trigger: el, start: 'top 85%', end: 'bottom 45%', scrub: true, onUpdate: s => { const n = Math.round(s.progress * spans.length); spans.forEach((w, i) => w.classList.toggle('on', i < n)); } });
    } else spans.forEach(w => w.classList.add('on'));
  });

  /* ---- capabilities tabs (Anduril /space) */
  document.querySelectorAll('.captabs').forEach(tabs => {
    const buttons = [...tabs.querySelectorAll('.captab')];
    const show = b => {
      buttons.forEach(x => x.setAttribute('aria-selected', x === b));
      document.querySelectorAll('.cappanel').forEach(pn => { const on = pn.id === b.getAttribute('aria-controls'); pn.hidden = !on;
        if (on) { const w = pn.querySelector('.words'); if (w) revealWords(w); const v = pn.querySelector('video'); if (v) v.play().catch(() => {}); } });
      if (window.ScrollTrigger) ScrollTrigger.refresh();
    };
    buttons.forEach(b => b.addEventListener('click', () => show(b)));
    tabs.addEventListener('keydown', e => { const i = buttons.findIndex(b => b.getAttribute('aria-selected') === 'true'); if (e.key === 'ArrowRight') show(buttons[(i + 1) % buttons.length]); if (e.key === 'ArrowLeft') show(buttons[(i - 1 + buttons.length) % buttons.length]); });
    const first = document.querySelector('.cappanel:not([hidden]) video'); if (first) first.play().catch(() => {});
  });

  /* ---- chapter counter 01 / 04 */
  const counter = document.querySelector('.chap-counter');
  if (counter) {
    const chapters = [...document.querySelectorAll('.chapter')], cur = counter.querySelector('[data-cur]'), name = counter.querySelector('[data-name]'), bar = counter.querySelector('.bar i');
    const set = i => { cur.textContent = String(i + 1).padStart(2, '0'); if (name) name.textContent = chapters[i].dataset.title || ''; if (bar) bar.style.width = ((i + 1) / chapters.length * 100) + '%'; };
    if (window.ScrollTrigger) chapters.forEach((c, i) => ScrollTrigger.create({ trigger: c, start: 'top 50%', end: 'bottom 50%', onEnter: () => set(i), onEnterBack: () => set(i) }));
    else new IntersectionObserver(es => es.forEach(e => e.isIntersecting && set(chapters.indexOf(e.target))), { threshold: .5 }).observe && chapters.forEach(c => new IntersectionObserver(es => es.forEach(e => e.isIntersecting && set(chapters.indexOf(e.target))), { threshold: .5 }).observe(c));
    set(0);
    const themed = [...document.querySelectorAll('section[data-theme], footer[data-theme]')];
    const follow = () => { const r = counter.getBoundingClientRect(), y = r.top + r.height / 2; const s = themed.find(sec => { const b = sec.getBoundingClientRect(); return b.top <= y && b.bottom > y; }); if (s && s.dataset.theme !== counter.dataset.theme) counter.dataset.theme = s.dataset.theme; };
    addEventListener('scroll', follow, { passive: true }); follow();
  }

  /* ---- numbered subnav highlight */
  const sub = document.querySelector('.subnav');
  if (sub) {
    const links = [...sub.querySelectorAll('a[href^="#"]')], secs = links.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
    const mark = () => { const y = innerHeight * .35; let on = null; secs.forEach(s => { if (s.getBoundingClientRect().top <= y) on = s; }); links.forEach(a => a.classList.toggle('on', on && a.getAttribute('href') === '#' + on.id)); };
    addEventListener('scroll', mark, { passive: true }); mark();
    links.forEach(a => a.addEventListener('click', e => { const t = document.querySelector(a.getAttribute('href')); if (!t) return; e.preventDefault(); if (A.lenis) A.lenis.scrollTo(t, { offset: -40 }); else t.scrollIntoView({ behavior: 'smooth' }); }));
  }

  /* ---- portfolio tabs */
  const tabs = document.querySelector('.tabs');
  if (tabs) {
    const items = [...document.querySelectorAll('[data-tags]')];
    tabs.addEventListener('click', e => { const b = e.target.closest('.tab'); if (!b) return; const f = b.dataset.filter;
      tabs.querySelectorAll('.tab').forEach(t => t.setAttribute('aria-selected', t === b)); items.forEach(it => it.classList.toggle('hidden', f !== 'all' && !it.dataset.tags.split('|').includes(f)));
      if (window.ScrollTrigger) ScrollTrigger.refresh(); });
  }

  /* ---- form: posts JSON to data-endpoint (brand.form_endpoint in site.json); without one, falls back to a prefilled email */
  document.querySelectorAll('form[data-mailto]').forEach(f => f.addEventListener('submit', async e => {
    e.preventDefault(); const d = new FormData(f); if (d.get('website')) return;
    const n = f.querySelector('.note'), say = (t, state) => { if (n) { n.textContent = t; n.dataset.state = state || ''; } }, mail = f.dataset.mailto;
    if (!f.dataset.endpoint) {
      const body = ['Name: ' + d.get('name'), 'Email: ' + d.get('email'), 'Company: ' + (d.get('company') || ''), '', d.get('message')].join('\n');
      location.href = `mailto:${mail}?subject=${encodeURIComponent('Contact from the Sculpteo site')}&body=${encodeURIComponent(body)}`; say('Opening your email app'); return;
    }
    d.delete('website'); f.setAttribute('aria-busy', 'true'); say('Sending');
    try {
      const r = await fetch(f.dataset.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ ...Object.fromEntries(d), _subject: 'Contact from the Sculpteo site' }) });
      if (!r.ok) throw new Error(r.status);
      f.reset(); say('Message sent. Thank you.', 'ok');
    } catch (err) { say('Could not send. Write to ' + mail, 'error'); }
    f.removeAttribute('aria-busy');
  }));

  /* ---- cursor reticle on the heroes (mouse only): crosshair + frame + position in the frame */
  if (matchMedia('(hover: hover) and (pointer: fine)').matches && !reduce) document.querySelectorAll('.hero, .mission-hero').forEach(hero => {
    const r = document.createElement('div'); r.className = 'reticle'; r.setAttribute('aria-hidden', 'true');
    r.innerHTML = '<i class="h"></i><i class="v"></i><span class="box"></span><span class="xy"></span>'; hero.appendChild(r);
    const [h, v, box, xy] = r.children; let x = 0, y = 0, raf = 0;
    const draw = () => { raf = 0; h.style.transform = `translateY(${y}px)`; v.style.transform = `translateX(${x}px)`; box.style.transform = xy.style.transform = `translate(${x}px, ${y}px)`;
       };
    hero.addEventListener('mousemove', e => { const b = hero.getBoundingClientRect(); x = e.clientX - b.left; y = e.clientY - b.top; r.classList.add('on'); if (!raf) raf = requestAnimationFrame(draw); });
    hero.addEventListener('mouseleave', () => r.classList.remove('on'));
  });

  /* ---- nav blend: menu open keeps nav readable */
  const nav = document.querySelector('.nav'); if (nav && menu) new MutationObserver(() => nav.style.mixBlendMode = menu.classList.contains('open') ? 'normal' : '').observe(menu, { attributes: true });
})();

// films: the player replaces the still when the visitor asks for it
document.addEventListener('click', e => { const b = e.target.closest('[data-video]'); if (!b) return; const f = document.createElement('iframe'); f.src = b.dataset.video; f.allow = 'autoplay; fullscreen; picture-in-picture'; f.allowFullscreen = true; f.title = 'Video'; b.replaceWith(f); });

// figures count up once, when they come into view
(() => { const els = document.querySelectorAll('[data-count]'); if (!els.length || matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; io.unobserve(e.target); const el = e.target, raw = el.dataset.count, end = parseFloat(raw.replace(/[, ]/g, '')), dec = (raw.split('.')[1] || '').length, sep = raw.includes(','), t0 = performance.now();
    if (!isFinite(end)) return; const fmt = v => sep ? Math.round(v).toLocaleString('en-US') : v.toFixed(dec);
    const tick = t => { const k = Math.min(1, (t - t0) / 1400), v = end * (1 - Math.pow(1 - k, 4)); el.textContent = k < 1 ? fmt(v) : raw; if (k < 1) requestAnimationFrame(tick); }; requestAnimationFrame(tick); }), { threshold: .6 });
  els.forEach(el => io.observe(el)); })();
// customer quotes: step through them
document.querySelectorAll('[data-slider]').forEach(s => { const q = [...s.querySelectorAll('.qt')], c = s.querySelector('.qts-c'); let i = 0; s.classList.add('js');
  const show = n => { i = (n + q.length) % q.length; q.forEach((x, k) => x.classList.toggle('on', k === i)); c.textContent = (i + 1) + ' / ' + q.length; }; show(0);
  s.querySelector('[data-prev]').onclick = () => show(i - 1); s.querySelector('[data-next]').onclick = () => show(i + 1); });

// light / dark switch, remembered
document.addEventListener('click', e => { if (!e.target.closest('[data-mode-toggle]')) return; const r = document.documentElement, on = r.dataset.mode !== 'inv'; if (on) r.dataset.mode = 'inv'; else delete r.dataset.mode; try { localStorage.setItem('mode', on ? 'inv' : '') } catch (_) {} });

// page change: a short fade out, the next page fades in
(() => { if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.addEventListener('click', e => { const a = e.target.closest('a[href]'); if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank' || a.hasAttribute('download')) return;
    const u = new URL(a.href, location.href); if (u.origin !== location.origin || (u.pathname === location.pathname && u.hash)) return;
    e.preventDefault(); document.documentElement.classList.add('leaving'); setTimeout(() => { location.href = u.href; }, 260); });
  addEventListener('pageshow', () => document.documentElement.classList.remove('leaving')); })();

/* hero carousel: next photo every 5 s */
(function(){const c=document.querySelector('[data-carousel]');if(!c)return;const im=[...c.querySelectorAll('img')],dots=[...document.querySelectorAll('.carousel-dots i')];let i=0;
setInterval(()=>{im[i].classList.remove('on');dots[i]&&dots[i].classList.remove('on');i=(i+1)%im.length;im[i].loading='eager';im[i].classList.add('on');dots[i]&&dots[i].classList.add('on')},5000)})();
