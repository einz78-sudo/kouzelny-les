"""Vystřihne postavičky, zvířátka a věci z obrázků z Gemini (světlé pozadí) do průhledných webp.
Použití: python3 tools/vystrihat.py <gemini-obrazky> <avatary> <cíl, obvykle img> [jen tenhle zdroj]
Nový arch = položka v SHEETS: jména zleva doprava po řádcích (None = nechat být). Kumula a Posypka vyjdou do složek kumula/ a posypka/, do hry patří jako img/postavy/<kdo>-<póza>.webp. holes = místa uvnitř věci, kterými má být vidět skrz."""
import os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd

G, A, OUT = sys.argv[1:4]
# zdroj: (soubor, řádky jmen, největší rozměr výstupu)
SHEETS = {
    'bibi': (f'{G}/bibi.jpg', None, 620),
    'kumula': (f'{A}/kumula-predloha.jpg', None, 560),
    'posypka': (f'{A}/posypka-predloha.jpg', None, 560),
    'zviratka-1': (f'{G}/zviratka-1.jpg', [['leo', 'pepik', 'fanynka', 'zofka']], 400),
    'zviratka-2': (f'{G}/zviratka-2.jpg', [['aja', 'risa', 'verka', 'paja']], 400),
    'zviratka-3': (f'{G}/zviratka-3.jpg', [['sofie', 'kuba', 'dobik', 'tonda']], 400),
    'zviratka-4': (f'{G}/zviratka-4.jpg', [['jenik', 'misa', 'zuzka', 'emil']], 400),
    'zviratka-5': (f'{G}/zviratka-5.jpg', [['bara', 'cipik', 'olinka', 'gabinka']], 400),
    'veci-1': (f'{G}/veci-domecek-1.jpg', [['postel', 'gauc', 'klavir'], ['stojan', 'divadlo', 'zidlicka']], 480),
    'veci-3': (f'{G}/veci-domecek-3.jpg', [['medvidek', 'kocicka', 'kostky'], ['dort', 'muffin', 'susenky']], 400),
    'veci-4': (f'{G}/veci-domecek-4.jpg', [['kyticka', 'kvetinac', 'obrazek'], ['balonky', 'kniha', 'masle'], ['drahokam', 'jednorozec', 'duha']], 360),
    'strazci': (f'{G}/strazci-1.jpg', None, 440),
    'veci-2': (f'{G}/veci-2.jpg', None, 440),
    'bibi-2': (f'{G}/bibi-premysli.jpg', None, 620),
}
# postavy stojí v archu volně: rámeček [x0, y0, x1, y1] v podílech archu
BOXES = {
    'bibi': {'stoji': [.04, .11, .4, .92], 'sedi': [.41, .07, .64, .52], 'skace': [.66, .06, .97, .65], 'premysli': [.37, .53, .58, .97], 'spi': [.6, .64, .98, .93]},
    'kumula': {'stoji': [.03, .19, .45, .85], 'sedi': [.49, .19, .7, .515], 'leti': [.7, .17, .97, .49], 'premysli': [.455, .57, .672, .9], 'spi': [.7, .635, .98, .9]},
    'posypka': {'stoji': [.065, .25, .475, .85], 'sedi': [.495, .22, .71, .52], 'skace': [.735, .2, .97, .487], 'premysli': [.46, .6, .672, .9], 'spi': [.7, .67, .98, .9]},
    'strazci': {'skritek': [.08, .09, .325, .53], 'zmatlik': [.395, .045, .642, .53], 'chobotnicka': [.672, .155, .935, .515], 'brucoun': [.245, .53, .46, .965], 'prehazal': [.565, .516, .805, .965]},
    'bibi-2': {'premysli-stoji': [.15, .08, .85, .96]},
    'veci-2': {'radio': [.69, .06, .945, .335], 'akvarium': [.065, .395, .32, .65], 'lampicka': [.395, .38, .6, .655], 'lucerna': [.735, .355, .9, .66], 'bublifuk': [.09, .69, .31, .945], 'vlacek': [.355, .715, .645, .945]},
}
FOLDER = {'bibi-2': 'bibi', 'strazci': 'straznici', 'veci-2': 'veci'} # jinak se složka jmenuje podle archu
MANY = {'bublifuk', 'chobotnicka'} # má i kousky, které se jí nedotýkají (bubliny, kapka)
GLOW = {'zmatlik': [.68, .04, 1, .46], 'lampicka': [0, .5, 1, .86]}
THIN = {'radio', 'lucerna'} # tenká anténa a drátěné ucho
FLIP = {'vlacek'} # ve hře jezdí doprava
# otvory: [x, y] v podílech výřezu
HOLES = {
    'lucerna': [[.639, .202], [.669, .436], [.266, .436], [.249, .753], [.657, .753], [.467, .196]], 'radio': [[.471, .277], [.759, .298]], 'bublifuk': [[.489, .345]], 'vlacek': [[.804, .301], [.568, .258]], 'chobotnicka': [[.655, .839], [.311, .803]],
    'postel': [[.2, .3], [.44, .5], [.35, .38], [.55, .25], [.7, .4], [.8, .5], [.9, .4], [.62, .4], [.47, .3], [.55, .4]], 'zidlicka': [[.6, .15], [.6, .38], [.55, .36]],
    'stojan': [[.3, .85], [.45, .75], [.6, .72], [.5, .78], [.5, .9], [.72, .72], [.65, .74]], 'klavir': [[.12, .6], [.1, .55]], 'balonky': [[.45, .55], [.55, .55], [.42, .6], [.6, .6]], 'obrazek': [[.5, .12]],
    'kumula/premysli': [[.45, .86], [.47, .85]], 'bibi/stoji': [[.085, .34], [.07, .33]], 'bibi/premysli-stoji': [], 'bibi/sedi': [[.04, .42], [.035, .45], [.855, .38], [.03, .46]], 'bibi/premysli': [[.045, .49], [.05, .5], [.04, .52], [.915, .4]], 'verka': [[.52, .55]], 'gabinka-spi': [[.32, .5], [.3, .49]],
}
# bílá zvířátka na bílém papíře: přísnější hranice a pozadí neproteče škvírou užší než 2 × gap bodů
STRICT = {'misa': (9, 5), 'paja-spi': (12, 5), 'misa-spi': (12, 4), 'olinka': (16, 3), 'olinka-spi': (16, 3)}
# kam ve čtverci 200 × 200 stála dřívější kresba věci: nová se vejde na stejné místo, takže sedí i ve starém domečku
OLD = {'kyticka': [31, 18, 170, 193], 'kvetinac': [22, 23, 167, 193], 'obrazek': [12, 26, 187, 179], 'medvidek': [36, 34, 163, 196], 'susenky': [12, 82, 187, 193], 'balonky': [22, 10, 177, 199], 'kniha': [20, 39, 179, 193],
       'zidlicka': [34, 20, 165, 193], 'gauc': [2, 76, 197, 193], 'dort': [14, 17, 185, 195], 'muffin': [33, 18, 166, 191], 'masle': [10, 32, 189, 192], 'drahokam': [14, 37, 185, 189], 'stojan': [26, 14, 173, 196], 'klavir': [8, 20, 191, 193],
       'postel': [12, 6, 187, 193], 'divadlo': [2, 6, 197, 193], 'kostky': [18, 30, 181, 193], 'jednorozec': [30, 14, 185, 196], 'kocicka': [30, 24, 184, 196], 'duha': [1, 60, 198, 172],
       'radio': [15, 22, 185, 197], 'akvarium': [9, 39, 191, 197], 'lampicka': [30, 22, 170, 197], 'bublifuk': [24, 12, 176, 197], 'lucerna': [25, 8, 175, 199], 'vlacek': [6, 33, 194, 197], **dict.fromkeys(['skritek', 'zmatlik', 'chobotnicka', 'brucoun', 'prehazal'], [6, 6, 194, 198])}


