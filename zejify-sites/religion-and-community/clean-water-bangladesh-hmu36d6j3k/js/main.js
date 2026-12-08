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

/* Motion kit (added by code, motionPlan.ts) */
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  // Lines: each word wrapped once, revealed when the heading comes into view.
  const heads = Array.prototype.slice.call(document.querySelectorAll('[data-kit="lines"]'));
  heads.forEach((h) => {
    if (h.querySelector('.zj-kw')) return;
    let i = 0;
    const walk = (node) => {
      Array.prototype.slice.call(node.childNodes).forEach((n) => {
        if (n.nodeType === 3 && n.textContent.trim()) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((w) => {
            if (!w) return;
            if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(w)); return; }
            const s = document.createElement('span'); s.className = 'zj-kw'; s.style.setProperty('--i', String(i++)); s.textContent = w; frag.appendChild(s);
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
  /* kit:chart */
  // Charts: Chart.js (CDN) draws each figure's table in the site's colours, once it is in view.
  (() => {
    const els = Array.prototype.slice.call(document.querySelectorAll('[data-kit="chart"]'));
    if (!els.length) return;
    const css = getComputedStyle(document.documentElement);
    const tok = (n, f) => (css.getPropertyValue(n) || '').trim() || f;
    const num = (t) => { const v = parseFloat(String(t).replace(/[^0-9.\-]/g, '')); return isNaN(v) ? 0 : v; };
    const draw = (el) => {
      const t = el.querySelector('table'); if (!t) return;
      const head = Array.prototype.slice.call(t.querySelectorAll('thead th')).map((x) => x.textContent.trim());
      const rows = Array.prototype.slice.call(t.querySelectorAll('tbody tr')).map((r) => Array.prototype.slice.call(r.children).map((c) => c.textContent.trim()));
      if (!rows.length) return;
      const type = ['bar', 'line', 'pie', 'doughnut'].indexOf(el.getAttribute('data-type')) >= 0 ? el.getAttribute('data-type') : 'bar';
      const round = type === 'pie' || type === 'doughnut';
      const ink = getComputedStyle(el).color;
      const palette = [tok('--color-primary', '#333'), tok('--color-accent', '#888'), tok('--color-primary-ink', '#555'), tok('--color-accent-ink', '#999'), tok('--color-muted', '#aaa'), tok('--color-border', '#ddd'), tok('--color-text', '#111'), tok('--color-surface', '#eee')];
      const series = (round ? [1] : head.slice(1).map((_, i) => i + 1)).filter((i) => rows[0][i] !== undefined);
      const box = document.createElement('div'); box.className = 'zj-chart-box';
      const cv = document.createElement('canvas'); cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', (el.querySelector('figcaption') || t).textContent.trim().slice(0, 160));
      box.appendChild(cv); el.insertBefore(box, el.firstChild);
      const font = tok('--font-body', 'system-ui');
      window.Chart.defaults.font.family = font; window.Chart.defaults.color = ink;
      new window.Chart(cv, {
        type,
        data: { labels: rows.map((r) => r[0]), datasets: series.map((i, n) => ({ label: head[i] || '', data: rows.map((r) => num(r[i])), backgroundColor: round ? rows.map((_, k) => palette[k % palette.length]) : palette[n % palette.length], borderColor: round ? tok('--color-background', '#fff') : palette[n % palette.length], borderWidth: round ? 2 : type === 'line' ? 3 : 0, borderRadius: type === 'bar' ? 6 : 0, tension: 0.35, pointRadius: type === 'line' ? 4 : 0, fill: false })) },
        options: { responsive: true, maintainAspectRatio: false, animation: matchMedia('(prefers-reduced-motion: reduce)').matches ? false : { duration: 1100, easing: 'easeOutQuart' }, cutout: type === 'doughnut' ? '62%' : undefined,
          plugins: { legend: { display: round || series.length > 1, position: 'bottom', labels: { boxWidth: 12, boxHeight: 12, usePointStyle: true } } },
          scales: round ? {} : { x: { grid: { display: false }, border: { display: false } }, y: { beginAtZero: true, grid: { color: 'rgba(127,127,127,0.18)' }, border: { display: false } } } },
      });
    };
    const start = () => {
      els.forEach((el) => {
        el.classList.add('zj-kit-ready');
        if (!('IntersectionObserver' in window)) { draw(el); return; }
        const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { io.disconnect(); draw(el); } }), { threshold: 0.3 });
        io.observe(el);
      });
    };
    if (window.Chart) { start(); return; }
    const s = document.createElement('script');
    s.src = 'https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.min.js'; s.onload = start;
    document.head.appendChild(s);
  })();
  /* kit:table */
  // Data table: the marked column tinted, and a fade while more of the table is hidden to the side.
  kit('table', (el) => {
    const t = el.querySelector('table'); if (!t) return;
    const head = Array.prototype.slice.call(t.querySelectorAll('thead tr:first-child > *'));
    const best = head.findIndex((h) => h.hasAttribute('data-best'));
    if (best >= 0) Array.prototype.slice.call(t.rows).forEach((r) => { const c = r.children[best]; if (c) c.classList.add('zj-best'); });
    const edge = () => el.classList.toggle('zj-more', el.scrollWidth - el.clientWidth - el.scrollLeft > 4);
    el.addEventListener('scroll', edge, { passive: true }); addEventListener('resize', edge); edge();
    if (el.scrollWidth > el.clientWidth && !el.hasAttribute('tabindex')) { el.tabIndex = 0; el.setAttribute('role', 'region'); if (!el.getAttribute('aria-label')) el.setAttribute('aria-label', ((t.caption && t.caption.textContent) || 'Table').trim()); }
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

/* Our impact */
(() => {
  const root = document.querySelector(".s-impact");
  if (!root) return;
var els=root.querySelectorAll('[data-count]');
var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function run(el){
  var end=parseInt(el.textContent.replace(/\D/g,''),10),t0=null;
  function step(t){
    if(t0===null)t0=t;
    var p=Math.min((t-t0)/1500,1),e=1-Math.pow(1-p,3);
    el.textContent=Math.round(end*e);
    if(p<1)requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}
if(!reduce&&'IntersectionObserver' in window){
  var io=new IntersectionObserver(function(es){
    es.forEach(function(x){
      if(x.isIntersecting){run(x.target);io.unobserve(x.target);}
    });
  },{threshold:0.4});
  els.forEach(function(el){io.observe(el);});
}
})();
