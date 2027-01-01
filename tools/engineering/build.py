"""Builds the /engineering/ index and dresses every post (header art, read-next cards).
  python3 -I tools/engineering/build.py        run from the repo root, safe to run again
New post: write engineering/<slug>/index.html, add a scene to art.py, add the entry on top of posts.json, run this."""
import html, json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE)); sys.path.insert(0, HERE); sys.dont_write_bytecode = True
import art
V = '20261229'
E = f'{ROOT}/engineering'
KINDS = ['Khái niệm', 'Hướng dẫn', 'So sánh', 'Đo đạc', 'Kiến trúc']
posts = json.load(open(f'{HERE}/posts.json')); by = {}
esc = lambda s: html.escape(s, quote=True)
os.makedirs(f'{E}/art', exist_ok=True)
def slug_of(k): return {'Khái niệm': 'khai-niem', 'Hướng dẫn': 'huong-dan', 'So sánh': 'so-sanh', 'Đo đạc': 'do-dac', 'Kiến trúc': 'kien-truc'}[k]
for p in posts:
    p['url'] = p.get('url') or f"/engineering/{p['slug']}/"; by[p['url']] = p
    p['vn'] = '/'.join(reversed(p['date'].split('-')))
    if 'minutes' not in p: p['minutes'] = int(re.search(r'Khoảng (\d+) phút', open(f"{E}/{p['slug']}/index.html").read()).group(1))
    open(f"{E}/art/{p['slug']}.svg", 'w').write(art.svg(p['slug'], f'width="{art.W}" height="{art.H}"'))

LINKS = '<link rel="stylesheet" href="/engineering/ui.css?v=%s">\n<script src="/engineering/ui.js?v=%s" defer></script>\n' % (V, V)
def link(s):
    s = re.sub(r'<link rel="stylesheet" href="/engineering/ui\.css[^>]*>\n<script src="/engineering/ui\.js[^>]*></script>\n', '', s)
    assert s.count('</head>') == 1; return s.replace('</head>', LINKS + '</head>')

# index
def meta(p): return f'<p class="e-meta"><span>{p["kind"]}</span><time datetime="{p["date"]}">{p["vn"]}</time>' + (f'<span class="e-min">{p["minutes"]} phút</span>' if p['minutes'] else '') + '</p>'
def drawing(p): return f'<div class="e-art">{art.svg(p["slug"], "aria-hidden=" + chr(34) + "true" + chr(34) + " focusable=" + chr(34) + "false" + chr(34))}</div>'
def card(p, tag='h2'): return f'<article class="e-card" data-kind="{slug_of(p["kind"])}">{drawing(p)}<div class="e-txt">{meta(p)}<{tag}><a href="{p["url"]}">{esc(p["short"])}</a></{tag}><p>{esc(p["desc"])}</p></div></article>'
top, rest = posts[0], posts[1:]
tabs = f'<button type="button" aria-pressed="true" data-k="">Tất cả<i>{len(posts)}</i></button>' + ''.join(f'<button type="button" aria-pressed="false" data-k="{slug_of(k)}">{k}<i>{sum(p["kind"] == k for p in posts)}</i></button>' for k in KINDS)
main = f'''<main id="main" class="eng">
<header class="e-head"><h1>Ghi chép từ những lần xây và thử.</h1><p>App, PostgreSQL và AI agent chạy production, viết từ những gì đo được.</p></header>
<div class="e-tabs" role="group" aria-label="Lọc theo loại bài">{tabs}</div><noscript><style>.e-tabs{{display:none!important}}</style></noscript>
<div class="e-grid" id="e-grid">
{card(top).replace('class="e-card"', 'class="e-card e-top"')}
{chr(10).join(card(p) for p in rest)}
</div>
</main>'''
f = f'{E}/index.html'; s = open(f).read()
s = re.sub(r'<style>.*?</style>\n?', '', s, count=1, flags=re.S); s, n = re.subn(r'<main id="main".*?</main>', lambda m: main, s, flags=re.S); assert n == 1
open(f, 'w').write(link(s))

# posts
for p in posts:
    if not p['url'].startswith('/engineering/'): continue
    f = f"{E}/{p['slug']}/index.html"; s = open(f).read()
    pic = f'<div class="p-art"><img src="/engineering/art/{p["slug"]}.svg?v={V}" width="{art.W}" height="{art.H}" alt=""></div>'
    if 'class="p-head"' not in s:
        s, n = re.subn(r'(<main id="main">)\s*(<p class="kicker">.*?</p>)\s*<article>\s*(<h1.*?</h1>)\s*(<p class="byline">.*?</p>)', lambda m: f'{m[1]}<header class="p-head"><div>{m[2]}{m[3]}{m[4]}</div>{pic}</header>\n<article>', s, count=1, flags=re.S); assert n == 1, p['slug']
    else: s = re.sub(r'<div class="p-art">.*?</div>', lambda m: pic, s, count=1, flags=re.S)
    s = re.sub(r'<p class="kicker">.*?</p>', f'<p class="kicker"><a href="/engineering/">Engineering</a> / <a href="/engineering/#{slug_of(p["kind"])}">{p["kind"]}</a></p>', s, count=1, flags=re.S)
    a = s.index('<div class="read-next">'); b = s.index('</div>', a); blk = re.sub(r'<img class="rn-art"[^>]*>', '', s[a:b])
    def art_for(m):
        q = by.get(m.group(1)); return m.group(0) + (f'<img class="rn-art" src="/engineering/art/{q["slug"]}.svg?v={V}" width="{art.W}" height="{art.H}" alt="" loading="lazy">' if q else '')
    s = s[:a] + re.sub(r'<a href="([^"]+)">', art_for, blk) + s[b:]
    open(f, 'w').write(link(s))
print('index', os.path.getsize(f'{E}/index.html'), 'bytes,', len(posts), 'bài')
