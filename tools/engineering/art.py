"""Isometric line art for /engineering/, one scene per post, no text inside.
  python3 -I tools/engineering/art.py <out-dir>     writes <slug>.svg
World axes: +x goes right-down, +y goes left-down, z goes up. Draw back to front (small x+y first)."""
import os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
W, H, S = 640, 360, 31.0
OX, OY = 290.0, 108.0
C, N = 0.866, 0.5
INK, RED, GREEN = '#18181b', '#e5484d', '#30a46c'
FACES = {'w': ('#ffffff', '#f7f7f8', '#e7e7ea'), 'g': ('#e9e9ec', '#dcdce0', '#cdcdd2'), 'k': ('#3f3f46', '#18181b', '#0c0c0e'), 'r': ('#f3a1a3', '#e5484d', '#c93a3f')}

def P(x, y, z=0): return OX + (x - y) * C * S, OY + (x + y) * N * S - z * S
def f(v): return f'{v:.1f}'.rstrip('0').rstrip('.')
def pt(*ps): return ' '.join(f'{f(a)},{f(b)}' for a, b in ps)
def mY(x, y, z): a, b = P(x, y, z); return f'matrix({C*S:.2f} {N*S:.2f} 0 {S:g} {f(a)} {f(b)})'    # left face, u to the right, v down
def mX(x, y, z): a, b = P(x, y, z); return f'matrix({C*S:.2f} {-N*S:.2f} 0 {S:g} {f(a)} {f(b)})'   # right face, origin at the front edge
def mZ(x, y, z): a, b = P(x, y, z); return f'matrix({C*S:.2f} {N*S:.2f} {-C*S:.2f} {N*S:.2f} {f(a)} {f(b)})'  # top

def box(x, y, z, w, d, h, c='w', sw=1.5):
    t, l, r = FACES[c]
    a = (P(x, y, z+h), P(x+w, y, z+h), P(x+w, y+d, z+h), P(x, y+d, z+h))
    b = (P(x, y+d, z), P(x+w, y+d, z), P(x+w, y+d, z+h), P(x, y+d, z+h))
    e = (P(x+w, y, z), P(x+w, y+d, z), P(x+w, y+d, z+h), P(x+w, y, z+h))
    return f'<g stroke="{INK}" stroke-width="{sw}" stroke-linejoin="round"><path d="M{pt(*b)}z" fill="{l}"/><path d="M{pt(*e)}z" fill="{r}"/><path d="M{pt(*a)}z" fill="{t}"/></g>'

def cyl(cx, cy, z, r, h, c='w', rings=2):
    t, l, q = FACES[c]; X, Y0 = P(cx, cy, z); _, Y1 = P(cx, cy, z+h); rx, ry = r*1.2247*S, r*.7071*S
    s = f'<g stroke="{INK}" stroke-width="1.5"><path d="M{f(X-rx)},{f(Y1)}V{f(Y0)}A{f(rx)},{f(ry)} 0 0 0 {f(X+rx)},{f(Y0)}V{f(Y1)}" fill="{l}"/>'
    line = '#52525b' if c == 'k' else '#a1a1aa'
    for i in range(1, rings+1):
        y = Y1 + (Y0-Y1)*i/(rings+1); s += f'<path d="M{f(X-rx)},{f(y)}A{f(rx)},{f(ry)} 0 0 0 {f(X+rx)},{f(y)}" fill="none" stroke="{line}"/>'
    return s + f'<ellipse cx="{f(X)}" cy="{f(Y1)}" rx="{f(rx)}" ry="{f(ry)}" fill="{t}"/></g>'

def rack(x, y, h, alert=None, w=1.7, d=1.7, c='k'):
    s = box(x, y, 0, w, d, h, c); n = int((h-.2)/.5); ln = '#52525b' if c == 'k' else '#b4b4bb'; led = '#e4e4e7' if c == 'k' else INK
    s += f'<g transform="{mY(x, y+d, h)}" fill="none" stroke="{ln}" stroke-width=".045">'
    s += ''.join(f'<rect x=".16" y="{.2+k*.5:.2f}" width="{w-.32:.2f}" height=".32" rx=".04"/>' for k in range(n)) + '</g>'
    s += f'<g transform="{mY(x, y+d, h)}">' + ''.join(f'<circle cx="{w-.36:.2f}" cy="{.36+k*.5:.2f}" r=".07" fill="{RED if alert == k else led}"/>' for k in range(n)) + '</g>'
    return s + f'<g transform="{mX(x+w, y+d, h)}" fill="none" stroke="{"#3f3f46" if c == "k" else ln}" stroke-width=".045">' + ''.join(f'<path d="M.16 {.36+k*.5:.2f}H{d-.16:.2f}"/>' for k in range(n)) + '</g>'

