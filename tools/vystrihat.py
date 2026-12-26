"""Vystřihne postavičky, zvířátka a věci z obrázků z Gemini (světlé pozadí) do průhledných webp.
Použití: python3 tools/vystrihat.py <gemini-obrazky> <avatary> <cíl, obvykle img> [jen tenhle zdroj]
Nový arch = položka v SHEETS: jména zleva doprava po řádcích (None = nechat být). Kumula a Posypka vyjdou do složek kumula/ a posypka/, do hry patří jako img/postavy/<kdo>-<póza>.webp. holes = místa uvnitř věci, kterými má být vidět skrz."""
import os, sys
import numpy as np
from PIL import Image, ImageDraw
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
    'strazci-zima': (f'{G}/strazci-2.jpg', None, 440),
    'srub-nabytek': (f'{G}/veci-1.jpg', None, 440),
    'srub-veci': (f'{G}/veci-srub-2.jpg', None, 440),
    'srub-veci-2': (f'{G}/veci-2.jpg', None, 440),
    'kolo': (f'{G}/kola.jpg', None, 440),
    'strazci-les': (f'{G}/strazci-les.jpg', None, 440),
    'hranik': (f'{G}/hudba.jpg', None, 640),
    'zahradnice': (f'{A}/zahrada-dryada-predloha.jpg', None, 820),
    'hvezdar': (f'{A}/hvezdarna-elf-predloha.jpg', None, 820),
    'namornice': (f'{A}/majak-namornice-predloha.jpg', None, 820),
    'claudie': (f'{A}/claudie-predloha.jpg', None, 640),
    'nastroje': (f'{G}/hudba-nastroje.jpg', None, 460),
    'strazci-jaro': (f'{G}/strazci-2.jpg', None, 440),
    'karavan-velke': (f'{G}/veci-karavan-1.jpg', None, 440),
    'karavan-male': (f'{G}/veci-karavan-2.jpg', None, 440),
    'volant-auto': (f'{G}/volant-auto.jpg', None, 440),
    'tabor-stan': (f'{G}/veci-1.jpg', None, 440),
    'tabor-veci': (f'{G}/veci-tabor.jpg', None, 440),
}
# postavy stojí v archu volně: rámeček [x0, y0, x1, y1] v podílech archu
BOXES = {
    'zahradnice': {'zahradnice': [0, 0, 1, 1]}, 'hvezdar': {'hvezdar': [0, 0, 1, 1]}, 'namornice': {'namornice': [0, 0, 1, 1]},
    'bibi': {'stoji': [.04, .11, .4, .92], 'sedi': [.41, .07, .64, .52], 'skace': [.66, .06, .97, .65], 'premysli': [.37, .53, .58, .97], 'spi': [.6, .64, .98, .93]},
    'kumula': {'stoji': [.03, .19, .45, .85], 'sedi': [.49, .19, .7, .515], 'leti': [.7, .17, .97, .49], 'premysli': [.455, .57, .672, .9], 'spi': [.7, .635, .98, .9]},
    'posypka': {'stoji': [.065, .25, .475, .85], 'sedi': [.495, .22, .71, .52], 'skace': [.735, .2, .97, .487], 'premysli': [.46, .6, .672, .9], 'spi': [.7, .67, .98, .9]},
    'strazci': {'skritek': [.08, .09, .325, .53], 'zmatlik': [.395, .045, .642, .53], 'chobotnicka': [.672, .155, .935, .515], 'brucoun': [.245, .53, .46, .965], 'prehazal': [.565, .516, .805, .965]},
    'bibi-2': {'premysli-stoji': [.15, .08, .85, .96]},
    'veci-2': {'radio': [.69, .06, .945, .335], 'akvarium': [.065, .395, .32, .65], 'lampicka': [.395, .38, .6, .655], 'lucerna': [.735, .355, .9, .66], 'bublifuk': [.09, .69, .31, .945], 'vlacek': [.355, .715, .645, .945]},
    'strazci-zima': {'mlsalek': [.06, .05, .312, .51], 'mostnik': [.385, .06, .65, .51]},
    'srub-nabytek': {'krb': [.38, .055, .62, .515], 'palanda': [.665, .08, .94, .52], 'stromecek': [.08, .5, .32, .99], 'kreslo': [.39, .565, .61, .985]},
    'srub-veci': {'kakao': [.08, .06, .33, .5], 'darek': [.37, .12, .63, .51], 'snezitko': [.69, .11, .92, .51], 'pernicek': [.23, .52, .47, .985], 'svicka': [.54, .52, .78, .985]},
    'srub-veci-2': {'kytara': [.06, .055, .335, .345], 'sova': [.37, .065, .635, .335], 'ohen': [.72, .69, .91, .94]},
    'kolo': {'kolo': [.08, .08, .92, .92]},
    'strazci-les': {'skritek-podzim': [.08, .08, .3, .53], 'zmatlik-listi': [.39, .05, .65, .53], 'vydra': [.672, .12, .955, .52], 'trpaslik': [.08, .53, .335, .97], 'mlsalek-sala': [.38, .54, .61, .97], 'mostnik-cepice': [.69, .52, .94, .97]},
    'hranik': {'stoji': [.028, .17, .53, .84], 'hraje': [.495, .055, .737, .395], 'troubi': [.71, .362, .972, .68], 'posloucha': [.508, .53, .72, .835], 'spi': [.728, .71, .972, .945]},
    'claudie': {'stoji': [.04, .245, .45, .845], 'sedi': [.49, .22, .7, .52], 'skace': [.735, .205, .965, .485], 'premysli': [.475, .6, .675, .905], 'spi': [.72, .67, .967, .9]},
    'nastroje': {'buben': [.11, .12, .48, .62], 'triangl': [.56, .06, .89, .6], 'palicka': [.11, .66, .48, .9], 'tycka': [.55, .67, .9, .9]},
    'strazci-jaro': {'drak': [.69, .06, .96, .52], 'ficak': [.05, .56, .36, .91], 'straka': [.4, .55, .67, .96]},
    'karavan-velke': {'volant': [.08, .1, .29, .49], 'hamaka': [.34, .13, .655, .48], 'harmonika': [.675, .16, .96, .46], 'lampion': [.25, .51, .45, .945], 'drak': [.54, .515, .76, .95]},
    'volant-auto': {'volant-auto': [.07, .17, .37, .69], 'sedadlo': [.5, .09, .93, .92]},
    'tabor-stan': {'stanek': [.62, .57, .975, .97]},
    'tabor-veci': {'ohnik': [.03, .2, .265, .46], 'lodka': [.51, .2, .745, .44], 'klada': [.745, .19, .965, .45], 'burty': [.03, .62, .27, .86], 'buben': [.285, .57, .495, .87], 'udice': [.51, .55, .725, .885], 'svetylka': [.725, .6, .975, .79]},
    'karavan-male': {'palacinky': [.04, .12, .34, .49], 'limonada': [.38, .08, .62, .49], 'tulipany': [.7, .07, .92, .505], 'dalekohled': [.225, .54, .46, .945], 'zabka': [.54, .55, .78, .94]},
}
FOLDER = {'zahradnice': 'pruvodci', 'hvezdar': 'pruvodci', 'namornice': 'pruvodci', 'nastroje': 'hudba', 'volant-auto': 'veci', 'bibi-2': 'bibi', 'strazci': 'straznici', 'veci-2': 'veci', 'strazci-zima': 'straznici', 'strazci-les': 'straznici', 'strazci-jaro': 'straznici', 'karavan-velke': 'veci', 'karavan-male': 'veci', 'tabor-stan': 'veci', 'tabor-veci': 'veci', 'srub-nabytek': 'veci', 'srub-veci': 'veci', 'srub-veci-2': 'veci', 'kolo': 'veci'} # jinak se složka jmenuje podle archu
MANY = {'bublifuk', 'chobotnicka', 'vydra', 'ohen', 'ficak'} # má i kousky, které se jí nedotýkají (bubliny, kapka)
GLOW = {'zmatlik': [.68, .04, 1, .46], 'zmatlik-listi': [.68, .04, 1, .4], 'trpaslik': [0, .4, .28, .9], 'lampicka': [0, .5, 1, .86], 'svicka': [0, 0, 1, .24, 170]}
THIN = {'triangl', 'tycka', 'radio', 'lucerna'} # tenká anténa a drátěné ucho
CROP = {'hamaka': .925} # kolik výšky shora zůstane: tráva u kůlů do karavanu nepatří
FLIP = {'vlacek'} # ve hře jezdí doprava
TALL = {'krb': [.055, .26, 2]} # rovný kus komína [od, do] v podílech výšky se nahoru přidá ještě n×, ať komín dosáhne ke stropu
# otvory: [x, y] v podílech výřezu
HOLES = {'zahradnice': [(.4062, .645), (.6262, .6571)], 'volant-auto': [(.43, .24), (.36, .43), (.64, .76), (.42, .55), (.77, .6)], 
    'hudba/triangl': [[.502, .131]], 'hudba/tycka': [[.865, .245]],
    'hranik/hraje': [[.156, .497]], 'hranik/troubi': [[.186, .594], [.864, .663]], 'hranik/posloucha': [[.182, .44], [.153, .571], [.164, .698], [.358, .827], [.8, .529]], 'hranik/spi': [[.648, .158], [.731, .18], [.806, .236]],
    'palanda': [[.843, .322], [.143, .317], [.227, .32], [.42, .372], [.259, .391], [.423, .642], [.843, .598], [.146, .593], [.245, .604], [.245, .68]], 'kakao': [[.795, .626]], 'svicka': [[.82, .611]],
    'kreslo': [[.409, .16], [.485, .16], [.332, .171], [.252, .18], [.179, .186], [.624, .406], [.719, .414], [.255, .437], [.328, .434], [.719, .62], [.325, .634], [.518, .674], [.599, .674], [.398, .694], [.752, .72], [.387, .78]],
    'stanek': [[.124, .7], [.881, .7]], 'udice': [[.375, .513], [.545, .335], [.725, .174]],
    'volant': [[.36, .24], [.64, .24], [.414, .574], [.636, .574], [.5, .13], [.3, .33], [.7, .33]], 'dalekohled': [[.413, .612], [.532, .612]], 'lampion': [[.5, .06]],
    'kolo': [[.409, .281], [.591, .281], [.279, .41], [.72, .41], [.499, .501], [.278, .592], [.721, .593], [.409, .721], [.591, .722]],
    'lucerna': [[.639, .202], [.669, .436], [.266, .436], [.249, .753], [.657, .753], [.467, .196]], 'radio': [[.471, .277], [.759, .298]], 'bublifuk': [[.489, .345]], 'vlacek': [[.804, .301], [.568, .258]], 'chobotnicka': [[.655, .839], [.311, .803]],
    'postel': [[.2, .3], [.44, .5], [.35, .38], [.55, .25], [.7, .4], [.8, .5], [.9, .4], [.62, .4], [.47, .3], [.55, .4]], 'zidlicka': [[.6, .15], [.6, .38], [.55, .36]],
    'stojan': [[.3, .85], [.45, .75], [.6, .72], [.5, .78], [.5, .9], [.72, .72], [.65, .74]], 'klavir': [[.12, .6], [.1, .55]], 'balonky': [[.45, .55], [.55, .55], [.42, .6], [.6, .6]], 'obrazek': [[.5, .12]],
    'kumula/premysli': [[.45, .86], [.47, .85]], 'bibi/stoji': [[.085, .34], [.07, .33]], 'bibi/premysli-stoji': [], 'bibi/sedi': [[.04, .42], [.035, .45], [.855, .38], [.03, .46]], 'bibi/premysli': [[.045, .49], [.05, .5], [.04, .52], [.915, .4]], 'verka': [[.52, .55]], 'gabinka-spi': [[.32, .5], [.3, .49]],
}
# bílá zvířátka na bílém papíře: přísnější hranice a pozadí neproteče škvírou užší než 2 × gap bodů
STRICT = {'misa': (9, 5), 'paja-spi': (12, 5), 'misa-spi': (12, 4), 'olinka': (16, 3), 'olinka-spi': (16, 3), 'ohen': (22, 5), 'ficak': (7, 7), 'svetylka': (9, 0)}
# kam ve čtverci 200 × 200 stála dřívější kresba věci: nová se vejde na stejné místo, takže sedí i ve starém domečku
OLD = {'volant-auto': [4, 4, 196, 196], 'sedadlo': [4, 4, 196, 196], 'kyticka': [31, 18, 170, 193], 'kvetinac': [22, 23, 167, 193], 'obrazek': [12, 26, 187, 179], 'medvidek': [36, 34, 163, 196], 'susenky': [12, 82, 187, 193], 'balonky': [22, 10, 177, 199], 'kniha': [20, 39, 179, 193],
       'zidlicka': [34, 20, 165, 193], 'gauc': [2, 76, 197, 193], 'dort': [14, 17, 185, 195], 'muffin': [33, 18, 166, 191], 'masle': [10, 32, 189, 192], 'drahokam': [14, 37, 185, 189], 'stojan': [26, 14, 173, 196], 'klavir': [8, 20, 191, 193],
       'postel': [12, 6, 187, 193], 'divadlo': [2, 6, 197, 193], 'kostky': [18, 30, 181, 193], 'jednorozec': [30, 14, 185, 196], 'kocicka': [30, 24, 184, 196], 'duha': [1, 60, 198, 172],
       'radio': [15, 22, 185, 197], 'akvarium': [9, 39, 191, 197], 'lampicka': [30, 22, 170, 197], 'bublifuk': [24, 12, 176, 197], 'lucerna': [25, 8, 175, 199], 'vlacek': [6, 33, 194, 197], 'krb': [40, 0, 160, 193], 'palanda': [4, 0, 196, 194], 'stromecek': [10, 2, 190, 196], 'kreslo': [10, 6, 190, 196], 'kakao': [16, 6, 190, 195], 'darek': [22, 18, 178, 195], 'snezitko': [22, 14, 178, 195], 'pernicek': [20, 20, 180, 195],
       'svicka': [22, 0, 178, 195], 'kytara': [8, 8, 192, 192], 'sova': [22, 14, 178, 195], 'ohen': [10, 6, 190, 194], 'kolo': [0, 0, 200, 200],
       'volant': [20, 8, 180, 194], 'hamaka': [2, 20, 198, 192], 'harmonika': [8, 30, 192, 194], 'lampion': [30, 4, 170, 198], 'drak': [10, 6, 190, 196], 'palacinky': [8, 30, 192, 194], 'limonada': [24, 8, 176, 195], 'tulipany': [24, 6, 176, 195], 'dalekohled': [14, 8, 186, 195], 'zabka': [18, 14, 182, 195],
       'stanek': [2, 10, 198, 194], 'ohnik': [4, 60, 196, 196], 'lodka': [2, 50, 198, 192], 'klada': [4, 40, 196, 195], 'burty': [6, 60, 194, 195], 'buben': [14, 14, 186, 195], 'udice': [8, 8, 192, 195], 'svetylka': [2, 40, 198, 160], **dict.fromkeys(['skritek', 'zmatlik', 'chobotnicka', 'brucoun', 'prehazal', 'mlsalek', 'mostnik', 'skritek-podzim', 'zmatlik-listi', 'vydra', 'trpaslik', 'mlsalek-sala', 'mostnik-cepice', 'ficak', 'straka'], [6, 6, 194, 198])}


