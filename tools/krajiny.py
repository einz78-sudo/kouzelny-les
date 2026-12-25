"""Připraví krajiny a pokoje z obrázků z Gemini pro hru: ořez, velikost, prolnutí míst na Paloučku, maska stěn na tapety.
Použití: python3 tools/krajiny.py <gemini-obrazky> <cíl, obvykle img/les>"""
import os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd

G, OUT = sys.argv[1:3]; os.makedirs(OUT, exist_ok=True)
load = lambda n: Image.open(f'{G}/{n}.jpg').convert('RGB')
def save(im, n, q=78):
    f = f'{OUT}/{n}.webp'; im.save(f, quality=q, method=6); print(n, im.size, os.path.getsize(f) // 1024, 'kB')
def fit(im, w, h, fx=.5, fy=.5):  # vyplní w × h, fx a fy říkají, která část zůstane
    k = max(w / im.width, h / im.height); cw, ch = w / k, h / k; x, y = max(0, (im.width - cw) * fx), max(0, (im.height - ch) * fy)
    return im.resize((w, h), Image.LANCZOS, box=(x, y, min(im.width, x + cw), min(im.height, y + ch)))

def crisp(im): return im.filter(ImageFilter.UnsharpMask(1.6, 70, 2))  # zimní podklady jsou jen v poloviční velikosti, po zvětšení se dokreslí hrany
def nosmoke(im, x0, y0, x1, y1):  # kouř z komína pryč: obloha se dopočítá z okraje výřezu, zrnitost papíru se vezme z nebe vedle
    a = np.asarray(im).astype(np.float32).copy(); r = a[y0:y1, x0:x1]; h, w = r.shape[:2]; m = np.zeros((h, w), bool); m[1:-1, 1:-1] = True
    f = r.copy(); f[m] = np.concatenate([r[0], r[:, 0], r[:, -1]]).mean(0)
    for _ in range(4000): f[1:-1, 1:-1] = (f[:-2, 1:-1] + f[2:, 1:-1] + f[1:-1, :-2] + f[1:-1, 2:]) / 4
    far = a[y0:y1, x0 - w:x0]; f += far - np.dstack([nd.gaussian_filter(far[..., c], 4) for c in range(3)]); a[y0:y1, x0:x1][m] = f[m]
    return Image.fromarray(a.clip(0, 255).astype(np.uint8))

save(fit(load('mapa-podzim'), 2000, 1250), 'mapa-podzim')
save(crisp(fit(load('mapa-zima'), 2000, 1250)), 'mapa-zima')
for n, fx in (('library', 1), ('mill', 1), ('bridge', .5)):
    im = load(f'misto-{n}')
    if n == 'mill': # kouř pryč a k mlýnu kolo
        im = nosmoke(im, 1045, 70, 1205, 191)
        k = Image.open(f'{OUT}/../veci/kolo.webp').resize((150, 150), Image.LANCZOS); im.paste(k, (735, 420), k)
    save(crisp(fit(im, 1600, 1067)), n, 74); save(crisp(fit(im, 900, 1295, fx)), f'{n}-vyska', 74)
save(crisp(fit(load('pokoj-srub'), 1600, 1024)), 'pokoj-srub', 78)
save(crisp(fit(load('mapa-jaro'), 2000, 1250)), 'mapa-jaro')
for n in ('castle', 'tower', 'market'):
    im = load(f'misto-{n}'); save(crisp(fit(im, 1600, 1067)), n, 74); save(crisp(fit(im, 900, 1295, 1)), f'{n}-vyska', 74)
# Karavan: modrá okna jsou díry, za nimi jede krajina. Krajina je pás, jehož konec plynule přechází v začátek.
im = crisp(fit(load('pokoj-karavan'), 1600, 1024)); a = np.asarray(im).astype(int); r, g, b = a[..., 0], a[..., 1], a[..., 2]
m = (b > 205) & (b - r > 25) & (g > r + 8); lab, n = nd.label(nd.binary_opening(m, iterations=2)); size = nd.sum(m, lab, range(1, n + 1))
m = nd.binary_dilation(nd.binary_fill_holes(np.isin(lab, [i + 1 for i, s in enumerate(size) if s > 20000])), iterations=3)
im.putalpha(Image.fromarray(((~m) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1))); save(im, 'pokoj-karavan', 80)
im = load('karavan-krajina').crop((0, 0, 1493, 600)); over = 200; w = im.width - over; t = np.linspace(0, 1, over)[None, :, None]; t = t * t * (3 - 2 * t)
a = np.asarray(im).astype(np.float32); a[:, :over] = a[:, w:] * (1 - t) + a[:, :over] * t; save(Image.fromarray(a[:, :w].round().astype(np.uint8)), 'karavan-krajina', 76)
save(crisp(fit(load('pokoj-tabor'), 1600, 1024)), 'pokoj-tabor', 78)
for n in ('reading', 'writing', 'math'):  # pozadí úkolů na šířku a na výšku (na výšku je vidět domek vpravo)
    im = load(f'misto-{n}'); save(fit(im, 1600, 1067), n, 74); save(fit(im, 900, 1295, 1), f'{n}-vyska', 74)
# Palouček: šířky míst jsou v MEADOW (js/scenes.js), každé kromě prvního přesahuje o 130 doleva a prolne se
H = 860
for k, (n, w, fy) in enumerate([('stran', 1200, .8), ('louka', 1500, .8), ('rybnik', 1150, .7), ('lesik', 1400, .8), ('zima', 950, .7)]):
    over = 130 if k else 0; im = fit(load(f'paloucek-{n}'), round((w + over) * H / 640), H, .5, fy)
    if over:
        o = round(over * H / 640); t = np.linspace(0, 1, o); a = np.full((H, im.width), 255, np.uint8); a[:, :o] = (t * t * (3 - 2 * t) * 255).astype(np.uint8); im.putalpha(Image.fromarray(a))
    save(im, f'paloucek-{n}', 74)
# Domeček: pokoj 1000 × 640 a maska stěn, na kterou se kreslí tapeta
im = fit(load('pokoj-domecek'), 1600, 1024)
# Stůl pryč, ať je v pokoji vzduch: místo něj zrcadlená zeď a podlaha zleva od komody
mm = Image.new('L', (354, 256), 0); ImageDraw.Draw(mm).rectangle([14, 8, 354, 244], fill=255); mm = mm.filter(ImageFilter.GaussianBlur(5)); mm.paste(255, (340, 12, 354, 240))
im.paste(im.crop((338, 640, 560, 896)).transpose(Image.FLIP_LEFT_RIGHT).resize((354, 256), Image.LANCZOS), (1030, 640), mm)
line = Image.new('RGBA', im.size); ImageDraw.Draw(line).line([(1350, 640), (1350, 786)], fill=(140, 98, 62, 190), width=2); im.paste(line, (0, 0), line)
save(im, 'pokoj-domecek', 80)
a = np.asarray(im.filter(ImageFilter.GaussianBlur(1))).astype(int); r, g, b = a[..., 0], a[..., 1], a[..., 2]
area = Image.new('L', im.size); d = ImageDraw.Draw(area); p = lambda x, y: (x * .8, y * .8 - 21)
d.polygon([p(-5, 62), p(312, 240), p(1688, 240), p(2005, 62), p(2005, 1175), p(1688, 1010), p(312, 1010), p(-5, 1172)], fill=255)
d.rectangle([608, 262, 996, 606], fill=0); d.rectangle([628, 627, 974, 652], fill=0)  # okno a deska komody
m = (r > 178) & (g > 158) & (b > 122) & (r - b < 84) & (np.asarray(area) > 0)
lab, n = nd.label(nd.binary_opening(m, iterations=2)); size = nd.sum(m, lab, range(1, n + 1)); m = np.isin(lab, [i + 1 for i, s in enumerate(size) if s > 2500])
m = nd.binary_dilation(nd.binary_closing(m, iterations=2), iterations=2) & (np.asarray(area) > 0)
soft = Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2)); w = Image.new('RGBA', im.size, 'white'); w.putalpha(soft); save(w, 'pokoj-domecek-steny', 60)
