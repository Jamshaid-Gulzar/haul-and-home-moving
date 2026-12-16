import re, sys, pathlib
from html.parser import HTMLParser
ROOT = pathlib.Path(sys.argv[1])

class P(HTMLParser):
    def __init__(s):
        super().__init__(); s.ids = set(); s.links = []
    def handle_starttag(s, tag, attrs):
        a = dict(attrs)
        if "id" in a: s.ids.add(a["id"])
        if tag == "a": s.links.append(a.get("href"))
        if tag == "button" and a.get("type") not in ("button", "submit") and "id" not in a and "data-close" not in a and "aria-label" not in a:
            pass

pages = {}
for f in ROOT.glob("*.html"):
    p = P(); p.feed(f.read_text(encoding="utf-8")); pages[f.name] = p
# ids created by JS at runtime
JS_IDS = {"index.html": {"labels"}, "about.html": {"labels"}}
bad = 0
for name, p in pages.items():
    for h in p.links:
        if h is None or h.strip() in ("", "#", "javascript:void(0)"):
            print(f"{name}: EMPTY/NULL link {h!r}"); bad += 1; continue
        if re.match(r"^(tel:|mailto:|sms:|https?://)", h): continue
        if h == "#book": continue
        path, _, frag = h.partition("#")
        path = path.split("?")[0]
        target = path or name
        if target not in pages:
            print(f"{name}: missing page {h}"); bad += 1; continue
        if frag and frag != "top" and frag not in pages[target].ids | JS_IDS.get(target, set()):
            print(f"{name}: missing anchor {h}"); bad += 1
print("pages:", len(pages), "links:", sum(len(p.links) for p in pages.values()), "problems:", bad)
