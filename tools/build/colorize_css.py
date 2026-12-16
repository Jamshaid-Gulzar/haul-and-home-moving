"""One-off: turn hard-coded brand colours in site.css / pages.css into CSS variables,
so a page can switch palette by setting variables on <body> (home uses body.home)."""
import re, sys, pathlib

HEX = {  # hex -> variable
    "#FFC21A": "var(--orange)", "#FFCB3D": "var(--acc-hi)", "#E6A800": "var(--orange-d)",
    "#FFF4D1": "var(--acc-tint)", "#FFF6DA": "var(--acc-tint)", "#FFF7DE": "var(--acc-tint)", "#FFFBEF": "var(--acc-tint)", "#FFF1C4": "var(--acc-tint)",
    "#FFF3CF": "var(--acc-bg)", "#FDF0D2": "var(--acc-bg)", "#FAEFD9": "var(--acc-bg)", "#FFF4D8": "var(--acc-bg)",
    "#12161B": "var(--ink)",
    "#0F1215": "var(--ink-deep)", "#0D1013": "var(--ink-deep)", "#0E1216": "var(--ink-deep)", "#0F1317": "var(--ink-deep)",
    "#151A20": "var(--ink-2)", "#171C21": "var(--ink-2)", "#182027": "var(--ink-2)", "#1C2229": "var(--ink-2)",
    "#1D242C": "var(--ink-3)", "#1E2730": "var(--ink-3)", "#2A333D": "var(--ink-3)",
}
RGBA = {  # "r,g,b" -> rgb-triplet variable
    "255,194,26": "--acc-rgb", "18,22,27": "--ink-rgb",
    "10,12,15": "--deep-rgb", "13,16,19": "--deep-rgb", "14,18,22": "--deep-rgb",
}

def convert(css):
    out, n = css, 0
    # leave url(...) data URIs alone
    parts = re.split(r'(url\("[^"]*"\)|url\([^)]*\))', out)
    for k in range(0, len(parts), 2):
        s = parts[k]
        for rgb, var in RGBA.items():
            s, c = re.subn(r'rgba\(\s*' + rgb.replace(",", r"\s*,\s*") + r'\s*,\s*([0-9.]+)\s*\)', lambda m: f"rgb(var({var}) / {m.group(1)})", s); n += c
        for hx, var in HEX.items():
            # don't touch the :root definitions themselves
            s, c = re.subn(r'(?<![-\w])' + re.escape(hx) + r'(?![0-9A-Fa-f])', var, s, flags=re.I); n += c
        parts[k] = s
    return "".join(parts), n

for f in sys.argv[1:]:
    p = pathlib.Path(f); src = p.read_text(encoding="utf-8")
    # protect the :root block in site.css (variables are defined there)
    m = re.match(r'(.*?:root\{.*?\})(.*)', src, re.S)
    head, body = (m.group(1), m.group(2)) if m and f.endswith("site.css") else ("", src)
    body, n = convert(body)
    p.write_text(head + body, encoding="utf-8")
    print(f, n, "replacements")
