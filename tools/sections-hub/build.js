// Rebuilds sections/index.html (sections sorted by type) from designs.js. Run from the design-library folder: node tools/sections-hub/build.js
// Every section-layouts item needs "group" (an id from DESIGNS.groups["section-layouts"]) and "kind" ("set" for studios/overviews, "single" otherwise).
const fs=require("fs");global.window={};eval(fs.readFileSync("designs.js","utf8"));const D=window.DESIGNS;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]);
const G=D.groups["section-layouts"].filter(g=>g.id!="index");
const items=D.items.filter(i=>i.cat=="section-layouts"&&i.group!="index");
const rel=h=>h.replace(/^sections\//,"");
const card=i=>{const h=rel(i.pages[0].href);return `<a class="card" href="${h}" target="_blank" rel="noopener" data-q="${esc((i.title+" "+i.desc+" "+i.tags.join(" ")).toLowerCase())}"><div class="shot"><iframe data-src="${h}" title="" tabindex="-1" aria-hidden="true" loading="lazy"></iframe></div><div class="b"><h3>${esc(i.title)}</h3><p>${esc(i.desc)}</p><div class="tg">${i.tags.filter(t=>t!="Gallery").map(t=>`<span>${esc(t)}</span>`).join("")}</div></div></a>`;};
let body="";const chips=[];
for(const g of G){const l=items.filter(i=>i.group==g.id);if(!l.length)continue;chips.push(`<a href="#${g.id}">${esc(g.name)}<span>${l.length}</span></a>`);
const sets=l.filter(i=>i.kind=="set"),one=l.filter(i=>i.kind!="set");
body+=`<section class="grp" id="${g.id}"><h2>${esc(g.name)}<small>${l.length}</small></h2>`+(sets.length?`<div class="kind">Studios &amp; overviews · many sections on one page</div><div class="grid">${sets.map(card).join("")}</div>`:"")+(one.length?`<div class="kind">Single sections</div><div class="grid">${one.map(card).join("")}</div>`:"")+`</section>`;}
const html=`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Sections by Type</title>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>
:root{--ink:#111113;--tx:#52525b;--mut:#8a8a93;--line:#e7e7ea;--soft:#f7f7f8}
*{box-sizing:border-box}body{margin:0;font:15px/1.6 Inter,system-ui,sans-serif;color:var(--tx);background:#fff}
a{color:inherit;text-decoration:none}.wrap{max-width:1240px;margin:0 auto;padding:56px 28px 80px}
.back{font-size:14px;color:var(--mut)}.back:hover{color:var(--ink)}
h1{margin:10px 0 0;font-size:34px;color:var(--ink);letter-spacing:-.025em}.sub{margin:8px 0 0;max-width:720px}
.bar{position:sticky;top:0;z-index:5;background:#fff;padding:14px 0;margin-top:18px;border-bottom:1px solid var(--line)}
.find{display:flex;align-items:center;gap:8px;border:1px solid var(--line);border-radius:10px;padding:0 12px;max-width:420px;background:var(--soft)}
.find input{border:0;background:none;font:inherit;font-size:15px;padding:10px 0;width:100%;outline:none;color:var(--ink)}
.find:focus-within{border-color:var(--ink)}
.jump{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}.jump a{font-size:13px;padding:5px 12px;border-radius:99px;background:var(--soft);border:1px solid var(--line);color:var(--ink);font-weight:500;white-space:nowrap}
.jump a span{color:var(--mut);margin-left:5px}.jump a:hover{border-color:var(--ink)}
.grp{scroll-margin-top:150px}
h2{margin:52px 0 4px;font-size:22px;color:var(--ink)}h2 small{font-size:13px;color:var(--mut);font-weight:500;margin-left:8px}
.kind{margin:16px 0 0;font-size:12px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--mut)}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:22px;margin-top:12px}
.card{border:1px solid var(--line);border-radius:16px;overflow:hidden;display:flex;flex-direction:column;transition:box-shadow .25s,transform .25s}
.card:hover{box-shadow:0 20px 40px -24px rgba(0,0,0,.35);transform:translateY(-3px)}
.shot{position:relative;aspect-ratio:16/10;overflow:hidden;background:var(--soft);border-bottom:1px solid var(--line)}
.shot iframe{position:absolute;top:0;left:0;width:1440px;height:900px;border:0;transform-origin:0 0;pointer-events:none;background:#fff}
.b{padding:14px 16px 16px}.b h3{margin:0;font-size:15px;color:var(--ink)}.b p{margin:3px 0 8px;font-size:14px}
.tg{display:flex;gap:6px;flex-wrap:wrap}.tg span{font-size:12px;padding:1px 8px;border-radius:6px;background:var(--soft);border:1px solid var(--line);color:var(--tx)}
.none{display:none;padding:40px 0;color:var(--mut)}
@media(max-width:600px){.wrap{padding:36px 16px 60px}.grid{grid-template-columns:minmax(0,1fr)}h1{font-size:26px}.jump{flex-wrap:nowrap;overflow-x:auto;margin:12px -16px 0;padding:0 16px}.jump a,.kind,.tg span,h2 small,.back{font-size:14px}}
</style></head><body><div class="wrap">
<a class="back" href="../index.html#section-layouts">← Design library</a>
<h1>Sections, sorted by type</h1>
<p class="sub">Every section layout in the library in one place. Pick a type, then choose a studio (many sections on one page) or a single section. ${items.length} designs in ${chips.length} types.</p>
<div class="bar"><label class="find"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input id="q" placeholder="Find a section, e.g. pricing toggle, dark footer" aria-label="Find a section"></label>
<nav class="jump" aria-label="Section types">${chips.join("")}</nav></div>
${body}
<p class="none" id="none">No sections match that search.</p>
</div>
<script>
const ro=new ResizeObserver(es=>es.forEach(e=>{const f=e.target.querySelector('iframe');f.style.transform='scale('+e.contentRect.width/1440+')';}));
const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;const f=e.target.querySelector('iframe');io.unobserve(e.target);f.src=f.dataset.src;}),{rootMargin:'300px'});
document.querySelectorAll('.shot').forEach(s=>{ro.observe(s);io.observe(s);});
const q=document.getElementById('q');
q.addEventListener('input',()=>{const v=q.value.trim().toLowerCase();let any=0;
document.querySelectorAll('.grp').forEach(g=>{let n=0;g.querySelectorAll('.card').forEach(c=>{const ok=!v||c.dataset.q.includes(v)||g.querySelector('h2').textContent.toLowerCase().includes(v);c.hidden=!ok;n+=ok;});
g.querySelectorAll('.kind').forEach(k=>{k.hidden=!k.nextElementSibling.querySelector('.card:not([hidden])');});g.hidden=!n;any+=n;});
document.getElementById('none').style.display=any?'none':'block';});
</script></body></html>`;
fs.writeFileSync("sections/index.html",html);console.log(items.length,chips.length,html.length);