def slab(x, y, d, h, rows, t=.22, c='w'):
    """Standing sheet or screen facing right-down. rows: list of (kind, width 0..1)."""
    s = box(x, y, 0, t, d, h, c) + f'<g transform="{mX(x+t, y+d, h)}">'
    v = .32
    for kind, w in rows:
        L = (d-.5)*w if kind != 'raw' else 0
        if kind == 'h': s += f'<rect x=".25" y="{v:.2f}" width="{L:.2f}" height=".2" rx=".04" fill="{INK}"/>'; v += .46
        elif kind == 'l': s += f'<rect x=".25" y="{v:.2f}" width="{L:.2f}" height=".1" rx=".04" fill="#a1a1aa"/>'; v += .28
        elif kind == 'x': s += f'<rect x=".25" y="{v:.2f}" width="{L:.2f}" height=".16" rx=".04" fill="#d4d4d8"/><path d="M.18 {v+.08:.2f}H{.32+L:.2f}" stroke="{RED}" stroke-width=".07"/>'; v += .42
        elif kind == 'b': s += f'<rect x=".25" y="{v:.2f}" width="{L:.2f}" height=".5" rx=".06" fill="{INK}"/>'; v += .7
        elif kind == 'raw': s += f'<g transform="translate(.25 {v:.2f})">{w}</g>' if isinstance(w, str) else ''
    return s + '</g>'

def flow(*ps, col=INK, arrow=True):
    q = [P(x, y) for x, y in ps]
    return f'<path class="fl" d="M{" L".join(f"{f(a)},{f(b)}" for a, b in q)}" fill="none" stroke="{col}" stroke-width="1.8" stroke-dasharray="5 5"/>' + (tip(ps[-2], ps[-1], col) if arrow else '')
def tip(a, b, col):
    dx, dy = b[0]-a[0], b[1]-a[1]; n = (dx*dx+dy*dy)**.5; dx, dy = dx/n, dy/n; k = .34
    return f'<path d="M{pt(P(b[0]+dx*k, b[1]+dy*k), P(b[0]-dy*k*.6, b[1]+dx*k*.6), P(b[0]+dy*k*.6, b[1]-dx*k*.6))}z" fill="{col}"/>'
def dot(x, y, col=INK, r=.13): return f'<ellipse cx="{f(P(x,y)[0])}" cy="{f(P(x,y)[1])}" rx="{f(r*1.2247*S)}" ry="{f(r*.7071*S)}" fill="{col}"/>'
def up(s): return f'<g class="up">{s}</g>'
def tri(x, y, z):  # warning sign floating above a rack
    X, Y = P(x, y, z); return f'<g class="up"><path d="M{f(X)},{f(Y-15)}L{f(X+15)},{f(Y+10)}H{f(X-15)}z" fill="#fff" stroke="{RED}" stroke-width="2.4" stroke-linejoin="round"/><path d="M{f(X)},{f(Y-6)}v8" stroke="{RED}" stroke-width="2.6" stroke-linecap="round"/><circle cx="{f(X)}" cy="{f(Y+6)}" r="1.6" fill="{RED}"/></g>'

def load(n):
    s = open(f'{HERE}/marks/{n}.svg').read(); vb = [float(v) for v in re.search(r'viewBox="([^"]+)"', s).group(1).split()]
    s = re.sub(r'<title>.*?</title>', '', s, flags=re.S); return vb, re.search(r'<svg[^>]*>(.*)</svg>', s, re.S).group(1).strip()
EMBRA = ([13.5, 8, 37, 40], '<path d="M25.5 8L30.5 8L29.5 12L50.5 12L48.5 20L30.5 20L29.5 24L42.5 24L40.5 32L27.5 32L26.5 36L44.5 36L43.5 40L38.5 44L21.5 44L20.5 48L15.5 48L16.5 44L13.5 44Z"/>')
MCP = ([10, 10, 172, 187], '<g fill="none" stroke="currentColor" stroke-width="13" stroke-linecap="round"><path d="M25 97.85L92.88 29.97c9.37-9.37 24.57-9.37 33.94 0s9.37 24.57 0 33.94L75.56 115.18"/><path d="M76.27 114.47l50.55-50.56c9.38-9.37 24.57-9.37 33.94 0l.36.36c9.37 9.37 9.37 24.57 0 33.94L99.72 159.6a4 4 0 0 0 0 5.66l12.61 12.6"/><path d="M109.85 46.94L59.65 97.15c-9.38 9.37-9.38 24.57 0 33.94s24.56 9.37 33.94 0l50.2-50.2"/></g>')
def mark(m, n, cx, cy, w, col=None):
    vb, body = n if isinstance(n, tuple) else load(n); k = w/max(vb[2], vb[3])
    if col: body = re.sub(r'\sfill="(?!none)[^"]*"', '', body)
    a = f' fill="{col}" color="{col}"' if col else ''
    return f'<g transform="{m} translate({cx - vb[2]*k/2 - vb[0]*k:.4f} {cy - vb[3]*k/2 - vb[1]*k:.4f}) scale({k:.6f})"{a}>{body}</g>'