def cut(img, box, name):
    """Výřez s průhledností: pozadí se vylije od krajů, okraj obrysu se odbarví od papíru."""
    x0, y0, x1, y1 = box; a = img[y0:y1, x0:x1].astype(np.float32); h, w = a.shape[:2]
    bg = np.median(np.concatenate([a[:6].reshape(-1, 3), a[-6:].reshape(-1, 3), a[:, :6].reshape(-1, 3), a[:, -6:].reshape(-1, 3)]), 0)
    lum = a.mean(2); far = np.abs(a - bg).max(2)
    short = name.split('/')[-1]; thr, gap = STRICT.get(short, (26, 0)); paper = far < thr
    if name.split('/')[0] in ('kumula', 'posypka', 'claudie'): paper |= (a.min(2) > 150) & (a[..., 0] - a[..., 2] > 8) & (a[..., 0] - a[..., 2] < 75) & (a[..., 0] > 205)  # i béžový stín pod nohama
    if short in GLOW:  # záře kolem svítící věci je taky pozadí
        gx0, gy0, gx1, gy1, gb = [*GLOW[short], 105][:5]; area = np.zeros((h, w), bool); area[int(gy0 * h):int(gy1 * h), int(gx0 * w):int(gx1 * w)] = True
        paper |= area & (a[..., 0] > 236) & (a[..., 1] > 214) & (a[..., 2] > gb)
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


