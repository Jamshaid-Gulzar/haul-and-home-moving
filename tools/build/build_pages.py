import re, sys, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from services_data import SERVICES, ICON
ROOT = pathlib.Path(sys.argv[1]); SP = pathlib.Path(sys.argv[2])
CSSV, JSV, PJV, PCV = sys.argv[3], sys.argv[4], sys.argv[5], sys.argv[6]
idx = (ROOT / "index.html").read_text(encoding="utf-8")

PHONE_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 10.8a15.1 15.1 0 006.6 6.6l2.2-2.2a1 1 0 011-.25 11.4 11.4 0 003.6.57 1 1 0 011 1V20a1 1 0 01-1 1A17 17 0 013 4a1 1 0 011-1h3.5a1 1 0 011 1c0 1.25.2 2.45.57 3.57a1 1 0 01-.25 1z"/></svg>'
LOGO_SVG = '<svg viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="11" fill="#FFC21A"/><path d="M9 20.5L20 11l11 9.5V31H9z" fill="#12161B"/><rect x="17" y="23" width="6" height="8" rx="1" fill="#FFC21A"/></svg>'

def H(page, sec):
    """link to a home-page section from `page`"""
    return f'#{sec}" data-go="' if page == "home" else f'index.html#{sec}'

def ico(slug):
    return f'<svg viewBox="0 0 24 24" aria-hidden="true">{ICON[slug]}</svg>'

def nav_items(page, mobile=False):
    on = lambda key: ' class="on" aria-current="page"' if key == page else ""
    svc_on = page.startswith("svc-")
    if mobile:
        CHEV = '<svg class="mnav-chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>'
        subs = "".join(f'<a class="mnav-si" href="{v["file"]}"{on("svc-" + v["slug"])}><span class="mnav-ic">{ico(v["slug"])}</span><span class="mnav-sn">{v["name"]}</span><em>{v["menu"]}</em></a>' for v in SERVICES)
        svc = (f'<button type="button" class="mnav-row mnav-acc{" on" if svc_on else ""}" aria-expanded="false" aria-controls="mnavSub">Services'
               f'<svg class="mnav-plus" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button>'
               f'<div class="mnav-sub" id="mnavSub" hidden>{subs}</div>')
        home = f'<a class="mnav-row" href="#top" data-go=""{on("home")}>Home{CHEV}</a>' if page == "home" else f'<a class="mnav-row" href="index.html">Home{CHEV}</a>'
        return [home, f'<a class="mnav-row" href="about.html"{on("about")}>About{CHEV}</a>', svc,
                f'<a class="mnav-row" href="contact.html"{on("contact")}>Contact{CHEV}</a>']
    else:
        items = "".join(f'''<a class="mega-i" href="{v["file"]}"{on("svc-" + v["slug"])}><span class="mega-ic">{ico(v["slug"])}</span><span><b>{v["name"]}</b><small>{v["short"]}</small></span><em>{v["menu"]}</em></a>''' for v in SERVICES)
        svc = f'''<div class="nav-dd">
        <a href="{H(page, "services")}" class="nav-dd-t{" on" if svc_on else ""}" aria-haspopup="true">Services<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></a>
        <div class="mega" role="menu">
          <div class="mega-grid">{items}</div>
          <div class="mega-foot"><span><b>Not sure which one?</b> Tell us what you're moving and we'll suggest the right mix.</span><a href="tel:+17205550186">(720) 555-0186 →</a></div>
        </div>
      </div>'''
    home = f'<a href="#top" data-go=""{on("home")}>Home</a>' if page == "home" else '<a href="index.html">Home</a>'
    return [home, f'<a href="about.html"{on("about")}>About</a>', svc,
            f'<a href="contact.html"{on("contact")}>Contact</a>']