def cube(x, y, s, c, n, col=None, k=.62, both=True, h=None):
    h = h or s
    return box(x, y, 0, s, s, h, c) + mark(mY(x, y+s, h), n, s/2, h/2, s*k, col) + (mark(mX(x+s, y+s, h), n, s/2, h/2, s*k, col) if both else '')
def check(x, y, z, k=1): X, Y = P(x, y, z); return f'<path transform="translate({f(X)} {f(Y)}) scale({k:g} {.72*k:g})" d="M-13 1L-4 11L14 -11" fill="none" stroke="{GREEN}" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>'

def plate(w=8.2, d=6):
    s = box(0, 0, -.32, w, d, .32, 'w'); g = ''
    for i in range(1, int(w)+1): a, b = P(i, 0), P(i, d); g += f'M{pt(a)}L{pt(b)}'
    for j in range(1, d): a, b = P(0, j), P(w, j); g += f'M{pt(a)}L{pt(b)}'
    return s + f'<path d="{g}" stroke="#ececef" fill="none"/>'

def bolt(x, y, z, k=1): X, Y = P(x, y, z); return f'<g class="up"><path transform="translate({f(X)} {f(Y)}) scale({k:g})" d="M6 -26L-13 4H-1L-6 26L14 -6H2z" fill="{RED}" stroke="{INK}" stroke-width="1.6" stroke-linejoin="round"/></g>'
def s_selfhost():  # 11 containers, heights follow the measured idle RAM in MB
    R = [304, 195, 171, 160, 128, 106, 34, 19, 18, 15, 9]; pos = sorted([(i, j) for i in range(4) for j in range(3)], key=lambda p: (p[0]+p[1], p[0]))[:11]
    return [box(.5+i*1.1, .4+j*1.1, 0, .84, .84, max(.14, v*3.2/304), 'k' if v == 304 else 'w') for (i, j), v in zip(pos, R)] + [up(cube(5.2, 2.6, 2.2, 'k', 'supabase', '#3ecf8e', k=.62))]
def s_webhook():
    col = lambda x, h, n: box(x, .4, 0, 1.5, 1.5, h, 'w') + mark(mY(x, 1.9, h), n, .75, .8, .98)
    return [col(.3, 3.2, 'github'), col(2.15, 2.85, 'stripe'), col(4, 2.5, 'sepay'), flow((5, 4.6), (6.6, 4.6), (6.6, 4)), up(cube(2.6, 3.3, 2.2, 'k', 'webhook', '#fff', k=.72)), cyl(6.9, 2.9, 0, .95, 1.9, 'w') + check(6.9, 2.9, 1.9)]
def s_postgresql():
    return [flow((1.2, 4.6), (4.4, 4.6), (4.4, 3.8)), slab(.7, 2.9, 2.5, 2.9, [('h', .6), ('x', .95), ('x', .7), ('x', .85), ('x', .55)]), bolt(.8, 4.15, 4.1),
            up(cube(3.2, 1.1, 2.4, 'k', 'postgresql', '#fff', k=.7)), cyl(7, 1.4, 0, 1, 2, 'w') + check(7, 1.4, 2)]
def s_coolify():
    return [flow((3.1, 4.6), (1.9, 4.6), (1.9, 3.5)), flow((4.7, 4.6), (6.5, 4.6), (6.5, 3.5), col=RED),
            up(cube(.6, .6, 2.5, 'w', 'coolify', k=.7, h=2.9)), up(cube(5.2, .6, 2.5, 'k', 'dokploy', '#fff', k=.74, h=2.9)), box(3.1, 3.8, 0, 1.6, 1.5, 1.05, 'g')]
def s_mcp():
    return [flow((6.8, 4), (4.1, 4)), rack(2.4, .4, 3.2), rack(4.4, .4, 2.3), up(cube(1.1, 2.8, 2.4, 'k', MCP, '#fff', k=.66)), up(slab(6.9, 2.4, 3, 2.7, [('h', .5), ('l', .8), ('l', .6), ('l', .7), ('b', 1)]))]
