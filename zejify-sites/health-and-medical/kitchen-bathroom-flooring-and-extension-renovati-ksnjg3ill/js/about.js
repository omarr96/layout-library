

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
  /* kit:highlight */
  // Highlighter: the stroke sweeps in once the heading is in view.
  kit('highlight', (el) => {
    if (!('IntersectionObserver' in window)) { el.classList.add('zj-on'); return; }
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { el.classList.add('zj-on'); io.disconnect(); } }), { threshold: 0.8 });
    io.observe(el);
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
