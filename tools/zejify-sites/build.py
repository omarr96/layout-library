#!/usr/bin/env python3
"""Copy the Zejify sites folder into zejify-sites/, write its category index,
and register every site in designs.js under the "Zejify sites" menu.

Usage: python3 tools/zejify-sites/build.py "/path/to/Zejify sites"
Re-running replaces zejify-sites/ and the zejify-sites entries in designs.js.
"""
import html, json, os, re, shutil, subprocess, sys, datetime

SRC = sys.argv[1] if len(sys.argv) > 1 else os.path.expanduser("~/Desktop/Zejify sites")
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, "zejify-sites")
TODAY = datetime.date.today().isoformat()
SKIP_FILES = {".DS_Store", "DESIGN.md"}
SKIP_PAGES = {"404.html", "maintenance.html"}


def slug(s):
    s = s.replace("&", " and ").lower()
    s = re.sub(r"[^a-z0-9]+", "-", s).strip("-")
    return s


def meta(path):
    s = open(path, encoding="utf-8", errors="ignore").read()
    d = re.search(r'<meta\s+name="description"\s+content="([^"]*)"', s, re.I)
    t = re.search(r"<title>(.*?)</title>", s, re.I | re.S)
    return (html.unescape(d.group(1)).strip() if d else "",
            html.unescape(t.group(1)).strip() if t else "")


def page_label(f):
    return f[:-5].replace("-", " ").capitalize()


if os.path.isdir(OUT):
    shutil.rmtree(OUT)
cats, sites = [], []
for cname in sorted(os.listdir(SRC)):
    cdir = os.path.join(SRC, cname)
    if not os.path.isdir(cdir):
        continue
    cid = slug(cname)
    names = {}
    entries = []
    for sname in sorted(os.listdir(cdir)):
        sdir = os.path.join(cdir, sname)
        if not os.path.isfile(os.path.join(sdir, "index.html")):
            continue
        m = re.match(r"^(.*?)\s*\(([a-z0-9]+)\)$", sname)
        name, sid = (m.group(1), m.group(2)) if m else (sname, "")
        entries.append((name, sid, sdir))
        names[name.lower()] = names.get(name.lower(), 0) + 1
    seen = {}
    for name, sid, sdir in entries:
        k = name.lower()
        seen[k] = seen.get(k, 0) + 1
        title = name if names[k] == 1 else f"{name} · v{seen[k]}"
        s = (slug(name)[:48].strip("-") + "-" + sid).strip("-")
        dest = os.path.join(OUT, cid, s)
        shutil.copytree(sdir, dest, ignore=lambda d, fs: [f for f in fs if f in SKIP_FILES])
        desc, ptitle = meta(os.path.join(dest, "index.html"))
        pages = sorted(f for f in os.listdir(dest) if f.endswith(".html") and f not in SKIP_PAGES and f != "index.html")
        n_files = sum(len(fs) for _, _, fs in os.walk(dest))
        sites.append({
            "cat": cid, "catName": cname, "title": title, "slug": s,
            "desc": desc or ptitle or f"{name} website built with Zejify.",
            "href": f"zejify-sites/{cid}/{s}/index.html",
            "pages": [{"label": page_label(p), "href": f"zejify-sites/{cid}/{s}/{p}"} for p in pages],
            "files": n_files,
        })
    cats.append({"id": cid, "name": cname, "count": sum(1 for x in sites if x["cat"] == cid)})

# ---------- standalone category index ----------
os.makedirs(OUT, exist_ok=True)
data = [{"cat": x["cat"], "t": x["title"], "d": x["desc"], "h": x["href"][len("zejify-sites/"):],
         "p": len(x["pages"]) + 1} for x in sites]
tpl = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "index.template.html"), encoding="utf-8").read()
page = (tpl.replace("/*CATS*/[]", json.dumps(cats, ensure_ascii=False))
           .replace("/*SITES*/[]", json.dumps(data, ensure_ascii=False))
           .replace("{{TOTAL}}", str(len(sites))).replace("{{NCATS}}", str(len(cats))))
open(os.path.join(OUT, "index.html"), "w", encoding="utf-8").write(page)

# ---------- designs.js ----------
dj = os.path.join(ROOT, "designs.js")
D = json.loads(subprocess.check_output(["node", "-e",
    "global.window={};require(process.argv[1]);process.stdout.write(JSON.stringify(window.DESIGNS))", dj]))
head = open(dj, encoding="utf-8").read().split("window.DESIGNS")[0]
D["cats"] = [c for c in D["cats"] if c["id"] != "zejify-sites"]
D["cats"].insert(0, {"id": "zejify-sites", "name": "Zejify sites",
                     "desc": f"{len(sites)} full websites built with Zejify, grouped by business type"})
D["items"] = [i for i in D["items"] if i["cat"] != "zejify-sites"]
D.setdefault("groups", {})["zejify-sites"] = [{"id": "index", "name": "Overview"}] + [{"id": c["id"], "name": c["name"]} for c in cats]
items = [{"cat": "zejify-sites", "group": "index", "slug": "zejify-sites-index", "title": "All Zejify sites by category",
          "desc": f"One page listing all {len(sites)} sites in {len(cats)} categories, with search and live previews.",
          "tags": ["index", "zejify"], "date": TODAY,
          "pages": [{"label": "Index", "href": "zejify-sites/index.html"}]}]
for x in sites:
    items.append({"cat": "zejify-sites", "group": x["cat"], "slug": "zejify-" + x["slug"], "title": x["title"],
                  "desc": x["desc"], "tags": ["zejify", x["catName"].split(" & ")[0].lower()], "date": TODAY,
                  "pages": [{"label": "Home", "href": x["href"]}] + x["pages"]})
D["items"] = items + D["items"]
open(dj, "w", encoding="utf-8").write(head + "window.DESIGNS = " + json.dumps(D, indent=2, ensure_ascii=False) + ";\n")
print(f"{len(sites)} sites in {len(cats)} categories")
