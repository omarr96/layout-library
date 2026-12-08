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

/* Big numbers stay whole (added by code) */
(() => {
  const NUM = /^[+~≈<>]?\s?[৳$€£₹]?\s?\d[\d,.\s/:]*\s?(?:%|\+|k|K|m|M|bn|x|×|tk|lakh|cr|hrs?|yrs?|\/7)?\+?$/;
  const box = (el) => { let p = el.parentElement; while (p && /^inline/.test(getComputedStyle(p).display)) p = p.parentElement; if (!p) return 0; const cs = getComputedStyle(p); return p.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight); };
  const nums = Array.prototype.filter.call(document.querySelectorAll('body *'), (el) => { if (el.children.length > 2 || el.closest('svg, table, [data-kit="chart"], .zj-preload')) return false; const t = (el.textContent || '').trim(); return t.length > 0 && t.length <= 14 && NUM.test(t) && parseFloat(getComputedStyle(el).fontSize) >= 36; });
  if (!nums.length) return;
  const fit = () => nums.forEach((el) => {
    el.style.fontSize = ''; el.style.whiteSpace = 'nowrap'; el.style.overflowWrap = 'normal'; el.style.wordBreak = 'normal';
    const room = box(el); if (!room) return;
    let size = parseFloat(getComputedStyle(el).fontSize); let n = 0;
    while (el.getBoundingClientRect().width > room + 1 && size > 24 && n < 24) { size = Math.max(24, size * 0.93); el.style.fontSize = size + 'px'; n += 1; }
  });
  fit(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(fit, 150); });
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
    // Punctuation right after a word (a comma after an italic word) stays on that word, never alone at a line's start
    // (owner, 2026-12-07: ", in Banani" began a line).
    let last = null;
    const word = (w) => { const o = document.createElement('span'); o.className = 'zj-w'; const n = document.createElement('span'); n.className = 'zj-wi'; n.style.setProperty('--zj-i', String(i++)); n.textContent = w; o.appendChild(n); last = n; return o; };
    const walk = (n) => { [...n.childNodes].forEach((c) => { if (c.nodeType === 3) { const f = document.createDocumentFragment(); c.textContent.split(/(\s+)/).forEach((w, k) => { if (!w) return; if (/^\s+$/.test(w)) { f.appendChild(document.createTextNode(w)); last = null; return; } if (k === 0 && last && /^[,.;:!?)\]}%»”’…]+$/.test(w)) { last.textContent += w; return; } f.appendChild(word(w)); }); c.replaceWith(f); } else if (c.nodeType === 1 && !/^(BR|SVG|IMG)$/i.test(c.tagName)) walk(c); }); };
    walk(h1); h1.classList.add('zj-split');
  }
  const els = [...document.querySelectorAll('[data-reveal], [data-reveal-stagger] > *')].filter((e) => !(hero && hero.contains(e)));
  if (!els.length || !('IntersectionObserver' in window) || document.querySelector('[data-page-mode]') || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.querySelectorAll('[data-reveal-stagger]').forEach((g) => [...g.children].forEach((c, i) => c.style.setProperty('--zj-d', String(Math.min(i, 4) * 0.08) + 's')));
  const io = new IntersectionObserver((seen) => seen.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('zj-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -6% 0px' });
  els.forEach((el) => io.observe(el));
  document.documentElement.classList.add('zj-reveal');
})();