def header(page):
    logo_href = '#top" data-go="' if page == "home" else 'index.html'
    nav = "\n      ".join(nav_items(page))
    mnav = "\n  ".join(nav_items(page, True))
    return f'''<!-- ============ HEADER ============ -->
<header class="hd" id="hd">
  <div class="tb">
    <div class="tb-l">
      <span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l8 3v6c0 5-3.4 9.4-8 11-4.6-1.6-8-6-8-11V5zm-1.2 13.6l6-6-1.4-1.4-4.6 4.6-2.2-2.2L7.2 12z"/></svg>Licensed &amp; insured · USDOT 3984125</span>
      <span class="tb-h">Mon–Sat 7am–8pm · Sunday by appointment</span>
    </div>
    <div class="tb-r">
      <a href="{H(page, "reviews")}"><b>★ 4.9</b> from 1,240 Google reviews</a>
      <a href="mailto:hello@haulandhome.com">hello@haulandhome.com</a>
    </div>
  </div>
  <div class="hd-bar">
    <a href="{logo_href}" class="logo" aria-label="Haul &amp; Home home">
      {LOGO_SVG}
      <span><b>Haul &amp; Home</b><i>Moving Co. · Denver</i></span>
    </a>
    <nav class="nav" id="nav" aria-label="Main">
      {nav}
    </nav>
    <div class="hd-r">
      <a class="hd-tel" href="tel:+17205550186">{PHONE_SVG}<span><small>Call 7am–8pm</small>(720) 555-0186</span></a>
      <a class="btn btn-o" href="#book" data-go>Free Quote</a>
      <button class="burger" id="burger" aria-label="Open menu" aria-expanded="false"><span></span><span></span></button>
    </div>
  </div>
</header>

<div class="mnav" id="mnav" aria-hidden="true">
  <nav class="mnav-list" aria-label="Mobile">
  {mnav}
  </nav>
  <div class="mnav-foot">
    <div class="mnav-btns"><a href="#book" data-go class="btn btn-o">Free Quote</a><a href="tel:+17205550186" class="btn btn-line">Call Us</a></div>
    <p class="mnav-info"><i></i>Open daily 7am–8pm · <a href="tel:+17205550186">(720) 555-0186</a></p>
  </div>
</div>
'''

def footer(page):
    top = '#top" data-go="'
    svc = lambda a: next(v['file'] for v in SERVICES if v['slug'] == a)
    team = '#team' if page == "about" else 'about.html#team'
    mbar = '<a href="#book" data-go class="btn btn-o">Free Quote</a>'
    home_a = '<a href="#top" data-go="">Home</a>' if page == "home" else '<a href="index.html">Home</a>'
    contact_a = '<a href="#write">Contact</a>' if page == "contact" else '<a href="contact.html">Contact</a>'
    logo_href = '#top" data-go="' if page == "home" else "index.html"
    svcs = "".join(f'<a href="{v["file"]}">{v["name"]}</a>' for v in SERVICES)
    return f'''<footer class="ft2 ft3">
  <div class="ft2-road" aria-hidden="true"><div class="ft2-truck"><img src="img/pl-truck-b.webp" alt="" width="1222" height="471"><img class="ft2-wheel rear" src="img/pl-wheel-rear.webp" alt=""><img class="ft2-wheel front" src="img/pl-wheel-front.webp" alt=""><span>HAUL <i>&amp;</i> HOME</span></div></div>
  <div class="wrap">
    <div class="ft2-grid ft3-grid">
      <div class="ft3-lead">
        <a href="{logo_href}" class="logo">{LOGO_SVG}<span><b>Haul &amp; Home</b><i>Moving Co. · Denver</i></span></a>
        <h3>Moving soon? <span>Let's get you home.</span></h3>
        <div class="ft3-btns">
          <a href="#book" data-go class="btn btn-o">Free Quote</a>
          <a href="tel:+17205550186" class="btn btn-ghost">Call Us</a>
        </div>
        <p class="ft3-info"><span class="ft2-open"><i></i>Open daily 7am–8pm</span><a href="https://www.google.com/maps/dir/?api=1&amp;destination=3300+Brighton+Blvd+Denver+CO+80216" target="_blank" rel="noopener">3300 Brighton Blvd, Denver</a><a href="mailto:hello@haulandhome.com">hello@haulandhome.com</a></p>
      </div>
      <div class="ft3-links">
        <nav aria-label="Services"><h4>Services</h4>{svcs}</nav>
        <nav aria-label="Company"><h4>Company</h4>{home_a}<a href="about.html">About us</a>{contact_a}</nav>
      </div>
    </div>
    <div class="ft2-bot ft3-bot">
      <span>© 2026 Haul &amp; Home Moving Co.</span>
      <a href="{top}" class="ft2-top" aria-label="Back to top"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg></a>
    </div>
  </div>
</footer>

<div class="mbar" id="mbar">
  <a href="tel:+17205550186" class="btn btn-line">Call Us</a>
  {mbar}
</div>
<div class="toast" id="toast" role="status"></div>
'''

