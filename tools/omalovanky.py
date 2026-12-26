"""Omalovánky s postavičkami: z barevných předloh udělá čisté obrysy na papír 2048 × 1536.
Spuštění z kořene repozitáře: python3 tools/omalovanky.py <složka s předlohami *-predloha.jpg a hudba.jpg> [strazci]
S druhým slovem strazci udělá jen Hraníka a strážce lesa (ti jsou v img/straznici).
Obrysy = místa tmavší než jejich nejbližší okolí uvnitř postavičky, takže vyjdou i u černé Posypky."""
import sys
import numpy as np
from scipy import ndimage
from PIL import Image, ImageDraw, ImageFilter

SRC = sys.argv[1]
W, H = 2048, 1536
INK = np.array([74, 48, 66])
MUCH = HAT = {'postoj': .33, 'napad': .5, 'odpociva': .36}  # kam až na výšku sahá klobouk
GUARDS = ['vydra', 'trpaslik', 'brucoun', 'drak', 'skritek-podzim', 'mlsalek-sala', 'mostnik-cepice', 'straka']
POSES = {  # výřez z předlohy v souřadnicích na šířku 1000
    'posypka': ('posypka', (60, 180, 470, 622)), 'posypka-radost': ('posypka', (740, 148, 955, 372)), 'posypka-sedi': ('posypka', (502, 165, 695, 388)),
    'kumula': ('kumula', (30, 150, 445, 622)), 'kumula-leti': ('kumula', (708, 130, 958, 366)), 'kumula-sedi': ('kumula', (485, 145, 697, 390)),
}


def paper(im, tol=26):
    """Postavička na světlém papíru: průhledné bude vše, co je barvou papíru a souvisí s okrajem."""
    v = np.asarray(im.convert('RGB')).astype(int)
    near = np.abs(v - np.median(v[:40].reshape(-1, 3), 0)).max(2) < tol
    lab, _ = ndimage.label(near)
    rim = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
    solid = ndimage.binary_opening(~np.isin(lab, rim[rim > 0]), iterations=2)
    lab, n = ndimage.label(solid)
    big = 1 + np.argmax(ndimage.sum(solid, lab, range(1, n + 1)))
    im = im.convert('RGBA'); im.putalpha(Image.fromarray(((lab == big) * 255).astype('uint8')))
    return im