def s_postmortem():
    return [flow((1.6, 3.3), (1.6, 4.9), (7.2, 4.9), arrow=False), dot(1.6, 4.9), dot(2.9, 4.9, RED, .17), dot(4.3, 4.9), dot(5.7, 4.9), dot(7.2, 4.9, GREEN, .17), rack(.8, .7, 3.3, alert=1), tri(1.6, 1.6, 4.15),
            up(slab(5.6, .7, 3.3, 3.5, [('h', .7), ('l', 1), ('l', .85), ('h', .4), ('l', .95), ('l', .6), ('b', 1)]))]
def s_aisre():
    lens = '<g fill="none" stroke="#18181b" stroke-width=".2" stroke-linecap="round"><circle cx=".9" cy=".85" r=".44"/><path d="M1.24 1.19L1.6 1.55"/></g>'
    return [flow((2.6, 4.2), (2.6, 2.8)), flow((3.9, 4.2), (6.4, 4.2)), rack(1.7, .5, 3.4, alert=2), rack(3.7, .5, 2.6), tri(2.5, 1.4, 4.2),
            up(box(1.6, 3.4, 0, 2.1, 2.1, 1.9, 'w') + f'<g transform="{mY(1.6, 5.5, 1.9)}">{lens}</g><g transform="{mX(3.7, 5.5, 1.9)}">{lens}</g>'),
            slab(6.8, 2.5, 2.6, 3.1, [('h', .6), ('x', .95), ('x', .75), ('x', .85), ('b', 1)])]
def s_vercel():
    bars = ''.join(box(4.6+i*.85, 1.2, 0, .62, 1.5, h, c) for i, (h, c) in enumerate(((.6, 'g'), (1.2, 'g'), (1.9, 'g'), (2.6, 'r'))))
    return [flow((3.6, 4.2), (6.6, 4.2), (6.6, 3.2)), bars, up(cube(.9, 2, 2.7, 'k', 'vercel', '#fff', k=.6))]
def s_supabase():
    X, Y = 5.9, 2.6
    pause = f'<g transform="{mZ(X, Y, 2.3)}" fill="{INK}"><rect x="-.42" y="-.45" width=".28" height=".9" rx=".06"/><rect x=".14" y="-.45" width=".28" height=".9" rx=".06"/></g>'
    return [flow((3.7, 3), (4.5, 3)), up(cube(1, 1.6, 2.7, 'k', 'supabase', k=.64)), cyl(X, Y, 0, 1.2, 2.3, 'w') + pause]
def s_deploy():
    ar = ([0, 0, 24, 24], '<path d="M12 2L21 11.5H15.5V22H8.5V11.5H3z"/>')
    lap = box(.8, 3, 0, 2.7, 1.9, .16, 'w') + f'<path transform="{mZ(1.05, 3.3, .16)}" d="M0 0H2.2M0 .35H2.2M0 .7H2.2" stroke="#a1a1aa" stroke-width=".16"/>' + box(.8, 2.8, 0, 2.7, .18, 1.9, 'k') + f'<g transform="{mY(.8, 2.98, 1.9)}"><rect x=".18" y=".18" width="2.34" height="1.5" rx=".06" fill="#fff"/><rect x=".4" y=".45" width="1" height=".14" fill="#a1a1aa"/><rect x=".4" y=".75" width="1.5" height=".14" fill="#d4d4d8"/><rect x=".4" y="1.05" width=".7" height=".28" rx=".05" fill="{GREEN}"/></g>'
    return [flow((3.8, 4.1), (6.3, 4.1), (6.3, 3.3)), rack(3.2, .4, 2.4), up(cube(5.1, .5, 2.4, 'k', ar, '#fff', k=.66)), lap]
def s_backup():
    st = ''.join(box(3.4, 2.3, k*.8, 1.5, 1.5, .8, c) for k, c in enumerate('gwg'))
    return [flow((2.6, 3), (3.1, 3)), flow((5.1, 3), (5.6, 3)), cyl(1.5, 2.8, 0, 1.05, 2.3, 'k'), up(st), cyl(6.8, 3.1, 0, 1.05, 2.3, 'w') + check(6.8, 3.1, 2.3, 1.1)]
