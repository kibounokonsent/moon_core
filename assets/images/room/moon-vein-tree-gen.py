# 月脈樹（第4版）— 資料集の記事にそって描く
#   ・白銀色の幹と、半透明の葉。月光を受けると樹全体が淡い銀色に光る
#   ・幹の中の「光を伝える繊維」が受けた光を樹全体へ伝える → 幹から枝先へ走る光の筋（月脈）
#   ・夜の森で「巨大な光の影」として遠くからも見える
# 半透明の葉：一枚ずつ薄く塗り、重なるほど明るくなる。葉脈とふちが光る（逆光の葉の見え方）。
# 樹冠：参考画像どおり、真ん中がいちばん高いなめらかなドーム。下の縁は外側ほど垂れる。
# 葉は緑ではなく、透き通った繊維。昼は空の色を、夜は月の色を強く映す。
#   → 葉は色のない層（白の濃淡と透明度だけ）として書き出し、ページ側でそのときの空・月の色に染める。
# 書き出す画像：
#   moon-vein-wood-day / -night … 幹・枝・根（白銀色）と月脈（夜は強く光る）
#   moon-vein-leaf               … 透き通る葉（色なし）
#   moon-vein-leaf-glow          … 葉の光のにじみ（夜用、色なし）
import math, random, sys
import cairocffi as cairo
from PIL import Image, ImageFilter

W, H = 1800, 1100
BX, BY = 900, 1000
FORK = 690
CTOP, CHW = 120, 820          # 樹冠のてっぺんの高さ、半分の幅

def hexrgb(h): return tuple(int(h[i:i + 2], 16) / 255 for i in (1, 3, 5))
def mix(a, b, t): return tuple(a[i] + (b[i] - a[i]) * max(0, min(1, t)) for i in range(3))

def crown_top(x):
    t = (x - BX) / CHW
    if abs(t) >= 1: return None
    return 640 - (640 - CTOP) * (1 - t * t) ** .5        # 真ん中がいちばん高いドーム

def crown_bot(x):
    t = (x - BX) / CHW
    return 600 + 150 * t * t                              # 中心は上がり、外側ほど垂れる

PAL = {
  'day':   dict(bark=hexrgb('#f1f3f6'), barkD=hexrgb('#a7b0bc'), crease=hexrgb('#7d8794'),
                leaf=hexrgb('#ffffff'), leafD=hexrgb('#b8bcc4'), rim=hexrgb('#ffffff'), vein=hexrgb('#f4fbff'), veinA=.3),
  'night': dict(bark=hexrgb('#e2eaff'), barkD=hexrgb('#6f7ca6'), crease=hexrgb('#46507c'),
                leaf=hexrgb('#ffffff'), leafD=hexrgb('#b8bcc4'), rim=hexrgb('#ffffff'), vein=hexrgb('#f6f2e4'), veinA=.95),
}

def build(R):
    segs = []
    def grow(x, y, ang, ln, w, depth):
        bend = (R.random() - .5) * .35
        x2, y2 = x + math.cos(ang) * ln, y + math.sin(ang) * ln
        x2 = max(BX - CHW * .9, min(BX + CHW * .9, x2))          # 枝先は樹冠の中に収める
        tp = crown_top(x2)
        if tp is not None and y2 < tp + 40: y2 = tp + 40 + R.random() * 30
        if y2 > crown_bot(x2) - 10: y2 = crown_bot(x2) - 10 - R.random() * 20
        cx, cy = x + math.cos(ang + bend) * ln * .5, y + math.sin(ang + bend) * ln * .5
        segs.append((x, y, cx, cy, x2, y2, w, depth))
        if depth == 0: return
        n = 3 if depth >= 3 else 2
        for i in range(n):
            a = ang + (i - (n - 1) / 2) * (.42 + R.random() * .2) + (R.random() - .5) * .15
            a = a * .88 + (-math.pi / 2) * .12
            a = max(-math.pi + .05, min(-.05, a))
            grow(x2, y2, a, ln * (.72 + R.random() * .1), w * .62, depth - 1)
    for deg, ln, w in [(-168, 200, 52), (-152, 200, 58), (-134, 185, 60), (-114, 170, 56), (-92, 165, 52),
                       (-70, 170, 56), (-48, 185, 60), (-30, 200, 58), (-12, 200, 52)]:
        a = math.radians(deg + (R.random() - .5) * 5)
        grow(BX + math.cos(a) * 80, FORK - 14 - abs(math.sin(a)) * 18, a, ln, w, 5)
    return segs

def leaf(ctx, x, y, ang, L, Wd):
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang)
    ctx.new_path(); ctx.move_to(0, 0); ctx.curve_to(L * .3, -Wd, L * .72, -Wd * .9, L, 0); ctx.curve_to(L * .72, Wd * .9, L * .3, Wd, 0, 0)
    ctx.restore()