def cut(name):
    if name in GUARDS:
        return Image.open(f'img/straznici/{name}.webp').convert('RGBA')
    if name == 'hranik':
        return paper(Image.open(f'{SRC}/hudba.jpg').crop((40, 240, 1240, 1480)))
    if name in MUCH:
        im = Image.open(f'/mnt/project-files/avatary/muchomurka-puvodni/{name}.webp').convert('RGBA')
        a = im.getchannel('A')
        if name == 'napad':  # bez žárovky a jiskřiček: ty si dítě domyslí
            ImageDraw.Draw(a).rectangle((130, 0, 330, 122), fill=0)
        im.putalpha(a)
        return im
    f, box = POSES[name]
    im = Image.open(f'{SRC}/{f}-predloha.jpg').convert('RGB')
    k = im.width / 1000
    im = im.crop([round(v * k) for v in box])
    v = np.asarray(im.filter(ImageFilter.GaussianBlur(.6))).astype(int)
    light = (v.min(2) > 120) & (v[..., 0] >= v[..., 2]) & (v[..., 0] > 200) & (v[..., 1] > 160)
    mk = Image.fromarray((light * 255).astype('uint8')).convert('RGB')
    for x in range(0, im.width, 20):
        for y in (0, im.height - 1):
            if light[y, x]:
                ImageDraw.floodfill(mk, (x, y), (255, 0, 255), thresh=10)
    bg = (np.asarray(mk) == (255, 0, 255)).all(2)
    a = Image.fromarray((~bg * 255).astype('uint8')).filter(ImageFilter.MedianFilter(7))
    # jen největší kus: pryč s konfetami a čárkami kolem
    b = a.convert('RGB')
    ys, xs = np.nonzero(np.asarray(a)[im.height // 2 - 2:im.height // 2 + 2]); mid = int(np.median(xs))
    ImageDraw.floodfill(b, (mid, im.height // 2), (255, 0, 255), thresh=10)
    a = Image.fromarray(((np.asarray(b) == (255, 0, 255)).all(2) * 255).astype('uint8'))
    im.putalpha(a)
    return im


def lines(name, height):
    """Obrysy postavičky v dané výšce: (krytí čáry 0–1, tvar postavičky 0–1)."""
    im = cut(name)
    im = im.crop(im.getchannel('A').getbbox())
    im = im.resize((round(im.width * height / im.height), height), Image.LANCZOS)
    pad = Image.new('RGBA', (im.width + 40, height + 40)); pad.paste(im, (20, 20))
    m = np.asarray(pad.getchannel('A')) / 255.
    g = np.asarray(pad.convert('RGB').convert('L')).astype(float)
    s = height / 640
    blur = lambda v, r: np.asarray(Image.fromarray((np.clip(v, 0, 255)).astype('uint8')).filter(ImageFilter.GaussianBlur(r))).astype(float)
    mk = m * 255
    near = blur(g * m, 9 * s) / np.maximum(blur(mk, 9 * s) / 255, .02)
    fine = blur(g * m + near * (1 - m), 1.1 * s)
    dark = 1 - np.clip(((fine + 6) / (near + 6) - (.74 if name == 'hranik' else .69 if name in GUARDS else .66)) / .16, 0, 1)
    solid = Image.fromarray(mk.astype('uint8')).filter(ImageFilter.GaussianBlur(2 * s))
    edge = np.asarray(solid).astype(float) / 255
    rim = np.clip(1 - np.abs(edge - .5) * 2.4, 0, 1)  # obvod vždy uzavřený
    L = np.clip(np.maximum(dark * (m > .3), rim * 1.3), 0, 1)
    if name in MUCH:  # puntíky na klobouku nemají obrys, doplní se podle barvy
        hsv = np.asarray(pad.convert('RGB').filter(ImageFilter.GaussianBlur(1.5 * s)).convert('HSV')).astype(float)
        red = ((hsv[..., 0] < 14) | (hsv[..., 0] > 243)) & (hsv[..., 1] > 120) & (m > .5)
        red[int(height * HAT[name]):] = False
        cap = Image.fromarray((red * 255).astype('uint8')).resize((pad.width // 4, pad.height // 4))
        cap = cap.filter(ImageFilter.MaxFilter(2 * round(6 * s) + 1)).filter(ImageFilter.MinFilter(2 * round(6 * s) + 1)).filter(ImageFilter.MinFilter(3)).resize(pad.size)
        dots = (np.asarray(cap) > 128) & (hsv[..., 1] < 95) & (hsv[..., 2] > 200)
        d = blur(dots * 255., 3.2 * s) / 255
        L = np.maximum(L, np.clip(1 - np.abs(d - .5) * 2.6, 0, 1))
    # drobné smítko pryč, čára hladká
    if name in GUARDS or name == 'hranik':
        lab, n = ndimage.label(L > .35, np.ones((3, 3)))
        size = ndimage.sum(L > .35, lab, range(n + 1))
        L = L * ~(np.append(False, size[1:] < 60 * s * s)[lab])
    L8 = Image.fromarray((L * 255).astype('uint8')).filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.GaussianBlur(1.2 * s))
    return np.clip((np.asarray(L8) / 255. - .3) / .35, 0, 1), np.clip(edge * 2, 0, 1)


def page(out, *who):
    ink = np.zeros((H, W))
    for name, cx, bottom, height in who:  # pozdější leží před dřívějšími
        L, shape = lines(name, height)
        h, w = L.shape; x = round(cx - w / 2); y = bottom - h
        x0, y0, x1, y1 = max(0, x), max(0, y), min(W, x + w), min(H, y + h)
        sl = (slice(y0 - y, y1 - y), slice(x0 - x, x1 - x)); at = (slice(y0, y1), slice(x0, x1))
        ink[at] = np.maximum(ink[at] * (1 - shape[sl]), L[sl])
    rgb = 255 - ink[..., None] * (255 - INK)
    Image.fromarray(rgb.astype('uint8')).save(f'img/omalovanky/{out}.webp', quality=80, method=4)


if len(sys.argv) < 3 or sys.argv[2] != 'strazci':
    page('muchomurka', ('postoj', 1024, 1490, 1420))
    page('muchomurka-odpociva', ('odpociva', 1024, 1450, 1330))
    page('posypka', ('posypka', 1024, 1480, 1400))
    page('kumula', ('kumula', 1024, 1480, 1400))
    page('kumula-leti', ('kumula-leti', 1024, 1230, 1000))
    page('kamaradi', ('posypka-sedi', 330, 1450, 740), ('kumula-sedi', 1700, 1450, 800), ('napad', 985, 1480, 1230))
page('hranik', ('hranik', 1024, 1480, 1400))
for name in GUARDS:
    page(name, (name, 1024, 1480, 1400 if name != 'straka' else 1330))
