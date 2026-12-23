#!/usr/bin/env node
// Builds the feature docs pages from the Markdown files in the source folder.
// Usage: node build.js [sourceDir]
// Default source: ~/Desktop/zejify/AI-Builder-SAAS-references-generic/docs/features
// README.md -> index.html, every other <name>.md -> <name>.html
const fs = require('fs');
const path = require('path');
const os = require('os');

const SRC = process.argv[2] || path.join(os.homedir(), 'Desktop/zejify/AI-Builder-SAAS-references-generic/docs/features');
const OUT = __dirname;
// Docs kept out of the hosted site for now (still in the source folder).
const SKIP = ['analytics.md'];

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const slugify = s => s.toLowerCase().replace(/<[^>]+>/g, '').replace(/&[a-z]+;/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function inline(src) {
  const codes = [];
  let s = src.replace(/`([^`]+)`/g, (_, c) => { codes.push(c); return '\u0000' + (codes.length - 1) + '\u0000'; });
  s = esc(s).replace(/\\\|/g, '|');
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, h) => {
    if (SKIP.includes(h.split('#')[0])) return t;
    if (/^[\w-]+\.md(#.*)?$/.test(h)) h = h.replace(/^README\.md/, 'index.html').replace(/\.md/, '.html');
    const ext = /^https?:/.test(h) ? ' target="_blank" rel="noopener"' : '';
    return `<a href="${h}"${ext}>${t}</a>`;
  });
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/(^|[^*\w])\*([^*\s][^*]*?)\*(?!\w)/g, '$1<em>$2</em>');
  s = s.replace(/→/g, '<span class="arr">→</span>');
  return s.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${esc(codes[i])}</code>`);
}

function splitRow(line) {
  const cells = [];
  let cur = '', inCode = false;
  const t = line.trim().replace(/^\|/, '').replace(/\|$/, '');
  for (let i = 0; i < t.length; i++) {
    const ch = t[i];
    if (ch === '`') inCode = !inCode;
    if (ch === '\\' && t[i + 1] === '|') { cur += '\\|'; i++; continue; }
    if (ch === '|' && !inCode) { cells.push(cur.trim()); cur = ''; continue; }
    cur += ch;
  }
  cells.push(cur.trim());
  return cells;
}

