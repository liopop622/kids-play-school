#!/usr/bin/env python3
"""큰 포즈(hosts/{w}-idle.webp) 전신에서 얼굴만 바꿔 {w}-happy.webp · {w}-think.webp 를 만든다 (크기·바닥선 idle 과 같음).
눈·입 자리를 둘레 바탕색으로 메우고(라플라스 채우기) 시트의 표정 컷을 본떠 3배 크기에서 다시 그린다.
쓰는 법: python3 production/art/faces-hosts.py  (cut-hosts.py 로 idle 을 다시 오린 뒤에도 실행)
"""
import pathlib
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage, sparse
from scipy.sparse.linalg import spsolve

HOSTS = pathlib.Path(__file__).resolve().parents[2] / 'next/art/hosts'
S = 3  # 그릴 때 확대 배수

INK, WHITE = (28, 27, 46), (255, 255, 255)
MOUTH, TONGUE = (146, 46, 30), (250, 136, 112)
CYAN = (138, 238, 255)


def ellipse_mask(shape, cx, cy, rx, ry, a=0):
    yy, xx = np.mgrid[0:shape[0], 0:shape[1]]
    t = np.radians(a)
    u = (xx - cx) * np.cos(t) + (yy - cy) * np.sin(t)
    v = -(xx - cx) * np.sin(t) + (yy - cy) * np.cos(t)
    return (u / rx) ** 2 + (v / ry) ** 2 <= 1


def color_mask(rgb, box, test, grow):
    x0, y0, x1, y1 = box
    r, g, b = (rgb[y0:y1, x0:x1, i].astype(int) for i in range(3))
    m = np.zeros(rgb.shape[:2], bool)
    m[y0:y1, x0:x1] = test(r, g, b)
    m = ndimage.binary_fill_holes(m)
    return ndimage.binary_dilation(m, iterations=grow)


def inpaint(rgb, mask, ok=None):
    """가린 곳을 둘레 색에서 이어지게 채움 (조화 함수). ok = 색을 가져와도 되는 픽셀(나머지 둘레는 무시)."""
    H, W = mask.shape
    ok = np.ones((H, W), bool) if ok is None else ok
    idx = -np.ones((H, W), int)
    ys, xs = np.nonzero(mask)
    n = len(ys)
    idx[ys, xs] = np.arange(n)
    rows, cols, vals = [], [], []
    diag, b = np.zeros(n), np.zeros((n, 3))
    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        yy, xx = ys + dy, xs + dx
        j = idx[yy, xx]
        inside = j >= 0
        edge = ~inside & ok[yy, xx]
        rows.append(np.arange(n)[inside]); cols.append(j[inside]); vals.append(-np.ones(inside.sum()))
        diag += inside | edge
        b[edge] += rgb[yy[edge], xx[edge]]
    rows.append(np.arange(n)); cols.append(np.arange(n)); vals.append(diag + 1e-9)
    A = sparse.csr_matrix((np.concatenate(vals), (np.concatenate(rows), np.concatenate(cols))), shape=(n, n))
    out = rgb.astype(float)
    sol = np.stack([spsolve(A, b[:, c]) for c in range(3)], 1)
    # 원화의 옅은 결을 흉내 낸 아주 약한 알갱이 (매끈한 딱지 자국 방지)
    sol += np.random.default_rng(7).normal(0, 0.7, (n, 1))
    out[ys, xs] = sol
    return np.clip(out, 0, 255).astype(np.uint8)


def pinkish(rgb):
    r, g, b = (rgb[..., i].astype(int) for i in range(3))
    return (r > 225) & (r - g > 22) & (g > 140)


def channels(rgb):
    return (rgb[..., i].astype(int) for i in range(3))