def render(mode, out_png):
    P = PAL[mode]; night = mode == 'night'
    R = random.Random(31)
    segs = build(R)
    surf = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H)
    ctx = cairo.Context(surf); ctx.set_line_cap(cairo.LINE_CAP_ROUND)

    # 根（板根）
    for (dx, ln, w0) in [(-1, 520, 50), (-1, 360, 42), (-1, 230, 34), (-.45, 160, 30), (1, 530, 50), (1, 370, 42), (1, 240, 34), (.5, 170, 30), (-.1, 100, 26), (.15, 110, 26)]:
        pts = []
        for k in range(15):
            t = k / 14
            x = BX + dx * (70 + ln * t); y = BY - 50 * (1 - t) ** 2 + 26 * t + 5 * math.sin(t * 7 + dx * 3)
            pts.append((x, y, w0 * (1 - t * .85)))
        ctx.new_path()
        for i, (x, y, w) in enumerate(pts): (ctx.move_to if i == 0 else ctx.line_to)(x, y - w / 2)
        for (x, y, w) in reversed(pts): ctx.line_to(x, y + w / 3)
        ctx.close_path(); ctx.set_source_rgb(*P['barkD']); ctx.fill()
        ctx.new_path()
        for i, (x, y, w) in enumerate(pts): (ctx.move_to if i == 0 else ctx.line_to)(x, y - w / 2 + 2)
        ctx.set_source_rgba(*P['bark'], .9); ctx.set_line_width(4); ctx.stroke()
    # 幹（白銀色。中ほどがくびれ、上で太枝へ広がる）
    def trunk():
        ctx.new_path(); ctx.move_to(BX - 250, BY + 6)
        ctx.curve_to(BX - 130, BY - 40, BX - 80, BY - 130, BX - 88, BY - 210)
        ctx.curve_to(BX - 96, FORK + 70, BX - 160, FORK + 20, BX - 215, FORK - 8)
        ctx.curve_to(BX - 130, FORK - 46, BX + 130, FORK - 46, BX + 215, FORK - 8)
        ctx.curve_to(BX + 160, FORK + 20, BX + 96, FORK + 70, BX + 90, BY - 210)
        ctx.curve_to(BX + 82, BY - 130, BX + 130, BY - 40, BX + 255, BY + 6); ctx.close_path()
    trunk(); ctx.set_source_rgb(*P['barkD']); ctx.fill()
    g = cairo.LinearGradient(BX - 220, 0, BX + 220, 0)
    g.add_color_stop_rgba(0, *P['bark'], 0); g.add_color_stop_rgba(.5, *P['bark'], .95); g.add_color_stop_rgba(.8, *P['bark'], .4); g.add_color_stop_rgba(1, *P['bark'], 0)
    trunk(); ctx.set_source(g); ctx.fill()
    ctx.set_source_rgba(*P['crease'], .45); ctx.set_line_width(2.2)
    trunk_lines = []
    for i in range(26):
        t = i / 25
        xb = BX - 220 + t * 440; xm = BX - 80 + t * 160 + R.uniform(-6, 6); xt = BX - 190 + t * 380
        trunk_lines.append((xb, xm, xt))
        ctx.move_to(xb, BY + 2); ctx.curve_to(xm + R.uniform(-20, 20), BY - 90, xm + (t - .5) * 30, BY - 240, xm, FORK + 60)
        ctx.curve_to(xm, FORK + 30, xt, FORK + 10, xt, FORK - 10); ctx.stroke()

    # 枝（白銀色）
    for (x1, y1, cx, cy, x2, y2, w, d) in sorted(segs, key=lambda s: -s[6]):
        ctx.move_to(x1, y1); ctx.curve_to(cx, cy, cx, cy, x2, y2)
        ctx.set_source_rgb(*P['barkD']); ctx.set_line_width(max(1, w)); ctx.stroke()
        if w > 6:
            ctx.move_to(x1 - w * .12, y1 - w * .12); ctx.curve_to(cx - w * .12, cy - w * .12, cx - w * .12, cy - w * .12, x2 - w * .12, y2 - w * .12)
            ctx.set_source_rgba(*P['bark'], .75); ctx.set_line_width(w * .4); ctx.stroke()

    # 月脈：幹と枝の中を通る、光を伝える繊維（幹から枝先へ走る光の筋）
    def veins(alpha_mul):
        ctx.set_source_rgba(*P['vein'], P['veinA'] * alpha_mul)
        for (xb, xm, xt) in trunk_lines[::2]:
            ctx.set_line_width(1.4)
            ctx.move_to(xb * .3 + xm * .7, BY - 20); ctx.curve_to(xm, BY - 200, xm, FORK + 60, xt, FORK - 10); ctx.stroke()
        for (x1, y1, cx, cy, x2, y2, w, d) in segs:
            k = 2 if w > 14 else 1
            for j in range(k):
                off = (j - (k - 1) / 2) * w * .25
                ctx.set_line_width(max(.6, w * .07))
                ctx.move_to(x1 + off, y1); ctx.curve_to(cx + off, cy, cx + off, cy, x2, y2); ctx.stroke()
    veins(1)
    surf.write_to_png(out_png.replace('.png', '-wood.png'))
    if mode == 'night': return
    # ここから葉の層（色なし）
    surf = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H)
    ctx = cairo.Context(surf); ctx.set_line_cap(cairo.LINE_CAP_ROUND)

    # 半透明の葉：一枚ずつ薄く重ねる。樹冠のドームに沿って塊を置き、ふちほど密に
    centers = []
    for _ in range(240):
        x = BX + (R.random() * 2 - 1) * CHW * .97
        tp, bt = crown_top(x), crown_bot(x)
        if tp is None or bt <= tp: continue
        u = R.random() ** .55   # 外側（上の縁）ほど多い
        y = bt - (bt - tp) * u
        centers.append((x, y, R.uniform(38, 70)))
    leaves = []
    for (cx, cy, r) in centers:
        for _ in range(125):
            x, y = R.gauss(cx, r * .55), R.gauss(cy, r * .4)
            tp, bt = crown_top(x), crown_bot(x)
            if tp is None or y < tp - 8 or y > bt + 26: continue
            leaves.append((x, y))
    R.shuffle(leaves)
    for (x, y) in leaves:
        tp, bt = crown_top(x) or CTOP, crown_bot(x)
        v = max(0, min(1, (y - tp) / max(1, bt - tp)))   # 0＝上の縁、1＝下
        a_ = R.uniform(0, math.pi * 2); L = R.uniform(12, 22); Wd = L * R.uniform(.22, .32)
        col = mix(P['leaf'], P['leafD'], v * .85 + R.uniform(-.12, .12))
        leaf(ctx, x, y, a_, L, Wd)
        ctx.set_source_rgba(*col, .17 + .14 * (1 - v)); ctx.fill_preserve()
        ctx.set_source_rgba(*P['rim'], .2 * (1.2 - v)); ctx.set_line_width(.6); ctx.stroke()
        # 葉脈（光が通ると光る）
        if R.random() < .35:
            ctx.save(); ctx.translate(x, y); ctx.rotate(a_)
            ctx.move_to(L * .08, 0); ctx.line_to(L * .9, 0)
            ctx.restore(); ctx.set_source_rgba(1, 1, 1, .5 * (1.1 - v)); ctx.set_line_width(.5); ctx.stroke()
    # 上の縁を光らせる（逆光で、光の当たる面だけ）
    ctx.set_line_width(3)
    for i in range(160):
        x = BX + (i / 159 * 2 - 1) * CHW * .96
        tp = crown_top(x)
        if tp is None: continue
        ctx.arc(x + R.uniform(-6, 6), tp + R.uniform(0, 16), R.uniform(10, 22), 0, 6.3)
        ctx.set_source_rgba(1, 1, 1, .07); ctx.fill()
    # 下の縁から垂れる光の筋
    for _ in range(380):
        x = BX + R.uniform(-.95, .95) * CHW
        y = crown_bot(x) + R.uniform(-10, 18); ln = R.uniform(20, 180) * (1 - abs(x - BX) / CHW * .4)
        g2 = cairo.LinearGradient(0, y, 0, y + ln); g2.add_color_stop_rgba(0, 1, 1, 1, .7); g2.add_color_stop_rgba(1, 1, 1, 1, 0)
        ctx.rectangle(x, y, R.uniform(.6, 1.2), ln); ctx.set_source(g2); ctx.fill()
        if R.random() < .35: ctx.arc(x + .5, y + ln * R.uniform(.4, 1), 1.3, 0, 6.3); ctx.set_source_rgba(1, 1, 1, .9); ctx.fill()
    # きらめき
    for _ in range(1800):
        x, y = R.choice(leaves)
        ctx.arc(x + R.uniform(-4, 4), y + R.uniform(-3, 3), R.uniform(.5, 1.4), 0, 6.3); ctx.set_source_rgba(1, 1, 1, R.uniform(.3, .95)); ctx.fill()
    leaf_png = out_png.replace('.png', '-leaf.png')
    surf.write_to_png(leaf_png)
    im = Image.open(leaf_png).convert('RGBA')
    im.filter(ImageFilter.GaussianBlur(14)).save(out_png.replace('.png', '-leafglow.png'))

render('night', '/home/claude/mvt/mvt4-night.png')
render('day', '/home/claude/mvt/mvt4-day.png')
print('ok')
