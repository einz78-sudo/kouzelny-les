"""Vystřihne z obrázku pavího ocasu (gemini-obrazky/hudba-ocas.jpg) osm kamenů xylofonu a dřevěný střed.
Použití: python3 tools/xylofon.py <gemini-obrazky> <cíl, obvykle img/hudba>
Kameny vyjdou postavené na výšku, ozdobou nahoru, všechny stejně velké. Délku podle výšky tónu jim dává hra (js/xylophone.js).
Kámen 0 je bez barvy, pro lekce, ve kterých se kameny poznávají jen podle zvuku."""
import os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd

G, OUT = sys.argv[1:3]
TAKE = [0, 2, 3, 5, 6, 7, 9, 10]  # které z jedenácti kamenů zleva: sousední barvy se musí dobře rozlišit
HUB = (624, 742)  # střed, kolem kterého se kameny rozbíhají
SIZE = (150, 690); LONG = 398; INNER = 116  # výřez kamene, délka od špičky a poloměr, pod kterým už je střed

os.makedirs(OUT, exist_ok=True)
im = Image.open(f'{G}/hudba-ocas.jpg').convert('RGB'); a = np.asarray(im).astype(np.float32); H, W = a.shape[:2]
bg = np.median(a[:20].reshape(-1, 3), 0); paper = np.abs(a - bg).max(2) < 24
lab, _ = nd.label(paper); edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
solid = ~np.isin(lab, list(edge)); solid = nd.binary_opening(solid, iterations=2)
yy, xx = np.mgrid[:H, :W]; r = np.hypot(xx - HUB[0], yy - HUB[1]); ang = np.degrees(np.arctan2(xx - HUB[0], HUB[1] - yy))
ring = solid & (r > 250) & (r < 440); parts, n = nd.label(nd.binary_erosion(ring, iterations=2)); found = []
for i in range(1, n + 1):
    m = parts == i
    if m.sum() > 3000: found.append((ang[m].min(), ang[m].max()))
found.sort(); print(len(found), 'kamenů', [(round(p), round(q)) for p, q in found]); assert len(found) == 11
BIG = 2
for k, i in enumerate(TAKE):
    lo = (found[i - 1][1] + found[i][0]) / 2 if i else found[0][0] - 6; hi = (found[i][1] + found[i + 1][0]) / 2 if i < 10 else found[10][1] + 6
    m = solid & (ang > lo) & (ang < hi) & (r > INNER); l2, c = nd.label(m); m = l2 == np.argmax(np.bincount(l2.ravel())[1:]) + 1
    soft = nd.gaussian_filter(m.astype(np.float32), 0.8) ** 1.3
    mid = np.radians((found[i][0] + found[i][1]) / 2); w, h = SIZE
    # postavit na výšku: nový bod (x, y) se hledá v otočeném obrázku
    oy, ox = np.mgrid[:h * BIG, :w * BIG] / BIG; dx = ox - w / 2; dy = oy - h  # vůči středu dole
    sx = HUB[0] + dx * np.cos(mid) - dy * np.sin(mid); sy = HUB[1] + dx * np.sin(mid) + dy * np.cos(mid)
    rgb = np.dstack([nd.map_coordinates(a[..., q], [sy, sx], order=1, mode='nearest') for q in range(3)]); al = nd.map_coordinates(soft, [sy, sx], order=1)
    out = Image.fromarray(np.dstack([rgb, al * 255]).clip(0, 255).astype(np.uint8), 'RGBA').resize((w, h), Image.LANCZOS)
    x0, top, x1, _ = out.getbbox(); left = (x0 + x1) // 2 - 62; out = out.crop((left, top, left + 124, top + LONG))
    out.save(f'{OUT}/kamen-{k + 1}.webp', quality=88, method=6); print(k + 1, out.getbbox())
    if k == 4:
        p = np.asarray(out).astype(np.float32); g = p[..., :3].mean(2, keepdims=True); g = (g - 150) * 0.75 + 190; wood = np.clip(g * np.array([1.04, .93, .76]), 0, 255)
        Image.fromarray(np.dstack([wood, p[..., 3:]]).astype(np.uint8), 'RGBA').save(f'{OUT}/kamen-0.webp', quality=88, method=6)
m = solid & (r < 105); al = nd.gaussian_filter(m.astype(np.float32), 0.8); x0, y0 = HUB[0] - 116, HUB[1] - 116
Image.fromarray(np.dstack([a, al * 255]).astype(np.uint8)[y0:HUB[1] + 24, x0:HUB[0] + 116], 'RGBA').save(f'{OUT}/stred.webp', quality=88, method=6)
