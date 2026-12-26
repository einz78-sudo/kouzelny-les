"""Sova, průvodkyně hvězdárny: z hotové sovy do domečku (img/veci/sova.webp) udělá postavičku s noční oblohou na křídlech.
Spuštění z kořene repozitáře: python3 tools/sova.py. Až bude mít sova vlastní předlohu, stačí nahradit obrázky v img/sova/ a upravit místa očí v js/puppet.js."""
import math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

S = 1320  # pracovní velikost, souřadnice níže platí pro ni
SRC = Image.open('img/veci/sova.webp').convert('RGBA').resize((S, S), Image.LANCZOS)
WING = [(396, 682), (300, 716), (222, 790), (164, 900), (140, 1020), (170, 1052), (240, 1040), (312, 1004), (388, 872), (420, 745)]
SHOULDER = (402, 740)
flip = lambda pts: [(1324 - x, y) for x, y in pts]


def mask(draw, blur=2):
    m = Image.new('L', (S, S), 0); draw(ImageDraw.Draw(m)); return m.filter(ImageFilter.GaussianBlur(blur))


def tone(img, stops):  # světlost obrázku → vlastní barvy, malba a obrysy zůstanou
    a = np.asarray(img).astype(np.float32); lum = (a[..., 0] * .3 + a[..., 1] * .59 + a[..., 2] * .11)
    xs = [s[0] for s in stops]; out = np.stack([np.interp(lum, xs, [s[1][i] for s in stops]) for i in range(3)] + [a[..., 3]], -1)
    return Image.fromarray(out.astype(np.uint8), 'RGBA')


def star(d, x, y, r, c=(255, 216, 92, 255), rot=0.):
    d.polygon([(x + math.sin(rot + i * math.pi / 5) * (r if i % 2 == 0 else r * .45), y - math.cos(rot + i * math.pi / 5) * (r if i % 2 == 0 else r * .45)) for i in range(10)], fill=c)


NIGHT = [(0, (24, 18, 52)), (70, (34, 34, 92)), (130, (52, 62, 150)), (170, (76, 92, 190)), (225, (150, 166, 236)), (255, (226, 232, 255))]
FUR = [(0, (44, 30, 66)), (80, (78, 62, 128)), (140, (124, 112, 190)), (180, (160, 152, 222)), (225, (206, 202, 246)), (255, (240, 240, 255))]
face = mask(lambda d: (d.ellipse((362, 344, 684, 668), fill=255), d.ellipse((640, 344, 960, 668), fill=255), d.polygon([(560, 640), (764, 640), (700, 660), (662, 690), (624, 660)], fill=255), d.ellipse((612, 530, 712, 668), fill=255)))
belly = mask(lambda d: d.ellipse((408, 740, 918, 1236), fill=255), 12)
feet = mask(lambda d: (d.ellipse((350, 1148, 584, 1300), fill=255), d.ellipse((744, 1148, 978, 1300), fill=255)), 1)
left = mask(lambda d: d.polygon(WING, fill=255), 1); right = mask(lambda d: d.polygon(flip(WING), fill=255), 1)


def wing(side):  # křídlo s hvězdami jako samostatný kousek
    w = tone(SRC, NIGHT); d = ImageDraw.Draw(w)
    pts = [(296, 790, 21), (232, 872, 15), (300, 900, 17), (196, 962, 19), (252, 975, 10), (348, 762, 12), (350, 830, 9)]
    for k, (x, y, r) in enumerate(pts): star(d, x if side == 'l' else 1324 - x, y, r, rot=k * .5)
    out = Image.new('RGBA', (S, S)); m = left if side == 'l' else right
    out.paste(w, mask=Image.fromarray(np.minimum(np.asarray(m), np.asarray(SRC)[..., 3]))); return out


def body(lift):  # tělo bez křídel; kde křídlo chybělo, dokreslí se bok
    b = tone(SRC, FUR); b.paste(SRC, mask=Image.fromarray(np.minimum(np.asarray(face), np.asarray(SRC)[..., 3])))
    b = Image.composite(SRC, b, belly); b = Image.composite(SRC, b, feet)
    a = np.asarray(b).copy(); gone = np.maximum(np.asarray(left), np.asarray(right)) > 40; a[gone] = 0; b = Image.fromarray(a, 'RGBA')
    under = Image.new('RGBA', (S, S)); d = ImageDraw.Draw(under)
    for f in (lambda p: p, flip):
        side = f([(440, 700), (372, 712), (338, 780), (318, 880), (308, 1010), (420, 1010), (450, 800)]); d.polygon(side, fill=(126, 114, 194, 255))
        d.line(f([(384, 700), (350, 756), (328, 840), (314, 930), (310, 1010)]), fill=(58, 40, 86, 255), width=11, joint='curve')
    under.alpha_composite(b); d = ImageDraw.Draw(under)
    for x, y, r in [(480, 262, 13), (846, 262, 13), (662, 236, 17)]: star(d, x, y, r, (255, 226, 130, 255))
    return under


def eyes(img, look=(0, 0), shut=False):
    d = ImageDraw.Draw(img)
    for x in (522, 799):
        d.ellipse((x - 72, 512 - 72, x + 72, 512 + 72), fill=(250, 238, 208, 255))
        if shut: d.arc((x - 56, 470, x + 56, 560), 15, 165, fill=(66, 44, 60, 255), width=13); continue
        d.ellipse((x - 66, 512 - 66, x + 66, 512 + 66), fill=(74, 48, 40, 255)); d.ellipse((x - 57, 512 - 57, x + 57, 512 + 57), fill=(240, 184, 84, 255))
        X, Y = x + look[0], 512 + look[1]; d.ellipse((X - 41, Y - 41, X + 41, Y + 41), fill=(48, 36, 48, 255)); d.ellipse((X - 25, Y - 29, X - 1, Y - 5), fill=(255, 255, 255, 255)); d.ellipse((X + 8, Y + 10, X + 20, Y + 22), fill=(190, 170, 180, 255))


def turn(w, side, deg):
    x, y = SHOULDER; return w.rotate(deg if side == 'r' else -deg, Image.BICUBIC, center=(x if side == 'l' else 1324 - x, y))


def pose(name, l=0, r=0, look=(0, 0), shut=False, front=(), spark=False):
    out = Image.new('RGBA', (S, S)); wings = {'l': turn(wing('l'), 'l', l), 'r': turn(wing('r'), 'r', r)}
    for s in 'lr':
        if s not in front: out.alpha_composite(wings[s])
    out.alpha_composite(body(0)); eyes(out, look, shut)
    for s in 'lr':
        if s in front: out.alpha_composite(wings[s])
    if spark:
        d = ImageDraw.Draw(out); star(d, 662, 110, 66, (91, 58, 82, 255)); star(d, 662, 110, 50)
    out = out.crop((0, 30, S, 1310)); out.resize((660, 640), Image.LANCZOS).save(f'img/sova/{name}.webp', quality=88)


pose('stoji', front='lr')
pose('ukazuje', r=100, front='l', look=(12, -8))
pose('napad', l=88, r=88, look=(0, -12), spark=True)
pose('premysli', front='lr', look=(-14, -16))
pose('spi', l=-10, r=-10, front='lr', shut=True)
