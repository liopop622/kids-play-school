#!/usr/bin/env python3
"""캐릭터 시트(next/art/ref/character-sheet.png)에서 주인공 컷을 오려 next/art/hosts/*.webp 로 저장.
바깥과 이어진 흰색만 지우고(흰 장갑·흰 배는 남김), 가장자리를 1px 안쪽에서 부드럽게 한 뒤 흰 테를 뺀다.
시트의 바닥 그림자도 지운다(그림자는 SVG 타원으로 다시 그림). 쓰는 법: python3 production/art/cut-hosts.py
"""
import pathlib, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage

ROOT = pathlib.Path(__file__).resolve().parents[2]
SHEET = ROOT / 'next/art/ref/character-sheet.png'
OUT = ROOT / 'next/art/hosts'

# 이름: (상자 x0,y0,x1,y1, 확대 배수, 빼는 사각형들(시트 좌표), 가장 큰 덩어리만?)
CUTS = {
    'ko-idle':   ((0, 100, 500, 625), 2, [(0, 0, 135, 140), (125, 0, 425, 136)], True),
    'ko-happy':  ((5, 650, 190, 805), 4, [], True),
    'ko-think':  ((190, 650, 355, 805), 4, [], True),
    'en-idle':   ((535, 130, 1010, 630), 2, [], False),
    'en-happy':  ((545, 645, 700, 815), 4, [], True),
    'en-think':  ((700, 645, 852, 815), 4, [], True),
    'num-idle':  ((1070, 118, 1450, 625), 2, [(1070, 0, 1190, 140)], True),
    'num-happy': ((1045, 645, 1200, 815), 4, [], True),
    'num-think': ((1208, 645, 1358, 815), 4, [], True),
}

# 이 시트 y 아래에서만 옅은 그림자를 지움 (위쪽의 흰 부분은 건드리지 않음)
SHADOW_Y = {'ko-idle': 560, 'en-idle': 588, 'num-idle': 593}

# 로봇 머리 윤곽 (시트를 (1125, 150)에서 4배로 본 좌표)
HEAD = [(345, 182), (430, 152), (540, 140), (650, 150), (760, 172), (860, 205), (950, 248), (1035, 300), (1095, 365), (1140, 450), (1152, 540),
        (1145, 700), (1100, 795), (1035, 865), (940, 908), (800, 914), (650, 895), (500, 865), (355, 815), (248, 735), (170, 615), (162, 520), (185, 420), (248, 300)]

def cut(name, box, k, holes, biggest):
    im = Image.open(SHEET).convert('RGB').crop(box)
    im = im.resize((im.width * k, im.height * k), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.2, 60, 2))
    a = np.asarray(im).astype(np.float32)
    mn, mx = a.min(2), a.max(2)
    H, W = mn.shape

    def flood(cand):
        lab, _ = ndimage.label(cand)
        edge = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
        return np.isin(lab, edge[edge > 0])

    white = mn >= (248 if name.startswith('num') else 246)
    for (x0, y0, x1, y1) in holes:  # 제목 카드·강조 표시 자리는 배경으로
        ys, ye = max(0, (y0 - box[1]) * k), max(0, (y1 - box[1]) * k)
        xs, xe = max(0, (x0 - box[0]) * k), max(0, (x1 - box[0]) * k)
        white[ys:ye, xs:xe] = True
    # 흰 몸(머리·장갑) 안으로 좁은 틈을 타고 새지 않게: 가늘어진 흰 영역에서 채운 뒤 다시 흰 범위 안에서만 넓힘
    bg = flood(ndimage.binary_opening(white, iterations=k, border_value=1))
    bg = ndimage.binary_dilation(bg, iterations=k + 1, mask=white)
    # 바닥 그림자: 아래쪽에서 배경과 이어진 옅은 무채·보랏빛 픽셀까지 넓힘 (노랑·파랑 몸은 채도가 높아 남음)
    low = np.zeros_like(bg)
    if name in SHADOW_Y:
        low[(SHADOW_Y[name] - box[1]) * k:] = True
    soft = low & (mn >= 188) & (mx - mn <= (70 if name == 'en-idle' else 34))
    if name.startswith('en-'):
        soft &= ~((a[..., 2] - a[..., 0] > 60))  # 물방울·지느러미는 남김
    bg = flood(bg | soft)
    fg = ~bg
    if name == 'ko-idle':  # 범퍼 아래, 바퀴 사이에 갇힌 흰 바닥
        yy, xx = np.mgrid[0:H, 0:W]
        sx, sy = xx / k + box[0], yy / k + box[1]
        fg &= ~((sx > 95) & (sx < 340) & (sy > 495) & (mn >= 188) & (mx - mn <= 34))
    if name == 'num-idle':  # 흰 머리는 윤곽 다각형 안쪽을 통째로 남김
        poly = Image.new('L', (W, H), 0)
        ImageDraw.Draw(poly).polygon([((1125 + x / 4 - box[0]) * k, (150 + y / 4 - box[1]) * k) for x, y in HEAD], fill=255)
        fg |= np.asarray(poly) > 0
    for (x0, y0, x1, y1) in holes:
        fg[max(0, (y0 - box[1]) * k):max(0, (y1 - box[1]) * k), max(0, (x0 - box[0]) * k):max(0, (x1 - box[0]) * k)] = False
    if name == 'num-idle':  # 안테나 뒤에 걸친 제목 카드 제거 (안테나 공만 남김)
        yy, xx = np.mgrid[0:H, 0:W]
        sx, sy = xx / k + box[0], yy / k + box[1]
        fg &= ~((sy < 140) & ((sx - 1326) ** 2 + (sy - 144) ** 2 > 24 ** 2))
    fg = ndimage.binary_opening(fg, iterations=1)
    lab, n = ndimage.label(fg)
    sizes = ndimage.sum(np.ones_like(mn), lab, range(1, n + 1))
    if biggest:
        fg = lab == (1 + int(np.argmax(sizes)))
    else:  # 돌고래: 물방울은 남기고 위쪽 제목 카드 조각만 뺌
        keep = []
        for i, sl in enumerate(ndimage.find_objects(lab)):
            top = sl[0].start / H
            if sizes[i] > 60 * k * k and not (top < 0.02):
                keep.append(i + 1)
        fg = np.isin(lab, keep)
    smooth = ndimage.median_filter(fg.astype(np.uint8), size=2 * k + 3) > 0  # 톱니 모양 가장자리 정리
    hard = ndimage.binary_erosion(smooth, iterations=max(1, k // 2))
    alpha = ndimage.gaussian_filter(hard.astype(np.float32), 0.45 * k)
    alpha = np.clip((alpha - 0.08) / 0.84, 0, 1)
    # 가장자리 흰 테 빼기: 흰 바탕에 섞인 색을 되돌림
    al = np.clip(alpha, 0.35, 1)[..., None]
    rgb = np.where(alpha[..., None] < 0.999, np.clip((a - 255 * (1 - al)) / al * 0.5 + a * 0.5, 0, 255), a)
    out = Image.fromarray(np.dstack([rgb, alpha * 255]).astype(np.uint8), 'RGBA')
    out = out.crop(out.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox())
    dst = OUT / f'{name}.webp'
    out.save(dst, 'WEBP', quality=90, method=6, alpha_quality=95)
    print(name, out.size, dst.stat().st_size // 1024, 'KB')

for n, c in CUTS.items():
    cut(n, *c)