def cut(img, box, name):
    """Výřez s průhledností: pozadí se vylije od krajů, okraj obrysu se odbarví od papíru."""
    x0, y0, x1, y1 = box; a = img[y0:y1, x0:x1].astype(np.float32); h, w = a.shape[:2]
    bg = np.median(np.concatenate([a[:6].reshape(-1, 3), a[-6:].reshape(-1, 3), a[:, :6].reshape(-1, 3), a[:, -6:].reshape(-1, 3)]), 0)
    lum = a.mean(2); far = np.abs(a - bg).max(2)
    short = name.split('/')[-1]; thr, gap = STRICT.get(short, (26, 0)); paper = far < thr
    if name.split('/')[0] in ('kumula', 'posypka'): paper |= (a.min(2) > 150) & (a[..., 0] - a[..., 2] > 8) & (a[..., 0] - a[..., 2] < 75) & (a[..., 0] > 205)  # i béžový stín pod nohama
    if short in GLOW:  # záře kolem svítící věci je taky pozadí
        gx0, gy0, gx1, gy1 = GLOW[short]; area = np.zeros((h, w), bool); area[int(gy0 * h):int(gy1 * h), int(gx0 * w):int(gx1 * w)] = True
        paper |= area & (a[..., 0] > 236) & (a[..., 1] > 214) & (a[..., 2] > 105)
    lab, n = nd.label(nd.binary_erosion(paper, iterations=gap, border_value=1) if gap else paper); seeds = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    for hx, hy in HOLES.get(name, HOLES.get(short, [])):
        y, x = int(hy * h), int(hx * w); near = lab[max(0, y - 6):y + 7, max(0, x - 6):x + 7]; near = near[near > 0]
        k = np.bincount(near).argmax() if near.size else 0
        if k and (lab == k).sum() > 60: seeds.add(k)
    out = np.isin(lab, list(seeds))
    if gap: out = nd.binary_dilation(out, iterations=gap + 1) & (paper | nd.binary_dilation(out, iterations=1))
    solid = ~out if short in THIN else nd.binary_opening(~out, iterations=1); l2, m = nd.label(nd.binary_dilation(solid, iterations=5))
    size = nd.sum(solid, l2, range(1, m + 1)); keep = np.isin(l2, [i + 1 for i, s in enumerate(size) if s == max(size) or (short in MANY and s > max(size) / 300)])
    out |= ~keep
    # měkký okraj
    dist = nd.distance_transform_edt(~out); low = nd.minimum_filter(lum, 9); bl = bg.mean()
    al = np.where(out, 0, 1).astype(np.float32); band = (~out) & (dist < 4)
    al[band] = np.clip((bl - lum[band]) / np.maximum(bl - low[band], 25) * 1.08, 0, 1)
    al = np.where(dist > 3.5, 1, al)
    col = np.where(al[..., None] > .02, (a - (1 - al[..., None]) * bg) / np.maximum(al[..., None], .02), 0).clip(0, 255)
    ys, xs = np.where(al > .05); r = np.dstack([col, al * 255]).round().astype(np.uint8)
    return Image.fromarray(r[ys.min():ys.max() + 1, xs.min():xs.max() + 1], 'RGBA')


