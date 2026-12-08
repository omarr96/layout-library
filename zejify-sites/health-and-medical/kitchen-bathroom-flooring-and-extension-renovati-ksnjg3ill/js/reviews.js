/* Customer reviews */
(() => {
  const root = document.querySelector(".s-reviews-reviews");
  if (!root) return;
const btns=root.querySelectorAll('[data-filter]');
const items=root.querySelectorAll('.s-reviews-reviews__item');
btns.forEach(b=>b.addEventListener('click',()=>{
const f=b.dataset.filter;
btns.forEach(x=>{const on=x===b;x.setAttribute('aria-pressed',on);x.classList.toggle('btn-primary',on);x.classList.toggle('btn-ghost',!on)});
items.forEach(i=>{i.hidden=!(f==='all'||i.dataset.category===f)});
}));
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
  /* kit:highlight */
  // Highlighter: the stroke sweeps in once the heading is in view.
  kit('highlight', (el) => {
    if (!('IntersectionObserver' in window)) { el.classList.add('zj-on'); return; }
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { el.classList.add('zj-on'); io.disconnect(); } }), { threshold: 0.8 });
    io.observe(el);
  });
})();