/* Motion kit (added by code, motionPlan.ts) */
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  // Lines: each word wrapped once, revealed when the heading comes into view.
  const heads = Array.prototype.slice.call(document.querySelectorAll('[data-kit="lines"]'));
  heads.forEach((h) => {
    if (h.querySelector('.zj-kw')) return;
    let i = 0;
    let last = null;
    const walk = (node) => {
      Array.prototype.slice.call(node.childNodes).forEach((n) => {
        if (n.nodeType === 3 && n.textContent.trim()) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((w, k) => {
            if (!w) return;
            if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(w)); last = null; return; }
            // Punctuation right after a word stays on it (never alone at the start of a line).
            if (k === 0 && last && /^[,.;:!?)\]}%»”’…]+$/.test(w)) { last.textContent += w; return; }
            const s = document.createElement('span'); s.className = 'zj-kw'; s.style.setProperty('--i', String(i++)); s.textContent = w; frag.appendChild(s); last = s;
          });
          n.parentNode.replaceChild(frag, n);
        } else if (n.nodeType === 1 && !/^(IMG|SVG|VIDEO|BR)$/i.test(n.tagName)) walk(n);
      });
    };
    walk(h);
  });
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('zj-kin'); io.unobserve(e.target); } }), { threshold: 0.2 });
    heads.forEach((h) => io.observe(h));
  } else heads.forEach((h) => h.classList.add('zj-kin'));
  // Parallax: a gentle drift against the scroll, on wide screens only.
  const drift = Array.prototype.slice.call(document.querySelectorAll('[data-kit="parallax"]'));
  if (drift.length && innerWidth >= 1024) {
    let ticking = false;
    const run = () => { ticking = false; const vh = innerHeight; drift.forEach((el) => { const r = el.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh) return; const d = (r.top + r.height / 2 - vh / 2) * -0.06; el.style.transform = 'translate3d(0,' + d.toFixed(1) + 'px,0)'; }); };
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(run); } }, { passive: true });
    run();
  }
  // Magnet: the button leans toward the pointer.
  Array.prototype.slice.call(document.querySelectorAll('[data-kit="magnet"]')).forEach((b) => {
    b.addEventListener('pointermove', (e) => { const r = b.getBoundingClientRect(); const x = (e.clientX - r.left - r.width / 2) * 0.18; const y = (e.clientY - r.top - r.height / 2) * 0.25; b.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)'; });
    b.addEventListener('pointerleave', () => { b.style.transform = ''; });
  });
})();