def s_latency():  # heights follow the measured TCP connect p50: 33, 66, 282 ms
    k = 3.5/282; o = [flow((1.7, 4.6), (1.7, 5.3), (4.1, 5.3), (4.1, 4.4), arrow=False), flow((4.1, 5.3), (6.6, 5.3), (6.6, 4.4), arrow=False), dot(1.7, 5.3), dot(4.1, 5.3), dot(6.6, 5.3)]
    return o + [box(.9, 2.6, 0, 1.6, 1.6, 33*k, 'w'), box(3.3, 2.6, 0, 1.6, 1.6, 66*k, 'g'), up(box(5.8, 2.6, 0, 1.6, 1.6, 282*k, 'k'))]
def s_leave():
    return [flow((1.6, 3.2), (1.6, 4.7), (5.2, 4.7)), rack(5.3, .5, 3.1), cube(.6, .9, 2.1, 'w', 'vercel', INK, k=.58), up(box(2.9, 4.15, 0, 1.1, 1.1, .8, 'g')), cyl(6.7, 4.4, 0, .95, 1.8, 'k')]
def s_compare():
    c = [('vercel', 'w', INK), ('supabase', 'k', None), ('neon', 'w', '#0ba37f'), ('railway', 'k', '#fff'), ('render', 'w', INK)]; o = []
    for i, (n, cl, col) in enumerate(c):
        x, y = .55+(i % 3)*2.65, .6+(i//3)*2.9; o.append((x+y, up(cube(x, y, 1.55, cl, n, col, k=.6, both=False))))
    o.append((5.85+3.5, rack(5.85, 3.5, 2, w=1.5, d=1.5))); return [s for _, s in sorted(o, key=lambda t: t[0])]
def s_gate():
    post = lambda y: box(3.9, y, 0, .3, .3, 2.6, 'w')
    return [flow((2.7, 3), (5.3, 3)), post(1), box(3.9, 1, 2.6, .3, 4, .34, 'r'), up(cube(.8, 2.1, 1.8, 'k', EMBRA, '#fff', k=.55)), post(4.7), cyl(6.5, 3, 0, 1.1, 2.2, 'w') + check(6.5, 3, 2.2)]
def s_path():
    return [flow((1.6, 2.9), (1.6, 4.4), (3, 4.4)), flow((4.5, 4.4), (5.2, 4.4), (5.2, 1.7), (5.9, 1.7)), up(slab(1.4, .7, 2.1, 2.5, [('h', .6), ('l', 1), ('l', .7), ('b', 1)])), rack(6.2, .7, 3), cyl(3.7, 4.4, 0, .85, 1.5, 'w'), cube(5.9, 3.7, 1.7, 'k', EMBRA, '#fff', k=.55)]
def s_backfill():
    o = []
    for j in range(6):
        for i in range(5): o.append((i+j, box(.5+i*.85, .55+j*.85, 0, .62, .62, .5 if j*5+i < 21 else .18, 'k' if j*5+i < 21 else 'w', 1.1)))
    o = [s for _, s in sorted(o, key=lambda t: t[0])]
    ch = f'<path d="M0 1.7H2.6" stroke="#a1a1aa" stroke-width=".05"/><path d="M0 1.5L.4 1.42L.75 1.5L1.05 1.35L1.3 .25L1.6 1.3L1.9 .7L2.15 1.4L2.6 1.32" fill="none" stroke="{RED}" stroke-width=".11" stroke-linejoin="round"/>'
    return o + [up(slab(6.3, 1.7, 3.1, 3, [('h', .45), ('raw', ch)]))]

SCENES = {'supabase-self-host': s_selfhost, 'webhook-la-gi': s_webhook, 'postgresql-la-gi': s_postgresql, 'coolify-hay-dokploy': s_coolify, 'mcp-la-gi': s_mcp, 'postmortem-la-gi': s_postmortem, 'ai-sre-la-gi': s_aisre, 'vercel-la-gi': s_vercel, 'supabase-la-gi': s_supabase, 'deploy-la-gi': s_deploy,
          'backup-postgresql': s_backup, 'do-tre-viet-nam': s_latency, 'chuyen-khoi-vercel': s_leave, 'so-sanh': s_compare, 'deploy-with-postgres': s_gate, 'how-embra-works': s_path, 'backfill-8m': s_backfill}
def svg(slug, attrs=''):
    b = plate() + ''.join(SCENES[slug]()); b = re.sub(r'id="[^"]*"', '', b) if slug not in ('supabase-la-gi', 'so-sanh') else b.replace('paint', f'{slug}-paint')
    seen = []; b = re.sub(r'<defs>.*?</defs>', lambda m: '' if seen else (seen.append(1) or m.group(0)), b, flags=re.S)  # one gradient set per file
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" {attrs}>{b}</svg>'
if __name__ == '__main__':
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    for k in SCENES: s = svg(k); open(f'{out}/{k}.svg', 'w').write(s); print(k, len(s))