function md(text) {
  const lines = text.replace(/\r/g, '').split('\n');
  const out = [], toc = [];
  let title = '', meta = '', i = 0, para = [];
  const flush = () => { if (para.length) { out.push(`<p>${inline(para.join(' '))}</p>`); para = []; } };

  while (i < lines.length) {
    const line = lines[i];
    let m;
    if (!line.trim()) { flush(); i++; continue; }
    if ((m = line.match(/^(#{1,4})\s+(.*)$/))) {
      flush();
      const lvl = m[1].length, html = inline(m[2]);
      if (lvl === 1) { title = m[2]; i++; continue; }
      const id = slugify(m[2]);
      if (lvl <= 3) toc.push({ lvl, id, html });
      out.push(`<h${lvl} id="${id}"><a class="anchor" href="#${id}" aria-label="Link to this section">#</a>${html}</h${lvl}>`);
      i++; continue;
    }
    if (/^\s*>/.test(line)) {
      flush();
      const q = [];
      while (i < lines.length && /^\s*>/.test(lines[i])) q.push(lines[i++].replace(/^\s*>\s?/, ''));
      const inner = md(q.join('\n'));
      const warn = /pending|warning|not ready|todo/i.test(q[0]) ? ' warn' : '';
      out.push(`<div class="callout${warn}">${inner.html}</div>`);
      continue;
    }
    if (/^---+$/.test(line.trim())) { flush(); out.push('<hr>'); i++; continue; }
    if (line.trim().startsWith('|') && lines[i + 1] && /^\s*\|?\s*:?-{2,}/.test(lines[i + 1])) {
      flush();
      const head = splitRow(line); i += 2;
      const rows = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) rows.push(splitRow(lines[i++]));
      const cls = head[0] === '#' ? ' class="num"' : '';
      out.push(`<div class="tbl"><table${cls}><thead><tr>${head.map(h => `<th>${inline(h)}</th>`).join('')}</tr></thead><tbody>` +
        rows.map((r, _, all) => {
          const hl = /^\*\*/.test(r[0]) && !all.every(x => /^\*\*/.test(x[0])) ? ' class="hl"' : '';
          return `<tr${hl}>${r.map(c => `<td>${inline(c)}</td>`).join('')}</tr>`;
        }).join('') + '</tbody></table></div>');
      continue;
    }
    if (/^\s*(-|\*|\d+\.)\s+/.test(line)) {
      flush();
      // nested list by indentation
      const items = [];
      while (i < lines.length && (/^\s*(-|\*|\d+\.)\s+/.test(lines[i]) || (/^\s{2,}\S/.test(lines[i]) && items.length))) {
        const l = lines[i];
        const lm = l.match(/^(\s*)(-|\*|\d+\.)\s+(.*)$/);
        if (lm) items.push({ ind: lm[1].length, ord: /\d/.test(lm[2]), text: lm[3] });
        else items[items.length - 1].text += ' ' + l.trim();
        i++;
      }
      out.push(renderList(items, 0, items.length));
      continue;
    }
    if (/^\*[^*].*\*$/.test(line.trim()) && !out.length && !meta) { meta = inline(line.trim()); i++; continue; }
    para.push(line.trim()); i++;
  }
  flush();
  return { title, meta, html: out.join('\n'), toc };
}

function renderList(items, a, b) {
  const base = items[a].ind;
  const tag = items[a].ord ? 'ol' : 'ul';
  let html = `<${tag}>`;
  let k = a;
  while (k < b) {
    const it = items[k];
    let e = k + 1;
    while (e < b && items[e].ind > base) e++;
    html += `<li>${inline(it.text)}${e > k + 1 ? renderList(items, k + 1, e) : ''}</li>`;
    k = e;
  }
  return html + `</${tag}>`;
}

const files = fs.readdirSync(SRC).filter(f => f.endsWith('.md') && !SKIP.includes(f)).sort((x, y) => (x === 'README.md' ? -1 : y === 'README.md' ? 1 : x.localeCompare(y)));
const docs = files.map(f => {
  const parsed = md(fs.readFileSync(path.join(SRC, f), 'utf8'));
  const stat = fs.statSync(path.join(SRC, f));
  return { file: f, out: f === 'README.md' ? 'index.html' : f.replace(/\.md$/, '.html'), mtime: stat.mtime, ...parsed };
});

const CSS = fs.readFileSync(path.join(__dirname, 'docs.css'), 'utf8');
const JS = fs.readFileSync(path.join(__dirname, 'docs.js'), 'utf8');

for (const d of docs) {
  const nav = docs.map(o => {
    const cur = o === d;
    const sub = cur && o.toc.length ? `<ul class="sub">${o.toc.filter(t => t.lvl === 2).map(t => `<li><a href="#${t.id}">${t.html}</a></li>`).join('')}</ul>` : '';
    return `<li${cur ? ' class="cur"' : ''}><a href="${o.out}"${cur ? ' aria-current="page"' : ''}>${o.file === 'README.md' ? 'Overview' : esc(o.title)}</a>${sub}</li>`;
  }).join('');
  const toc = d.toc.length > 2 ? `<aside class="toc" aria-label="On this page"><p class="toc-h">On this page</p><ul>${d.toc.map(t => `<li class="l${t.lvl}"><a href="#${t.id}">${t.html}</a></li>`).join('')}</ul></aside>` : '';
  const updated = d.mtime.toISOString().slice(0, 10);
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(d.title)} · Feature docs</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%234f46e5'/%3E%3Cpath d='M10 9h9l4 4v10H10z' fill='none' stroke='white' stroke-width='2'/%3E%3C/svg%3E">
<style>${CSS}</style>
</head>
<body>
<header class="top">
  <button class="menu" id="menu" aria-label="Open menu" aria-expanded="false" aria-controls="side"><span></span></button>
  <a class="brand" href="index.html"><span class="mark" aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16"><path d="M6 3h8l4 4v14H6z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M9 12h6M9 16h6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></span>Feature docs</a>
  <span class="crumb">${d.file === 'README.md' ? '' : '/ ' + esc(d.title)}</span>
  <label class="search"><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2"/><path d="m20 20-4-4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><input id="q" type="search" placeholder="Search this page" aria-label="Search this page"><kbd>/</kbd></label>
</header>
<div class="wrap">
  <nav class="side" id="side" aria-label="Docs"><p class="side-h">Features</p><ul>${nav}</ul><p class="side-foot">Built from <code>docs/features</code><br>Source updated ${updated}</p></nav>
  <main class="doc" id="doc">
    <h1>${inline(d.title)}</h1>
    ${d.meta ? `<p class="meta">${d.meta}</p>` : ''}
    ${d.html}
    ${d.file === 'README.md' ? `<div class="cards">${docs.filter(o => o !== d).map(o => {
      const first = (o.html.match(/<p>([\s\S]*?)<\/p>/) || [, ''])[1].replace(/<[^>]+>/g, '');
      const short = first.length > 190 ? first.slice(0, 186).replace(/\s+\S*$/, '') + '…' : first;
      return `<a class="card" href="${o.out}"><b>${esc(o.title)}</b><span>${short}</span><i>${o.toc.filter(t => t.lvl === 2).length} sections →</i></a>`;
    }).join('')}</div>` : ''}
    <p class="nohit" id="nohit" hidden>Nothing on this page matches your search.</p>
  </main>
  ${toc}
</div>
<script>${JS}</script>
</body>
</html>
`;
  fs.writeFileSync(path.join(OUT, d.out), html);
  console.log('wrote', d.out, `(${d.toc.length} headings)`);
}