class Ink:
    """3배 크기 투명 층에 그린 뒤 줄여서 얹음."""
    def __init__(self, size):
        self.size = size
        self.im = Image.new('RGBA', (size[0] * S, size[1] * S))
        self.d = ImageDraw.Draw(self.im)

    def dot(self, x, y, r, c):
        self.d.ellipse([(x - r) * S, (y - r) * S, (x + r) * S, (y + r) * S], fill=c)

    def curve(self, p0, p1, p2, w, c, taper=0.7):
        for t in np.linspace(0, 1, 240):
            q = (1 - t) ** 2 * np.array(p0) + 2 * (1 - t) * t * np.array(p1) + t ** 2 * np.array(p2)
            self.dot(q[0], q[1], w / 2 * (taper + (1 - taper) * np.sin(np.pi * t)), c)

    def shape(self, pts, c):
        self.d.polygon([(x * S, y * S) for x, y in pts], fill=c)

    def ellipse(self, cx, cy, rx, ry, c, a=0):
        t = np.linspace(0, 2 * np.pi, 200)
        ca, sa = np.cos(np.radians(a)), np.sin(np.radians(a))
        x, y = rx * np.cos(t), ry * np.sin(t)
        self.shape(list(zip(cx + x * ca - y * sa, cy + x * sa + y * ca)), c)

    def onto(self, base):
        base.alpha_composite(self.im.resize(self.size, Image.LANCZOS))


def happy_eye(ink, cx, cy, w, h, t, a, c=INK):
    """웃는 눈 (∩ 모양). a = 얼굴 기울기(도)."""
    ca, sa = np.cos(np.radians(a)), np.sin(np.radians(a))
    p = lambda x, y: (cx + x * ca - y * sa, cy + x * sa + y * ca)
    ink.curve(p(-w / 2, h * 0.45), p(0, -h * 1.15), p(w / 2, h * 0.45), t, c, 0.72)


def o_mouth(ink, cx, cy, rx, ry, a=10):
    ink.ellipse(cx, cy, rx + 3, ry + 3, (112, 34, 26, 255), a)
    ink.ellipse(cx, cy, rx, ry, MOUTH, a)
    ink.ellipse(cx - ry * 0.08, cy + ry * 0.48, rx * 0.68, ry * 0.38, TONGUE, a)


def load(w):
    a = np.array(Image.open(HOSTS / f'{w}-idle.webp').convert('RGBA'))
    return a[..., :3].copy(), a[..., 3].copy()