def shrink(im, big, grow=False):
    k = big / max(im.size)
    if k >= 1 and not grow: return im
    p = np.asarray(im).astype(np.float32); p[..., :3] *= p[..., 3:] / 255  # zmenšuje se přednásobené, ať okraj nezesvětlá
    im = Image.fromarray(p.round().astype(np.uint8), 'RGBA').resize([round(s * k) for s in im.size], Image.LANCZOS)
    p = np.asarray(im).astype(np.float32); p[..., :3] = (p[..., :3] * 255 / np.maximum(p[..., 3:], 1)).clip(0, 255)
    return Image.fromarray(p.round().astype(np.uint8), 'RGBA')


def place(im, name):
    """Věc do čtverce na místo dřívější kresby (dole, vodorovně uprostřed)."""
    x0, y0, x1, y1 = OLD[name]; S = 440; k = S / 200; im = shrink(im, 10 ** 6)
    z = min((x1 - x0) * k / im.width, (y1 - y0) * k / im.height); im = shrink(im, max(im.size) * z, True)
    sq = Image.new('RGBA', (S, S)); sq.paste(im, (round((x0 + x1) / 2 * k - im.width / 2), round(y1 * k) - im.height)); return sq


def find(img, rows, both):
    """Najde předměty v archu a srovná je do řádků podle jmen."""
    bg = np.median(img[:20].reshape(-1, 3), 0); m = nd.binary_dilation(np.abs(img.astype(int) - bg).max(2) > 26, iterations=6)
    lab, n = nd.label(m); boxes = [(s[1].start, s[0].start, s[1].stop, s[0].stop) for s in nd.find_objects(lab)]
    boxes = [b for b in boxes if (b[2] - b[0]) * (b[3] - b[1]) > img.shape[0] * img.shape[1] / 250]
    names = rows + ([[f'{n}-spi' for n in rows[0]]] if both else []); out = {}
    H = img.shape[0] / len(names)
    for r, row in enumerate(names):
        line = sorted(sorted((b for b in boxes if int((b[1] + b[3]) / 2 / H) == r), key=lambda b: (b[0] - b[2]) * (b[3] - b[1]))[:len(row)]); assert len(line) == len(row), (row, line)
        out |= {n: b for n, b in zip(row, line)}
    return out


for key, (src, rows, big) in SHEETS.items():
    if len(sys.argv) > 4 and key not in sys.argv[4:]: continue
    img = np.asarray(Image.open(src).convert('RGB')); H, W = img.shape[:2]
    if key in BOXES: todo = {f'{FOLDER.get(key, key)}/{n}': [round(b[0] * W), round(b[1] * H), round(b[2] * W), round(b[3] * H)] for n, b in BOXES[key].items()}
    else:
        pets = key.startswith('zvir'); d = 'zviratka' if pets else 'veci'
        todo = {f'{d}/{n}': [max(0, b[0] - 14), max(0, b[1] - 14), min(W, b[2] + 14), min(H, b[3] + 14)] for n, b in find(img, rows, pets).items()}
    for n, b in todo.items():
        im = cut(img, b, n); im = im.transpose(Image.FLIP_LEFT_RIGHT) if n.split('/')[1] in FLIP else im; im = place(im, n.split('/')[1]) if n.split('/')[0] in ('veci', 'straznici') else shrink(im, big); f = f'{OUT}/{n}.webp'; os.makedirs(os.path.dirname(f), exist_ok=True)
        im.save(f, quality=86, method=6); print(n, im.size, os.path.getsize(f) // 1024, 'kB')