/* Component kit (added by code, componentKit.ts) */
(() => {
  const kit = (id, start) => Array.prototype.slice.call(document.querySelectorAll('[data-kit="' + id + '"]')).forEach((el) => {
    if (el.classList.contains('zj-kit-ready')) return;
    try { start(el); el.classList.add('zj-kit-ready'); } catch (e) { /* the element stays as plain content */ }
  });
  /* kit:before-after */
  // Before/after: a range over the photos moves the handle and the after photo's edge.
  kit('before-after', (el) => {
    const range = document.createElement('input');
    range.type = 'range'; range.min = '0'; range.max = '100'; range.value = '50'; range.className = 'zj-ba-range';
    const b = el.querySelector('[data-label="before"]'); const a = el.querySelector('[data-label="after"]');
    range.setAttribute('aria-label', ((b && b.textContent.trim()) || 'Before') + ' / ' + ((a && a.textContent.trim()) || 'After'));
    const handle = document.createElement('span');
    handle.className = 'zj-ba-handle'; handle.setAttribute('aria-hidden', 'true');
    handle.innerHTML = '<span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l-6 6 6 6M15 6l6 6-6 6"/></svg></span>';
    el.appendChild(range); el.appendChild(handle);
    const set = () => el.style.setProperty('--pos', range.value + '%');
    range.addEventListener('input', set); set();
  });
  /* kit:flip */
  // Flip cards: hover and focus turn them (CSS); a tap or Enter turns them too.
  kit('flip', (el) => {
    if (!el.querySelector('a,button,input,select,textarea,[tabindex]')) el.tabIndex = 0;
    const turn = () => el.classList.toggle('zj-flipped');
    el.addEventListener('click', (e) => { if (matchMedia('(hover: none)').matches && !e.target.closest('a,button')) turn(); });
    el.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target === el) { e.preventDefault(); turn(); } });
  });
  /* kit:timeline */
  // Timeline: the line fills and the dots light up as the visitor scrolls past them.
  kit('timeline', (el) => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { Array.prototype.slice.call(el.children).forEach((s) => s.classList.add('zj-on')); return; }
    const steps = Array.prototype.slice.call(el.querySelectorAll(':scope > [data-step]'));
    let ticking = false;
    const run = () => {
      ticking = false;
      const mark = innerHeight * 0.62; const r = el.getBoundingClientRect();
      el.style.setProperty('--progress', Math.min(1, Math.max(0, (mark - r.top) / Math.max(1, r.height))).toFixed(3));
      steps.forEach((s) => s.classList.toggle('zj-on', s.getBoundingClientRect().top < mark));
    };
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(run); } }, { passive: true });
    addEventListener('resize', run); run();
  });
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
    // WHICH CONTROLS (owner, 2026-12-06: "always dots and arrows together, but not where we need both"): data-nav says
    // dots, arrows, both, fraction ("02 / 06") or none; without it, by the slider's shape: several cards in view →
    // arrows; one slide at a time → dots (a counter when there are more than six).
    const count = el.querySelectorAll('.swiper-slide').length;
    const nav = /^(dots|arrows|both|fraction|none)$/.test(d.nav || '') ? d.nav : per > 1 ? 'arrows' : count > 6 ? 'fraction' : 'dots';
    const wantArrows = nav === 'arrows' || nav === 'both';
    const wantDots = nav === 'dots' || nav === 'both' || nav === 'fraction';
    let prev = pick('swiper-button-prev'); let dots = pick('swiper-pagination'); let next = pick('swiper-button-next');
    if (!wantArrows) { if (prev) prev.remove(); if (next) next.remove(); prev = null; next = null; }
    if (!wantDots && dots) { dots.remove(); dots = null; }
    if (wantArrows && !prev) prev = make('button', 'swiper-button-prev', 'Previous slide');
    if (wantDots && !dots) dots = make('div', 'swiper-pagination', '');
    if (wantArrows && !next) next = make('button', 'swiper-button-next', 'Next slide');
    if (nav === 'fraction' && dots) dots.classList.add('is-fraction');
    bar.append(...[prev, dots, next].filter(Boolean));
    if (nav === 'none') bar.hidden = true;
    [prev, next].filter(Boolean).forEach((b, i) => { b.innerHTML = ''; b.classList.remove('btn', 'btn-icon', 'btn-primary', 'btn-ghost', 'btn-light', 'btn-sm'); if (!b.getAttribute('aria-label')) b.setAttribute('aria-label', i ? 'Next slide' : 'Previous slide'); if (b.tagName !== 'BUTTON') b.setAttribute('role', 'button'); });
    if (d.controls === 'overlay') { bar.classList.add('is-overlay'); const p = el.parentElement; if (p && getComputedStyle(p).position === 'static') p.style.position = 'relative'; }
    const auto = (d.autoplay !== undefined || (g.autoplay && g.autoplay !== false)) && !reduce;
    const sw = new Swiper(el, {
      rewind: true, speed: 600, grabCursor: true, watchOverflow: true,
      slidesPerView: per > 1 && !fade ? 1.15 : 1, spaceBetween: 16, autoHeight: per === 1 && !fade,
      breakpoints: fade ? {} : { 640: { slidesPerView: Math.min(per, 2), spaceBetween: 20 }, 1024: { slidesPerView: per, spaceBetween: 24 } },
      effect: fade ? 'fade' : 'slide', fadeEffect: { crossFade: true },
      navigation: wantArrows ? { prevEl: prev, nextEl: next } : false, pagination: wantDots ? { el: dots, clickable: true, type: nav === 'fraction' ? 'fraction' : 'bullets' } : false,
      keyboard: { enabled: true, onlyInViewport: true }, a11y: { enabled: true },
      autoplay: auto ? { delay: 5000, pauseOnMouseEnter: true, disableOnInteraction: true } : false,
      on: { lock: () => { bar.hidden = true; }, unlock: () => { bar.hidden = nav === 'none'; } },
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

/* Hero */
(() => {
  const root = document.querySelector(".s-hero");
  if (!root) return;
var f=root.querySelector('.s-hero__frame'),h=root.querySelector('.s-hero__handle'),d=false;
function set(p){p=Math.max(0,Math.min(100,p));f.style.setProperty('--pos',p+'%');h.setAttribute('aria-valuenow',Math.round(p))}
function mv(e){var r=f.getBoundingClientRect();set((e.clientX-r.left)/r.width*100)}
f.addEventListener('pointerdown',function(e){d=true;mv(e)});
window.addEventListener('pointermove',function(e){if(d)mv(e)});
window.addEventListener('pointerup',function(){d=false});
h.addEventListener('keydown',function(e){var v=+h.getAttribute('aria-valuenow');if(e.key==='ArrowLeft'){set(v-5);e.preventDefault()}if(e.key==='ArrowRight'){set(v+5);e.preventDefault()}});
})();