NAVMARK = '<script>try{if(sessionStorage.getItem("hh-nav")==="1"){document.documentElement.classList.add("from-nav");sessionStorage.removeItem("hh-nav")}}catch(e){}</script>\n'
PGX = '<div class="pgx" id="pgx" aria-hidden="true"><b>HAUL <i>&amp;</i> HOME</b></div>\n'

# ---- pieces from index.html ----
def cut(s, start, end):
    a = s.index(start); b = s.index(end, a)
    return a, b
booking = idx[idx.index("<!-- ============ BOOKING POPUP"):idx.index("<footer class=\"ft2")].rstrip() + "\n"
head_links = idx[idx.index("<link rel=\"icon\""):idx.index("<link rel=\"stylesheet\"")]
# inner pages keep their own fonts (the home page has its own pair)
INNER_FONTS = "https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;600;700;800&family=Barlow:wght@400;500;600;700&family=Barlow+Semi+Condensed:wght@500;600;700&family=Saira+Stencil+One&display=swap"
# inner pages now share the home fonts (Libre Franklin + Source Sans 3)

# ---- update index.html itself ----
a, _ = cut(idx, "<!-- ============ HEADER", "<main")
b = idx.index("<main")
idx = idx[:a] + header("home") + "\n" + idx[b:]
a = idx.index("<footer class=\"ft2"); b = idx.index("<div class=\"toast\" id=\"toast\" role=\"status\"></div>") + len("<div class=\"toast\" id=\"toast\" role=\"status\"></div>\n")
idx = idx[:a] + footer("home") + idx[b:]
if 'id="pgx"' not in idx:
    idx = idx.replace("<body>\n", "<body>\n" + PGX, 1)
idx = re.sub(r'<link rel="stylesheet" href="css/site\.css\?v=\d+">(\n<link rel="stylesheet" href="css/pages\.css\?v=\d+">)?',
             f'<link rel="stylesheet" href="css/site.css?v={CSSV}">\n<link rel="stylesheet" href="css/pages.css?v={PCV}">', idx)
idx = re.sub(r'js/site\.js\?v=\d+', f'js/site.js?v={JSV}', idx)
if 'sessionStorage.getItem("hh-nav")' not in idx:
    idx = idx.replace('<meta name="theme-color" content="#12161B">\n', '<meta name="theme-color" content="#12161B">\n' + NAVMARK, 1)
idx = idx.replace('class="pgx in"', 'class="pgx"')
(ROOT / "index.html").write_text(idx, encoding="utf-8")

# ---- inner pages ----
PAGES = {
  "about": ("About Us | Haul &amp; Home Moving Co., Denver", "Since 2011, Haul &amp; Home has moved 12,400+ Denver families with fixed prices, one crew from start to finish and full-value protection."),
  "contact": ("Contact Us | Haul &amp; Home Moving Co., Denver", "Call, text or email a real person in our Denver office, 7am to 8pm. Or visit us at 3300 Brighton Blvd."),
}

exec((SP / "service_body.py").read_text(encoding="utf-8"))

for page, (title, desc) in PAGES.items():
    body = BODIES[page] if page in BODIES else (SP / f"body-{page}.html").read_text(encoding="utf-8")
    html = f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta name="theme-color" content="#12161B">
{NAVMARK}{head_links}<link rel="stylesheet" href="css/palette.css?v=1">
<link rel="stylesheet" href="css/site.css?v={CSSV}">
<link rel="stylesheet" href="css/pages.css?v={PCV}">
</head>
<body class="inner home" data-page="{"service" if page.startswith("svc-") else page}">
{PGX}
{header(page)}
{body}
{booking}

{footer(page)}
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.13.0/gsap.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.13.0/ScrollTrigger.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/lenis@1.1.13/dist/lenis.min.js"></script>
<script src="js/page.js?v={PJV}"></script>
</body>
</html>
'''
    out = next((v["file"] for v in SERVICES if "svc-" + v["slug"] == page), f"{page}.html")
    (ROOT / out).write_text(html, encoding="utf-8")

# ---- page.js = template + the booking code copied from site.js ----
site = (ROOT / "js" / "site.js").read_text(encoding="utf-8")
s = site.index("/* =========================================================\n   10. BOOK")
e = site.index("/* footer: CTA card tilts")
tpl = (SP / "page.tpl.js").read_text(encoding="utf-8")
(ROOT / "js" / "page.js").write_text(tpl.replace("/*@@BOOKING@@*/", site[s:e].rstrip()), encoding="utf-8")
print("ok", len(idx))
