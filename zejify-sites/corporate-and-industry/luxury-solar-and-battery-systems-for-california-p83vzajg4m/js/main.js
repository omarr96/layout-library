/* Solenne Energy — interactions & motion. Vanilla JS, no dependencies. */
(() => {
  const d = document, root = d.documentElement;
  root.classList.add('js');
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, c = d) => c.querySelector(s), $$ = (s, c = d) => [...c.querySelectorAll(s)];
  const CFG = window.SOLENNE || {};

  /* ---------- header: scrolled state, hide on scroll-down ---------- */
  const hdr = $('.hdr');
  // Direction-based: hide while scrolling down, show as soon as the user scrolls up.
  // Small deltas are accumulated per direction so trackpads / smooth scrolling behave the same as wheels.
  let lastY = scrollY, acc = 0, hdrTick = false;
  const onScrollHdr = () => {
    const y = Math.max(0, scrollY), dy = y - lastY;
    if (dy !== 0) {
      acc = (Math.sign(dy) === Math.sign(acc)) ? acc + dy : dy;       // reset when direction flips
      if (hdr && !root.classList.contains('menu-open')) {
        if (y <= (hdr.offsetHeight || 84)) hdr.classList.remove('hide');          // always visible at the very top
        else if (acc > 6) {                                                      // scrolling down
          if (!hdr.classList.contains('hide')) { hdr.classList.add('hide'); $$('.dd.open').forEach(dd => dd.querySelector('button').click()); }
        } else if (acc < -6) hdr.classList.remove('hide');                       // scrolling up
      }
    }
    if (hdr) hdr.classList.toggle('scrolled', y > 40);
    const sc = $('.sticky-cta'); if (sc) sc.classList.toggle('show', y > 700 && y + innerHeight < d.body.scrollHeight - 600);
    lastY = y;
  };
  addEventListener('scroll', () => { if (hdrTick) return; hdrTick = true; requestAnimationFrame(() => { hdrTick = false; onScrollHdr(); }); }, { passive: true });
  onScrollHdr();

  /* ---------- mega menu ---------- */
  $$('.dd').forEach(dd => {
    const b = $('button', dd); let t;
    const open = v => { dd.classList.toggle('open', v); b.setAttribute('aria-expanded', v); hdr && hdr.classList.toggle('mega-open', v); };
    b.addEventListener('click', () => open(!dd.classList.contains('open')));
    dd.addEventListener('mouseenter', () => { clearTimeout(t); open(true); });
    dd.addEventListener('mouseleave', () => { t = setTimeout(() => open(false), 180); });
    d.addEventListener('keydown', e => { if (e.key === 'Escape') open(false); });
    d.addEventListener('click', e => { if (!dd.contains(e.target)) open(false); });
  });

  /* ---------- mobile menu ---------- */
  const burger = $('.burger');
  if (burger) burger.addEventListener('click', () => {
    const o = root.classList.toggle('menu-open');
    burger.setAttribute('aria-expanded', o);
    $('.mnav').setAttribute('aria-hidden', !o);
    d.body.style.overflow = o ? 'hidden' : '';
  });

  /* ---------- split headlines into masked lines (by word) ---------- */
  $$('[data-split]').forEach(el => {
    const walk = node => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = d.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(w => {
            if (!w) return;
            if (/^\s+$/.test(w)) { frag.appendChild(d.createTextNode(' ')); return; }
            const o = d.createElement('span'); o.className = 'split-line';
            const i = d.createElement('span'); i.textContent = w; o.appendChild(i); frag.appendChild(o);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && !n.classList.contains('split-line')) {
          if (n.tagName === 'BR') return;
          const o = d.createElement('span'); o.className = 'split-line';
          n.replaceWith(o); const i = d.createElement('span'); i.appendChild(n); o.appendChild(i);
        }
      });
    };
    walk(el);
    $$('.split-line>span', el).forEach((s, i) => s.style.setProperty('--d', (i * 0.06 + (parseFloat(el.dataset.delay) || 0)) + 's'));
  });

  /* ---------- scrub text (word-by-word on scroll) ---------- */
  const scrubs = $$('.scrub-text').map(el => {
    el.innerHTML = el.textContent.trim().split(/\s+/).map(w => `<span class="w">${w}</span>`).join(' ');
    return { el, words: $$('.w', el) };
  });

  /* ---------- reveal on view ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -10% 0px', threshold: .08 });
  $$('[data-reveal],[data-split],.clip,.bars,.dash,[data-count],.in-view').forEach(el => io.observe(el));
  // stagger children
  $$('[data-stagger]').forEach(p => [...p.children].forEach((c, i) => { c.setAttribute('data-reveal', c.getAttribute('data-reveal') || ''); c.style.setProperty('--d', (i * 0.09) + 's'); io.observe(c); }));

  /* ---------- counters ---------- */
  const cio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; cio.unobserve(e.target);
    const el = e.target, end = parseFloat(el.dataset.count), dec = (el.dataset.count.split('.')[1] || '').length;
    const fmt = v => v.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec });
    if (RM) { el.textContent = fmt(end); return; }
    const t0 = performance.now(), dur = 1800;
    const tick = t => { const p = Math.min(1, (t - t0) / dur), k = 1 - Math.pow(1 - p, 4); el.textContent = fmt(end * k); if (p < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }), { threshold: .4 });
  $$('[data-count]').forEach(el => cio.observe(el));

  /* ---------- scroll-linked: parallax, scrub text, process line ---------- */
  const pars = $$('[data-parallax]');
  const steps = $('.steps');
  let ticking = false;
  const onScroll = () => {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      const vh = innerHeight;
      if (!RM) pars.forEach(el => {
        const r = el.getBoundingClientRect(); if (r.bottom < -200 || r.top > vh + 200) return;
        const sp = parseFloat(el.dataset.parallax) || 0.12;
        el.style.transform = `translate3d(0,${((r.top + r.height / 2) - vh / 2) * -sp}px,0)`;
      });
      scrubs.forEach(({ el, words }) => {
        const r = el.getBoundingClientRect();
        const p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.35)));
        const n = Math.round(p * words.length);
        words.forEach((w, i) => w.classList.toggle('on', i < n));
      });
      if (steps) {
        const r = steps.getBoundingClientRect(), prog = $('.prog', steps);
        const h = Math.min(r.height - 56, Math.max(0, vh * 0.55 - r.top));
        if (prog) prog.style.transform = `scaleY(${Math.max(0, h) / Math.max(1, r.height - 56)})`;
        $$('.step', steps).forEach(s => s.classList.toggle('active', s.getBoundingClientRect().top < vh * 0.55));
      }
    });
  };
  addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll); onScroll();

  /* ---------- cursor-follow image on service rows ---------- */
  const list = $('.svc-list[data-hover-img]');
  if (list && matchMedia('(hover:hover) and (min-width:961px)').matches && !RM) {
    const box = d.createElement('div'); box.className = 'cursor-img'; box.setAttribute('aria-hidden', 'true');
    const imgs = $$('.svc-row', list).map(r => { const s = $('.svc-img', r), i = d.createElement('img'); i.src = s ? (s.currentSrc || s.src) : ''; if (s && s.srcset) { i.srcset = s.srcset; i.sizes = '300px'; } i.alt = ''; box.appendChild(i); return i; });
    d.body.appendChild(box);
    let x = 0, y = 0, cx = 0, cy = 0, raf;
    const loop = () => { cx += (x - cx) * .14; cy += (y - cy) * .14; box.style.left = cx + 'px'; box.style.top = cy + 'px'; raf = requestAnimationFrame(loop); };
    list.addEventListener('mousemove', e => { x = e.clientX; y = e.clientY; });
    list.addEventListener('mouseenter', e => { cx = x = e.clientX; cy = y = e.clientY; box.classList.add('on'); loop(); });
    list.addEventListener('mouseleave', () => { box.classList.remove('on'); cancelAnimationFrame(raf); });
    $$('.svc-row', list).forEach((r, i) => r.addEventListener('mouseenter', () => imgs.forEach((im, j) => im.classList.toggle('on', i === j))));
  }

  /* ---------- accordions: animate height; optional synced image ---------- */
  $$('.acc details').forEach(det => {
    const sum = $('summary', det), body = $('.body', det);
    sum.addEventListener('click', e => {
      e.preventDefault();
      const group = det.closest('.acc');
      if (!det.open) {
        if (group.dataset.single !== undefined) $$('details[open]', group).forEach(o => { if (o !== det) close(o); });
        det.open = true;
        const h = body.scrollHeight;
        body.animate([{ height: '0px', opacity: 0 }, { height: h + 'px', opacity: 1 }], { duration: RM ? 1 : 520, easing: 'cubic-bezier(.22,.8,.2,1)' });
        const img = det.dataset.img, tgt = group.dataset.target && $(group.dataset.target);
        if (img && tgt) { tgt.style.opacity = 0; setTimeout(() => { tgt.src = img; tgt.srcset = ''; tgt.onload = () => tgt.style.opacity = 1; }, 250); }
      } else close(det);
    });
    function close(o) {
      const b = $('.body', o), h = b.scrollHeight;
      const a = b.animate([{ height: h + 'px', opacity: 1 }, { height: '0px', opacity: 0 }], { duration: RM ? 1 : 420, easing: 'cubic-bezier(.7,0,.2,1)' });
      a.onfinish = () => o.open = false;
    }
  });

  /* ---------- carousels ---------- */
  $$('.rail-wrap').forEach(w => {
    const rail = $('.rail', w), prog = $('.rail-prog i', w);
    const step = () => (rail.firstElementChild?.getBoundingClientRect().width || 300) + 18;
    $('[data-prev]', w)?.addEventListener('click', () => rail.scrollBy({ left: -step(), behavior: 'smooth' }));
    $('[data-next]', w)?.addEventListener('click', () => rail.scrollBy({ left: step(), behavior: 'smooth' }));
    const upd = () => { if (!prog) return; const max = rail.scrollWidth - rail.clientWidth; const r = rail.clientWidth / rail.scrollWidth; prog.style.width = (r * 100) + '%'; prog.style.transform = `translateX(${max ? (rail.scrollLeft / max) * ((1 - r) / r) * 100 : 0}%)`; };
    rail.addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd();
    let down = false, sx = 0, sl = 0, moved = false;
    rail.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = true; moved = false; sx = e.clientX; sl = rail.scrollLeft; });
    addEventListener('pointermove', e => { if (!down) return; const dx = e.clientX - sx; if (Math.abs(dx) > 5) { moved = true; rail.classList.add('drag'); } rail.scrollLeft = sl - dx; });
    addEventListener('pointerup', () => { if (!down) return; down = false; setTimeout(() => rail.classList.remove('drag'), 0); });
    rail.addEventListener('click', e => { if (moved) { e.preventDefault(); moved = false; } }, true);
  });

  /* ---------- testimonials ---------- */
  $$('.quotes').forEach(q => {
    const items = $$('.quote', q), dots = $$('.q-dots button', q); let i = 0, t;
    const go = n => { i = (n + items.length) % items.length; items.forEach((it, j) => it.classList.toggle('on', j === i)); dots.forEach((b, j) => { b.classList.remove('on'); void b.offsetWidth; b.classList.toggle('on', j === i); b.setAttribute('aria-current', j === i); }); clearTimeout(t); if (!RM) t = setTimeout(() => go(i + 1), 7000); };
    dots.forEach((b, j) => b.addEventListener('click', () => go(j)));
    go(0);
  });

  /* ---------- live kWh ticker ---------- */
  $$('[data-live]').forEach(el => {
    const h = new Date().getHours() + new Date().getMinutes() / 60;
    const sunFrac = Math.max(0, Math.min(1, (h - 6) / 13));
    let v = Math.round(parseFloat(el.dataset.live) * (0.15 + sunFrac * 0.85));
    const f = () => el.textContent = v.toLocaleString('en-US');
    f(); if (!RM) setInterval(() => { v += Math.round(Math.random() * 6 + 2); f(); }, 1400);
  });

  /* ---------- project filter ---------- */
  $$('.filters').forEach(fl => {
    const grid = $(fl.dataset.target);
    $$('button', fl).forEach(b => b.addEventListener('click', () => {
      $$('button', fl).forEach(x => x.setAttribute('aria-pressed', x === b));
      const f = b.dataset.f;
      $$('.img-card', grid).forEach(c => {
        const show = f === 'all' || c.classList.contains('cat-' + f);
        c.classList.toggle('hidden', !show);
        if (show && !RM) c.animate([{ opacity: 0, transform: 'translateY(20px)' }, { opacity: 1, transform: 'none' }], { duration: 600, easing: 'cubic-bezier(.22,.8,.2,1)' });
      });
    }));
  });

  /* ---------- savings calculator ---------- */
  const calc = $('#calc');
  if (calc) {
    const P = CFG.calc || {};
    const fmt$ = v => '$' + Math.round(v).toLocaleString('en-US');
    const run = () => {
      const bill = +$('#c-bill').value, roof = +$('#c-roof').value;
      const type = $('input[name=c-type]:checked').value, batt = $('input[name=c-batt]:checked').value, util = $('input[name=c-util]:checked').value;
      $$('input[type=range]', calc).forEach(r => r.style.setProperty('--p', ((r.value - r.min) / (r.max - r.min) * 100) + '%'));
      $('#o-bill').textContent = fmt$(bill); $('#o-roof').textContent = roof.toLocaleString('en-US') + ' sq ft';
      const rate = P.rates[util], annualUse = bill * 12 / rate;           // kWh
      const yieldPerKw = P.yield[type];                                    // kWh / kW / yr
      const maxKw = roof / P.sqftPerKw;
      const kw = Math.min(maxKw, annualUse * P.offset / yieldPerKw);
      const prod = kw * yieldPerKw;
      const battKwh = { none: 0, one: 13.5, two: 27, estate: 54 }[batt];
      const cost = kw * 1000 * P.costPerW[type] + battKwh * P.battPerKwh;
      const valueFactor = batt === 'none' ? P.exportValue : P.selfUse;    // net-billing vs self-consumption
      const yr1 = Math.min(prod, annualUse) * rate * valueFactor + Math.max(0, prod - annualUse) * rate * 0.25;
      let cum = -cost, payback = null, life = 0; const bars = [];
      for (let y = 1; y <= 25; y++) {
        const s = yr1 * Math.pow(1 + P.escalator, y - 1) * Math.pow(1 - P.degradation, y - 1);
        cum += s; life += s; bars.push(cum);
        if (payback === null && cum >= 0) payback = y - 1 + (1 - cum / s);
      }
      $('#o-life').textContent = fmt$(life - cost);
      $('#o-kw').textContent = kw.toFixed(1) + ' kW';
      $('#o-prod').textContent = Math.round(prod).toLocaleString('en-US') + ' kWh';
      $('#o-pay').textContent = payback ? payback.toFixed(1) + ' yrs' : '25+ yrs';
      $('#o-co2').textContent = (prod * P.co2 / 1000).toFixed(1) + ' t';
      $('#o-cost').textContent = fmt$(cost);
      $('#o-batt').textContent = battKwh ? battKwh + ' kWh' : 'None';
      const mx = Math.max(...bars.map(Math.abs));
      $$('.calc-bars i', calc).forEach((b, i) => { const v = bars[i]; b.style.height = Math.max(4, Math.abs(v) / mx * 100) + '%'; b.classList.toggle('pos', v >= 0); });
      const q = new URLSearchParams({ bill, type, batt }); const link = $('#calc-cta'); if (link) link.href = '/contact?' + q.toString();
    };
    $$('input', calc).forEach(i => i.addEventListener('input', run)); run();
  }

  /* ---------- forms: validation + submit ---------- */
  const validate = scope => {
    let ok = true;
    $$('[required]', scope).forEach(inp => {
      const f = inp.closest('.field') || inp.closest('.check'); let bad = false;
      if (inp.type === 'checkbox') bad = !inp.checked;
      else if (inp.type === 'email') bad = !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(inp.value.trim());
      else if (inp.type === 'tel') bad = inp.value.replace(/\D/g, '').length < 7;
      else bad = !inp.value.trim();
      if (f) f.classList.toggle('invalid', bad);
      inp.setAttribute('aria-invalid', bad);
      if (bad && ok) { inp.focus(); ok = false; }
    });
    $$('[data-group-required]', scope).forEach(g => {
      const any = $$('input:checked', g).length > 0; const e = $('.err', g);
      if (e) e.style.display = any ? 'none' : 'block';
      if (!any && ok) { $('input', g)?.focus(); ok = false; }
    });
    return ok;
  };
  // Forms post natively to the host (Zejify /_forms/<name>). On a local preview server there is no
  // form endpoint, so we simulate success and go to the thank-you page.
  const LOCAL = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  const submit = (form) => {
    const btn = $('button[type=submit]', form);
    btn.disabled = true; btn.innerHTML = '<span class="spinner"></span> Sending';
    const fn = $('[name=first_name]', form); try { sessionStorage.setItem('solenne-name', fn ? fn.value : ''); } catch (e) { }
    if (!LOCAL) { HTMLFormElement.prototype.submit.call(form); return; }
    setTimeout(() => {
      const done = form.dataset.done && $(form.dataset.done); if (done) { form.hidden = true; done.hidden = false; return; }
      location.href = '/thank-you';
    }, 600);
  };
  $$('form[data-form]').forEach(form => {
    $$('input,select,textarea', form).forEach(i => i.addEventListener('input', () => { const f = i.closest('.field'); if (f) f.classList.remove('invalid'); }));
    form.addEventListener('submit', e => { e.preventDefault(); if (form.classList.contains('wizard-form')) return; if (validate(form)) submit(form); });
  });

  /* wizard */
  $$('.wizard-form').forEach(form => {
    const st = $$('.wiz-step', form), bar = $$('.wiz-bar i', form), cnt = $('.wiz-count', form);
    const back = $('[data-back]', form), next = $('[data-next-step]', form), send = $('button[type=submit]', form);
    let i = 0;
    const show = n => {
      i = n; st.forEach((s, j) => s.classList.toggle('on', j === i)); bar.forEach((b, j) => b.classList.toggle('done', j <= i));
      back.hidden = !i; next.hidden = i === st.length - 1; send.hidden = i !== st.length - 1;
      if (cnt) cnt.textContent = `Step ${i + 1} of ${st.length}`;
    };
    next.addEventListener('click', () => { if (validate(st[i])) { show(i + 1); form.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' }); } });
    back.addEventListener('click', () => show(i - 1));
    form.addEventListener('submit', e => { e.preventDefault(); if (i !== st.length - 1) { next.click(); return; } if (validate(st[i])) submit(form); });
    // prefill from calculator
    const q = new URLSearchParams(location.search);
    if (q.get('bill')) { const b = $('[name=monthly_bill]', form); if (b) b.value = q.get('bill'); }
    if (q.get('type')) { const r = $(`[name=property_type][value="${q.get('type')}"]`, form); if (r) r.checked = true; }
    if (q.get('batt') && q.get('batt') !== 'none') { const c = $('[name=interest_battery]', form); if (c) c.checked = true; }
    if (q.get('service')) { const c = $(`[name=interest_${q.get('service')}]`, form); if (c) c.checked = true; }
    show(0);
  });
  const ty = $('[data-thanks-name]'); if (ty) { const n = sessionStorage.getItem('solenne-name'); if (n) ty.textContent = ', ' + n; }

  /* ---------- cookie notice ---------- */
  const ck = $('.cookie');
  if (ck) {
    let seen = null; try { seen = localStorage.getItem('solenne-consent'); } catch (e) { }
    if (!seen) setTimeout(() => ck.classList.add('show'), 1800);
    $$('[data-consent]', ck).forEach(b => b.addEventListener('click', () => { try { localStorage.setItem('solenne-consent', b.dataset.consent); } catch (e) { } ck.classList.remove('show'); }));
  }

  /* ---------- page transition (internal links) ---------- */
  if (!RM) d.addEventListener('click', e => {
    const a = e.target.closest('a'); if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank') return;
    const u = new URL(a.href, location.href);
    if (u.origin !== location.origin || u.hash && u.pathname === location.pathname || a.hasAttribute('download') || /\.(pdf|xml|txt)$/.test(u.pathname)) return;
    e.preventDefault(); root.classList.add('leaving'); setTimeout(() => location.href = a.href, 380);
  });
  addEventListener('pageshow', e => { if (e.persisted) root.classList.remove('leaving'); });

  /* year */
  $$('[data-year]').forEach(y => y.textContent = new Date().getFullYear());
})();