def taller(im, y0, y1, n):
    a = np.asarray(im); h = a.shape[0]; y0, y1 = round(y0 * h), round(y1 * h); part = a[y0:y1]
    return Image.fromarray(np.vstack([part if k % 2 else part[::-1] for k in range(n, 0, -1)] + [a[y0:]]) if n else a)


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


def collar(im):
    """Tyč volantu se v obrázku rozpíjí: rovně ji uřízne a na konec dá objímku, kterou vede do palubní desky."""
    a = np.asarray(im).copy(); y, x = np.mgrid[0:im.height, 0:im.width]; a[(-.88 * x + .47 * y) > 96] = 0
    big = Image.new('RGBA', (200, 320)); d = ImageDraw.Draw(big); d.ellipse([20, 10, 150, 310], fill='#2f3b4c', outline='#3a2a30', width=10); d.ellipse([52, 40, 142, 280], fill='#5b6f8a')
    ring = big.rotate(-28, Image.BICUBIC, expand=True); ring = ring.resize((round(ring.width / 3.4), round(ring.height / 3.4)), Image.LANCZOS)
    out = Image.new('RGBA', im.size); out.paste(ring, (max(0, 66 - ring.width // 2), 336 - ring.height // 2), ring); out.alpha_composite(Image.fromarray(a, 'RGBA')); return out


for key, (src, rows, big) in SHEETS.items():
    if len(sys.argv) > 4 and key not in sys.argv[4:]: continue
    img = np.asarray(Image.open(src).convert('RGB')); H, W = img.shape[:2]
    if key in BOXES: todo = {f'{FOLDER.get(key, key)}/{n}': [round(b[0] * W), round(b[1] * H), round(b[2] * W), round(b[3] * H)] for n, b in BOXES[key].items()}
    else:
        pets = key.startswith('zvir'); d = 'zviratka' if pets else 'veci'
        todo = {f'{d}/{n}': [max(0, b[0] - 14), max(0, b[1] - 14), min(W, b[2] + 14), min(H, b[3] + 14)] for n, b in find(img, rows, pets).items()}
    for n, b in todo.items():
        im = cut(img, b, n); im = im.transpose(Image.FLIP_LEFT_RIGHT) if n.split('/')[1] in FLIP else im; im = im.crop((0, 0, im.width, round(im.height * CROP.get(n.split('/')[1], 1)))); im = taller(im, *TALL[n.split('/')[1]]) if n.split('/')[1] in TALL else im; im = place(im, n.split('/')[1]) if n.split('/')[0] in ('veci', 'straznici') else shrink(im, big); im = collar(im) if n.endswith('volant-auto') else im; f = f'{OUT}/{n}.webp'; os.makedirs(os.path.dirname(f), exist_ok=True)
        im.save(f, quality=86, method=6); print(n, im.size, os.path.getsize(f) // 1024, 'kB')

# Houpací síť: kůly stojí a látka se houpe, proto jsou to dva obrázky (js/modules/home.js, .cradle)
if os.path.exists(f'{OUT}/veci/hamaka.webp'):
    a = np.asarray(Image.open(f'{OUT}/veci/hamaka.webp').convert('RGBA')); y, x = np.mgrid[0:440, 0:440] * 2.; left = 97 + (y - 345) * .093; right = 803 - (y - 345) * .103
    cloth = (x > np.where(y < 455, 122, left + 5)) & (x < np.where(y < 455, 777, right - 5)) & (y > 420); post = ((x > left - 62) & (x < left + 3)) | ((x > right - 3) & (x < right + 61))
    poles, net = a.copy(), a.copy(); poles[cloth | ((y > 805) & ~post)] = 0; net[~cloth | (y > 815)] = 0
    for n, p in (('kuly', poles), ('sit', net)): Image.fromarray(p).save(f'{OUT}/veci/hamaka-{n}.webp', quality=88, method=6)
