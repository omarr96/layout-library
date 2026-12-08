/* Hero headline fit (added by code) */
(() => { const h = document.querySelector('[data-hero] h1'); if (!h) return;
  const lines = () => Math.round(h.getBoundingClientRect().height / (parseFloat(getComputedStyle(h).lineHeight) || parseFloat(getComputedStyle(h).fontSize) * 1.15));
  const fit = () => { h.style.fontSize = ''; h.style.maxWidth = ''; const most = innerWidth >= 1024 ? 3 : 4; const floor = innerWidth >= 1024 ? 40 : 32;
    if (lines() > most) { const mw = parseFloat(getComputedStyle(h).maxWidth); const room = h.parentElement ? h.parentElement.getBoundingClientRect().width : innerWidth; if (mw && mw < room - 1) h.style.maxWidth = 'none'; }
    let size = parseFloat(getComputedStyle(h).fontSize); let n = 0;
    while (lines() > most && size > floor && n < 20) { size = Math.max(floor, size * 0.94); h.style.fontSize = size + 'px'; n += 1; } };
  fit(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit); let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(fit, 150); });
})();

/* Light words on a photo with no shade get one (added by code; owner 2026-12-03: Merewell's white headline sat on a sand-coloured photo) */
(() => {
  const hero = document.querySelector('[data-hero]'); if (!hero) return;
  const rgb = (c) => { const m = /rgba?\(([\d.]+)[, ]+([\d.]+)[, ]+([\d.]+)(?:[, /]+([\d.]+))?/.exec(c || ''); if (!m) return null; return { l: (0.2126 * m[1] + 0.7152 * m[2] + 0.0722 * m[3]) / 255, a: m[4] === undefined ? 1 : +m[4] }; };
  const words = Array.prototype.filter.call(hero.querySelectorAll('h1, h1 ~ p, .lead'), (e) => { const c = rgb(getComputedStyle(e).color); return c && c.l > 0.6 && e.getBoundingClientRect().width; });
  if (!words.length) return;
  const shade = () => {
    if (hero.hasAttribute('data-shaded')) return;
    const photos = new Set();
    for (const e of words) {
      const r = e.getBoundingClientRect();
      for (const fx of [0.1, 0.5, 0.9]) for (const fy of [0.3, 0.7]) {
        const x = r.left + r.width * fx; const y = r.top + r.height * fy;
        if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) continue;
        for (const el of document.elementsFromPoint(x, y)) {
          if (el === e || e.contains(el) || !hero.contains(el) && el !== hero) continue;
          if (/^(IMG|VIDEO)$/.test(el.tagName)) { photos.add(el); break; }
          const st = getComputedStyle(el); const bi = st.backgroundImage || 'none';
          if (/url\(/.test(bi)) { photos.add(el); break; }
          if (bi !== 'none') break;
          const bg = rgb(st.backgroundColor); if (bg && bg.a >= 0.3) break;
        }
      }
    }
    if (!photos.size) return;
    const all = new Set(photos);
    photos.forEach((el) => { const sw = el.closest('.swiper'); if (sw) sw.querySelectorAll('img, video').forEach((x) => all.add(x)); });
    all.forEach((el) => el.setAttribute(/^(IMG|VIDEO)$/.test(el.tagName) ? 'data-shaded' : 'data-shaded-ground', ''));
    hero.setAttribute('data-shaded', '');
  };
  if (document.readyState === 'complete') shade(); else addEventListener('load', shade);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(shade);
})();

/* Preloader and the banner's start (added by code, motionPlan.ts) */
(() => {
  const d = document.documentElement;
  if (!document.querySelector('[data-zj-preload]')) return;
  d.classList.add('zj-wait');
  let over = false;
  const done = () => { if (over) return; over = true; d.classList.add('zj-loaded'); requestAnimationFrame(() => d.classList.remove('zj-wait')); };
  if (document.readyState === 'complete') done(); else { addEventListener('load', done, { once: true }); setTimeout(done, 4000); }
})();

/* Entrances play once (added by code, motionPlan.ts) */
(() => {
  const hero = document.querySelector('[data-hero-motion]');
  // The banner has its own entrance (HERO_ENTRANCE in REVEAL_CSS): its parts are shown at once, never waiting for scroll.
  if (hero) hero.querySelectorAll('[data-reveal], [data-reveal-stagger] > *').forEach((e) => e.classList.add('zj-in'));
  // The banner title arrives word by word at every level (the page's file is not changed, only what the browser shows).
  const h1 = hero ? hero.querySelector('h1') : null;
  if (h1 && !h1.querySelector('.zj-w') && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    let i = 0;
    const word = (w) => { const o = document.createElement('span'); o.className = 'zj-w'; const n = document.createElement('span'); n.className = 'zj-wi'; n.style.setProperty('--zj-i', String(i++)); n.textContent = w; o.appendChild(n); return o; };
    const walk = (n) => { [...n.childNodes].forEach((c) => { if (c.nodeType === 3) { const f = document.createDocumentFragment(); c.textContent.split(/(\s+)/).forEach((w) => { if (!w) return; f.appendChild(/^\s+$/.test(w) ? document.createTextNode(w) : word(w)); }); c.replaceWith(f); } else if (c.nodeType === 1 && !/^(BR|SVG|IMG)$/i.test(c.tagName)) walk(c); }); };
    walk(h1); h1.classList.add('zj-split');
  }
  const els = [...document.querySelectorAll('[data-reveal], [data-reveal-stagger] > *')].filter((e) => !(hero && hero.contains(e)));
  if (!els.length || !('IntersectionObserver' in window) || document.querySelector('[data-page-mode]') || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.querySelectorAll('[data-reveal-stagger]').forEach((g) => [...g.children].forEach((c, i) => c.style.setProperty('--zj-d', String(Math.min(i, 4) * 0.08) + 's')));
  const io = new IntersectionObserver((seen) => seen.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('zj-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -6% 0px' });
  els.forEach((el) => io.observe(el));
  document.documentElement.classList.add('zj-reveal');
})();

/* Sliders (added by code: sliderControls.ts) */
(() => {
  if (window.zjSlider) return;
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const make = (tag, cls, label) => { const x = document.createElement(tag); x.className = cls; if (tag === 'button') { x.type = 'button'; x.setAttribute('aria-label', label); } return x; };
  const barFor = (el) => {
    for (let c = el.nextElementSibling; c; c = c.nextElementSibling) if (c.classList.contains('slider-controls') && !c.dataset.zjTaken) return c;
    const own = el.querySelector('.slider-controls');
    if (own && !own.dataset.zjTaken) return own;
    const sec = el.closest('section, header, footer') || el.parentElement;
    return sec ? Array.prototype.find.call(sec.querySelectorAll('.slider-controls'), (c) => !c.dataset.zjTaken) || null : null;
  };
  window.zjSlider = function (target, given) {
    const el = typeof target === 'string' ? document.querySelector(target) : target;
    if (!el || !window.Swiper || !el.classList || !el.classList.contains('swiper')) return el && el.swiper ? el.swiper : null;
    if (el.swiper) return el.swiper;
    const d = el.dataset; const g = given || {};
    const per = Math.max(1, Math.min(4, Math.round(parseFloat(d.perView || (typeof g.slidesPerView === 'number' ? String(g.slidesPerView) : '1')) || 1)));
    const fade = d.effect === 'fade' || g.effect === 'fade';
    const sec = el.closest('section, header, footer') || el.parentElement;
    let bar = barFor(el);
    if (!bar) { bar = make('div', 'slider-controls'); el.after(bar); }
    bar.dataset.zjTaken = '1';
    const pick = (cls) => bar.querySelector('.' + cls) || Array.prototype.find.call(sec.querySelectorAll('.' + cls), (x) => !x.closest('.slider-controls') && !x.closest('.swiper'));
    let prev = pick('swiper-button-prev'); let dots = pick('swiper-pagination'); let next = pick('swiper-button-next');
    if (!prev) prev = make('button', 'swiper-button-prev', 'Previous slide');
    if (!dots) dots = make('div', 'swiper-pagination', '');
    if (!next) next = make('button', 'swiper-button-next', 'Next slide');
    bar.append(prev, dots, next);
    [prev, next].forEach((b, i) => { b.innerHTML = ''; b.classList.remove('btn', 'btn-icon', 'btn-primary', 'btn-ghost', 'btn-light', 'btn-sm'); if (!b.getAttribute('aria-label')) b.setAttribute('aria-label', i ? 'Next slide' : 'Previous slide'); if (b.tagName !== 'BUTTON') b.setAttribute('role', 'button'); });
    if (d.controls === 'overlay') { bar.classList.add('is-overlay'); const p = el.parentElement; if (p && getComputedStyle(p).position === 'static') p.style.position = 'relative'; }
    const auto = (d.autoplay !== undefined || (g.autoplay && g.autoplay !== false)) && !reduce;
    const sw = new Swiper(el, {
      rewind: true, speed: 600, grabCursor: true, watchOverflow: true,
      slidesPerView: per > 1 && !fade ? 1.15 : 1, spaceBetween: 16, autoHeight: per === 1 && !fade,
      breakpoints: fade ? {} : { 640: { slidesPerView: Math.min(per, 2), spaceBetween: 20 }, 1024: { slidesPerView: per, spaceBetween: 24 } },
      effect: fade ? 'fade' : 'slide', fadeEffect: { crossFade: true },
      navigation: { prevEl: prev, nextEl: next }, pagination: { el: dots, clickable: true },
      keyboard: { enabled: true, onlyInViewport: true }, a11y: { enabled: true },
      autoplay: auto ? { delay: 5000, pauseOnMouseEnter: true, disableOnInteraction: true } : false,
      on: { lock: () => { bar.hidden = true; }, unlock: () => { bar.hidden = false; } },
    });
    // Measured again once the fonts and photos are in (owner, 2026-12-03: Northline's quote was cut, its height taken
    // before the heading font had loaded).
    const again = () => { try { sw.update(); if (sw.params.autoHeight) sw.updateAutoHeight(0); } catch (e) { /* gone */ } };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(again);
    if (document.readyState === 'complete') setTimeout(again, 0); else window.addEventListener('load', again);
    return sw;
  };
  const start = () => document.querySelectorAll('.swiper').forEach((el) => window.zjSlider(el));
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

/* Header */
(() => {
  const root = document.querySelector(".s-header");
  if (!root) return;
/* Site header menu (added by code) */
(() => {
  const h = root.matches('header') ? root : root.querySelector('header');
  const btn = h && h.querySelector('.menu-toggle');
  const nav = h && h.querySelector('.site-nav');
  if (!h || !btn || !nav) return;
  // A logo the design centred between links (owner, 2026-12-03): the header is marked whatever layout was asked, so
  // no button sits in its bar on wide screens (a top bar may carry one).
  const logo = h.querySelector('.s-header-logo, a[class*="logo"], [class*="brand"]');
  const markCentre = () => { if (!logo || window.innerWidth < 1024 || h.hasAttribute('data-centred-logo')) return; const r = h.getBoundingClientRect(); const l = logo.getBoundingClientRect(); if (!l.width) return; const links = Array.prototype.map.call(nav.querySelectorAll('a:not(.btn)'), (a) => a.getBoundingClientRect()).filter((b) => b.width); const mid = l.left + l.width / 2; if (Math.abs(mid - (r.left + r.width / 2)) < r.width * 0.06 && links.some((b) => b.right <= l.left) && links.some((b) => b.left >= l.right)) h.setAttribute('data-centred-logo', ''); };
  markCentre();
  window.addEventListener('resize', markCentre);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(markCentre);
  const set = (open) => { if (open) h.setAttribute('data-open', ''); else h.removeAttribute('data-open'); btn.setAttribute('aria-expanded', open ? 'true' : 'false'); btn.setAttribute('aria-label', open ? 'Close the menu' : 'Open the menu'); };
  btn.addEventListener('click', () => set(btn.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', (e) => { if (e.target.closest && e.target.closest('a')) set(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && h.hasAttribute('data-open')) { set(false); btn.focus(); } });
  document.addEventListener('click', (e) => { if (h.hasAttribute('data-open') && !h.contains(e.target)) set(false); });
  // Scrolled: the header knows it (an "over" header takes its ground; the editor's Scrolled look).
  const stuck = () => { if (window.scrollY > 8) h.setAttribute('data-stuck', ''); else h.removeAttribute('data-stuck'); };
  window.addEventListener('scroll', stuck, { passive: true });
  stuck();
  // Light under a see-through header: it takes its dark ground at once (light text never sits on a light hero).
  const under = document.querySelector('main > [data-under-header]:first-child');
  const lum = (c) => { const m = /rgba?\(([\d.]+)[, ]+([\d.]+)[, ]+([\d.]+)(?:[, /]+([\d.]+))?/.exec(c || ''); if (!m || (m[4] !== undefined && +m[4] < 0.5)) return null; return (0.2126 * m[1] + 0.7152 * m[2] + 0.0722 * m[3]) / 255; };
  const groundAt = (x, y) => { const el = document.elementsFromPoint(x, y).find((e) => !h.contains(e)); for (let e = el; e && e !== document.documentElement; e = e.parentElement) { if (/^(IMG|VIDEO|PICTURE|CANVAS|IFRAME)$/.test(e.tagName)) return 'photo'; const st = getComputedStyle(e); const bi = st.backgroundImage || 'none'; if (bi !== 'none') { if (/url\(/.test(bi)) return 'photo'; const ls = (bi.match(/rgba?\([^)]*\)/g) || []).map(lum).filter((v) => v !== null); if (ls.length) return ls.reduce((a, b) => a + b, 0) / ls.length > 0.5 ? 'light' : 'dark'; } const l = lum(st.backgroundColor); if (l !== null) return l > 0.5 ? 'light' : 'dark'; } return 'light'; };
  const checkGround = () => { if (!under || h.getAttribute('data-zj-header') !== 'over' || window.scrollY > 8) return; const r = h.getBoundingClientRect(); const y = r.top + r.height / 2; const light = [0.15, 0.5, 0.85].some((f) => groundAt(window.innerWidth * f, y) === 'light'); if (light) h.setAttribute('data-on-light', ''); else h.removeAttribute('data-on-light'); };
  if (document.readyState === 'complete') checkGround(); else window.addEventListener('load', checkGround);
  window.addEventListener('resize', checkGround);
  window.addEventListener('scroll', () => { if (window.scrollY <= 8) checkGround(); }, { passive: true });
  const wide = matchMedia('(min-width: 1024px)');
  if (wide.addEventListener) wide.addEventListener('change', (m) => { if (m.matches) set(false); });
})();
})();

/* Our teachers */
(() => {
  const root = document.querySelector(".s-teachers");
  if (!root) return;
root.querySelectorAll('.s-teachers__plus').forEach(function(b){
  b.addEventListener('click',function(){
    var open=b.getAttribute('aria-expanded')==='true';
    root.querySelectorAll('.s-teachers__plus').forEach(function(o){o.setAttribute('aria-expanded','false');});
    b.setAttribute('aria-expanded',open?'false':'true');
  });
});
})();

/* Play buttons (added by code, motionPlan.ts) */
(() => {
  document.querySelectorAll('[data-plays]').forEach((b) => {
    const t = document.getElementById(b.getAttribute('data-plays') || '');
    if (!t) return;
    const m = /^(VIDEO|AUDIO)$/.test(t.tagName) ? t : t.querySelector('video, audio');
    const play = () => { if (!m) return; const p = m.play(); if (p && p.catch) p.catch(() => {}); };
    b.addEventListener('click', (e) => {
      if (b.tagName === 'A') e.preventDefault();
      setTimeout(() => {
        if (t.tagName === 'DIALOG' && t.showModal) { if (!t.open) t.showModal(); play(); return; }
        if (!m) return;
        if (m.paused) { if (!m.hasAttribute('controls')) m.setAttribute('controls', ''); play(); } else m.pause();
      }, 0);
    });
    if (m && t.tagName !== 'DIALOG') {
      m.addEventListener('play', () => b.classList.add('is-playing'));
      m.addEventListener('pause', () => b.classList.remove('is-playing'));
      m.addEventListener('ended', () => b.classList.remove('is-playing'));
    }
    if (t.tagName === 'DIALOG') {
      t.addEventListener('close', () => { if (m && m.pause) m.pause(); });
      t.addEventListener('click', (e) => { if (e.target === t || (e.target.closest && e.target.closest('[data-close]'))) t.close(); });
    }
  });
})();