def save(w, mood, rgb, alpha, ink):
    im = Image.fromarray(np.dstack([rgb, alpha]), 'RGBA')
    ink.onto(im)
    dst = HOSTS / f'{w}-{mood}.webp'
    im.save(dst, 'WEBP', quality=90, method=6, alpha_quality=95)
    print(dst.name, im.size, dst.stat().st_size // 1024, 'KB')


def red(r, g, b):  # 입 속(갈색·살구). 노란 차체(g 높음)는 빼기
    return (r - b > 45) & (g < 185)


def cartoon(w, eyes, mouth_box, o, splits=None):
    rgb, al = load(w)
    size = (al.shape[1], al.shape[0])
    # happy: 눈만 ∩ 로 (벌린 웃는 입은 그대로, 시트의 웃는 컷과 같음). 볼은 가리지 않음
    keep = ndimage.binary_opening(pinkish(rgb), iterations=2)
    r, g, b = channels(rgb)
    base = rgb
    for i, ((cx, cy, rx, ry, a), _) in enumerate(eyes):
        m = ellipse_mask(al.shape, cx, cy, rx, ry, a) & ~keep
        skin = ~((r + g + b) < 300)  # 눈동자·테두리 색은 가져오지 않음
        if splits is None:
            base = inpaint(base, m, skin & ~pinkish(rgb))
        else:  # 돌고래: 눈 자리를 파란 머리 / 흰 뺨 경계선으로 나눠 따로 메움
            (x0, y0), (x1, y1) = splits[i]
            yy, xx = np.mgrid[0:al.shape[0], 0:al.shape[1]]
            below = yy > y0 + (y1 - y0) * (xx - x0) / (x1 - x0)
            blue = (b - r > 70) & (b > 180) & (al > 250)
            white = (r > 200) & (g > 212) & (al > 250)
            hole = m
            base = inpaint(base, hole & ~below, blue & ~hole)
            base = inpaint(base, hole & below, white & ~hole)
            # 경계선 둘레만 흐려서 머리→뺨이 부드럽게 넘어가게
            yline = y0 + (y1 - y0) * (xx - x0) / (x1 - x0)
            t = np.clip(1 - np.abs(yy - yline) / 24, 0, 1) * ndimage.binary_erosion(hole, iterations=3)
            t = ndimage.gaussian_filter(t.astype(float), 3)[..., None]
            soft = np.stack([ndimage.gaussian_filter(base[..., c].astype(float), 9) for c in range(3)], 2)
            base = (base * (1 - t) + soft * t).astype(np.uint8)
    ink = Ink(size)
    for _, (cx, cy, ew, eh, t, a) in eyes:
        happy_eye(ink, cx, cy, ew, eh, t, a)
    save(w, 'happy', base, al, ink)
    # think: 눈(크고 동그란)은 그대로, 입만 놀란 O
    base = inpaint(rgb, color_mask(rgb, mouth_box, red, 7))
    ink = Ink(size)
    o_mouth(ink, *o)
    save(w, 'think', base, al, ink)


def robot():
    rgb, al = load('num')
    size = (al.shape[1], al.shape[0])
    lit = lambda r, g, b: (g > 110) & (b > 140) & (g - r > 25)
    pink = lambda r, g, b: (r > 80) & (r - b > 8)
    mouth = color_mask(rgb, (355, 335, 468, 418), pink, 7)
    eyes = color_mask(rgb, (250, 240, 390, 350), lit, 16) | color_mask(rgb, (452, 292, 590, 402), lit, 16)

    # think: 동그란 눈 + 동그란 입
    base = inpaint(rgb, eyes | mouth)
    ink = Ink(size)
    glow = Ink(size)
    for cx, cy, r in ((320, 296, 40), (518, 347, 38)):
        glow.ellipse(cx, cy, r + 9, r + 11, (60, 200, 255, 90))
        ink.ellipse(cx, cy, r, r * 1.06, CYAN, 12)
        ink.ellipse(cx, cy, r * 0.56, r * 0.62, (33, 36, 56, 255), 12)
        ink.dot(cx + 3, cy - 5, r * 0.2, (215, 250, 255, 255))
    ink.ellipse(410, 384, 24, 28, (186, 96, 110, 255), 12)
    ink.ellipse(409, 391, 17, 17, (246, 166, 168, 255), 12)
    # 눈 빛번짐은 화면 위에 먼저
    g = glow.im.resize(size, Image.LANCZOS).filter(ImageFilter.GaussianBlur(9))
    b = Image.fromarray(np.dstack([base, al]), 'RGBA')
    b.alpha_composite(g)
    save('num', 'think', np.array(b)[..., :3], al, ink)

    # happy: 웃는 눈은 그대로, 더 크게 웃는 입 + 볼 + 반짝 선
    base = inpaint(rgb, mouth)
    ink = Ink(size)
    ink.shape([(360, 352), (385, 364), (415, 373), (462, 376), (456, 401), (437, 420), (412, 424), (385, 414), (368, 390)], (186, 96, 110, 255))
    ink.ellipse(411, 405, 29, 17, (248, 168, 170, 255), 12)
    for cx, cy in ((282, 362), (548, 424)):
        ink.ellipse(cx, cy, 24, 14, (255, 140, 172, 215), 14)
    for p0, p1 in (((118, 196), (72, 176)), ((138, 150), (108, 106)), ((184, 122), (176, 74))):
        ink.curve(p0, ((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2), p1, 17, (255, 198, 40, 255), 0.75)
    save('num', 'happy', base, al, ink)


cartoon('ko', [((430, 322, 60, 80, 6), (430, 326, 100, 50, 25, 12)),
               ((731, 388, 52, 77, 6), (728, 390, 82, 46, 23, 12))],
        (495, 340, 668, 492), (578, 418, 37, 47, 10))
cartoon('en', [((431, 266, 98, 112, 10), (432, 274, 128, 62, 29, 16)),
               ((747, 354, 58, 96, 6), (744, 354, 70, 48, 24, 16))],
        (488, 340, 690, 512), (590, 420, 42, 50, 14),
        splits=[((335, 298), (525, 338)), ((695, 388), (805, 424))])
robot()
