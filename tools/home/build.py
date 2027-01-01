#!/usr/bin/env python3
"""Build the home page (/ and /en/).

    python3 -I tools/home/build.py --live              # writes index.html
    python3 -I tools/home/build.py --live --lang en    # writes en/index.html
    python3 -I tools/home/build.py [--lang en]         # draft in v/home/ (noindex, not in git)

body.html is the page, styled by home.css and driven by home.js. Head, nav, footer and the framework marks come from
live-source.html (live-source.en.html for English): edit the nav or the footer there. en.py holds the English strings.
samples.baked.json is the real classifier's answer for each sample file (bake.py), so the page is right before any
request is made. prune.py drops the CSS nothing on the page can match.
"""
import json, pathlib, re, sys

here = pathlib.Path(__file__).parent
sys.path.insert(0, str(here))  # python3 -I leaves the script directory out
root = here.parent.parent
# live-source.html is the live home page this draft was cut from (embra-cloud d687352); --live overwrites index.html.
EN = "en" in sys.argv[1:] and "--lang" in sys.argv
src = (here / ("live-source.en.html" if EN else "live-source.html")).read_text()
LIVE = "--live" in sys.argv


def cut(a, b):
    i = src.index(a)
    j = src.index(b, i)
    return src[i:j + len(b)]


head = src[:src.index("</style>")]
if not LIVE:
    head = head.replace('<link rel="canonical"', '<meta name="robots" content="noindex,nofollow">\n<link rel="canonical"')
head = re.sub(r'<link rel="preload" as="image" href="/img/home/(en/)?ov-deploy\.webp" fetchpriority="high">\n', "", head)
nav = cut('<a class="skip"', "</header>")
footer = cut("<footer>", "</footer>")
# The page view counter sits after </style> in the source, outside `head`. Without it / and /en/ count no visits.
counter = cut("</style>", "</head>")[len("</style>"):-len("</head>")].strip() + "\n"
assert "stats.embra.cloud" in counter and "plausible.init()" in counter
if not LIVE:
    counter = ""
if not LIVE:
    nav, footer = nav.replace('href="en/"', 'href="/v/home/en/"'), footer.replace('href="en/"', 'href="/en/"')
    nav = nav.replace('class="lang" href="../"', 'class="lang" href="/v/home/"')
metrics = cut("  // Live numbers (T284)", "}).catch(() => {});").replace(
    "const $ = id => document.getElementById(id), sm", "const sm")

# Framework marks: the live list has mismatched <a> tags, so rebuild it from icon + label.
ul = cut('<ul class="logos">', "</ul>")
docs = {"Next.js": "nextjs", "Astro": "astro", "NestJS": "nestjs", "FastAPI": "fastapi"}
logos = []
for svg, label in re.findall(r'(<svg class="bm".*?</svg>)([A-Za-z.]+)', ul, re.S):
    inner = f"{svg}{label}"
    if label in docs:
        inner = f'<a href="https://docs.embra.cloud/framework/{docs[label]}/">{inner}</a>'
    logos.append(f"<li>{inner}</li>")
assert len(logos) == 12

# Service icons for the project diagram, keyed by the live canvas node ids.
icons = dict(re.findall(r'id="(n-\w+)" style="[^"]*"><div class="cn-h"><span class="cn-i">(.*?)</span><span>', src, re.S))
assert len(icons) == 7, sorted(icons)

body = (here / "body.html").read_text()
for k, v in {
    "LOGOS": "".join(logos),
    "FOOTER": footer,
}.items():
    assert "{{" + k + "}}" in body, k
    body = body.replace("{{" + k + "}}", v)

js = (here / "home.js").read_text()
js = js.replace("/*SAMPLES*/[]", json.dumps(json.loads((here / "samples.baked.json").read_text()), ensure_ascii=False))
js = js.replace("/*METRICS*/", metrics)
js = js.replace("/*ICONS*/{}", json.dumps(icons, ensure_ascii=False))

css_own = (here / "home.css").read_text()
if EN:
    # One structure, two languages: en.py maps every Vietnamese string of the page to English.
    from en import PAIRS
    VI = re.compile("[àáảãạăắằẳẵặâấầẩẫậđèéẻẽẹêếềểễệìíỉĩịòóỏõọôốồổỗộơớờởỡợùúủũụưứừửữựỳýỷỹỵĐ]")
    for vi, en in sorted(PAIRS, key=lambda p: -len(p[0])):
        en = re.sub(r"(?<=\w)'(?=\w)", "’", en)  # can't -> can’t: the text also lands inside quoted JS strings
        assert vi in body or vi in js or vi in css_own, "en.py key not found: " + vi
        body, js, css_own = body.replace(vi, en), js.replace(vi, en), css_own.replace(vi, en)
    for name, text in (("body.html", body), ("home.js", re.sub(r"//[^\n]*", "", js)), ("home.css", css_own)):
        text = text.replace("Tiếng Việt", "")  # the language link in the footer of the live /en/ page
        left = sorted({m.group(0) for m in re.finditer(r"[^\n<>\"'`]{0,24}" + VI.pattern + r"[^\n<>\"'`]{0,24}", text)})
        assert not left, f"Vietnamese left in {name}: {left[:8]}"

# The head still carries the styles of the sections this page dropped; prune.py removes what nothing can match.
from prune import prune
cut_at = head.index("<style>") + len("<style>")
css, dropped = prune(head[cut_at:] + css_own, nav + body + js)
out = (head[:cut_at] + css + "</style>\n" + counter + "</head>\n<body class=\"no-js\">\n\n" + nav + "\n" + body
       + "\n<script>\n" + js + "\n</script>\n</body>\n</html>\n")
if "--no-prune" in sys.argv:
    out = (head + css_own + "</style>\n" + counter + "</head>\n<body class=\"no-js\">\n\n" + nav + "\n" + body
           + "\n<script>\n" + js + "\n</script>\n</body>\n</html>\n")
assert "{{" not in body
dest = root if LIVE else root / "v" / "home"  # v/ is ignored by git: drafts are never published
dest = dest / "en" if EN else dest
dest.mkdir(parents=True, exist_ok=True)
(dest / "index.html").write_text(out)
print("ok", len(out), "rules dropped:", 0 if "--no-prune" in sys.argv else len(dropped))
