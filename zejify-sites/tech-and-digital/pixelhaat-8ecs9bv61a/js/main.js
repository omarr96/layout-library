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
  /* kit:stack */
  // Stacking cards: each card sits a little lower than the one before, below the site's header, and shrinks as the next covers it.
  kit('stack', (el) => {
    const cards = Array.prototype.slice.call(el.querySelectorAll(':scope > [data-card]'));
    cards.forEach((c, i) => c.style.setProperty('--i', String(i)));
    const head = document.querySelector('header, [data-zj-header]');
    const fixed = head && /fixed|sticky/.test(getComputedStyle(head).position);
    if (fixed) el.style.setProperty('--kit-stack-top', Math.round(head.getBoundingClientRect().height + 24) + 'px');
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let ticking = false;
    const run = () => {
      ticking = false;
      cards.forEach((c, i) => {
        const next = cards[i + 1];
        if (!next) return;
        const a = c.getBoundingClientRect(); const b = next.getBoundingClientRect();
        c.style.setProperty('--shrink', Math.min(1, Math.max(0, 1 - (b.top - a.top) / Math.max(1, a.height))).toFixed(3));
      });
    };
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(run); } }, { passive: true });
    run();
  });
  /* kit:tilt */
  // Tilt: Vanilla-Tilt (CDN), on screens with a pointer only; phones keep the card still.
  (() => {
    const els = Array.prototype.slice.call(document.querySelectorAll('[data-kit="tilt"]'));
    if (!els.length) return;
    els.forEach((el) => el.classList.add('zj-kit-ready'));
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const go = () => window.VanillaTilt && window.VanillaTilt.init(els, { max: 7, speed: 600, scale: 1.02, perspective: 1100, glare: true, 'max-glare': 0.12, gyroscope: false });
    if (window.VanillaTilt) { go(); return; }
    const s = document.createElement('script');
    s.src = 'https://cdnjs.cloudflare.com/ajax/libs/vanilla-tilt/1.8.1/vanilla-tilt.min.js'; s.defer = true; s.onload = go;
    document.head.appendChild(s);
  })();
  /* kit:masonry */
  // Masonry: each photo rises in as it comes into view.
  kit('masonry', (el) => {
    const items = Array.prototype.slice.call(el.children);
    if (!('IntersectionObserver' in window)) { items.forEach((x) => x.classList.add('zj-on')); return; }
    items.forEach((x, i) => x.style.setProperty('--i', String(i % 4)));
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('zj-on'); io.unobserve(e.target); } }), { threshold: 0.12 });
    items.forEach((x) => io.observe(x));
  });
  /* kit:draw */
  // Line drawing: each stroke draws itself once the drawing is in view.
  kit('draw', (el) => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const shapes = Array.prototype.slice.call(el.querySelectorAll('path, line, polyline, polygon, circle, ellipse, rect')).filter((s) => typeof s.getTotalLength === 'function');
    shapes.forEach((s) => { let L = 0; try { L = s.getTotalLength(); } catch (e) { L = 0; } if (!L) return; s.style.strokeDasharray = String(L); s.style.strokeDashoffset = String(L); s.style.transition = 'stroke-dashoffset 1100ms cubic-bezier(0.2,0.7,0.2,1)'; });
    const go = () => shapes.forEach((s, i) => { s.style.transitionDelay = (i * 120) + 'ms'; s.style.strokeDashoffset = '0'; });
    if (!('IntersectionObserver' in window)) { go(); return; }
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { go(); io.disconnect(); } }), { threshold: 0.4 });
    io.observe(el);
  });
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
