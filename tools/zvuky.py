"""Sestříhá nahrávky do lekce Ticho a zvuky (audio/hudba/) a srovná jejich hlasitost.
Použití: npm pack game-sound-effects@0.2.6, rozbalit a potom python3 tools/zvuky.py <package/public/sounds> <hodiny.mp3> [jen tyhle zvuky]
Zdroj: balíček game-sound-effects, všechny zvuky jsou CC0 (volné dílo): kenney.nl, opengameart.org a freesound.org.
Sova howebzar (freesound 415153), včela zedkah (134813), kapky Iamgiorgio (371830), tamburína Samulis (375721, 375715).
Úder hodin je ze zvukového generátoru ElevenLabs („old wooden pendulum clock, tick tock“): vyšší tik a hlubší tak po půl sekundě."""
import os, subprocess, sys
import numpy as np

SRC = sys.argv[1]; CLOCK = os.path.abspath(sys.argv[2])
OUT = os.path.join(os.path.dirname(__file__), '..', 'audio', 'hudba'); SR = 44100; os.makedirs(OUT, exist_ok=True)
def load(f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).copy()
def cut(f, a=0, b=None, fade=0.03):
    x = load(f if os.path.isabs(f) else os.path.join(SRC, f + '.mp3'))[int(a * SR):int(b * SR) if b else None]
    n = min(int(fade * SR), len(x) // 2); x[:88] *= np.linspace(0, 1, 88); x[-n:] *= np.linspace(1, 0, n); return x
def mix(*parts):  # (začátek v sekundách, zvuk)
    out = np.zeros(max(int(t * SR) + len(x) for t, x in parts)); 
    for t, x in parts: out[int(t * SR):int(t * SR) + len(x)] += x
    return out
def tune(x, k):  # k = kolikrát výš
    return np.interp(np.arange(0, len(x) - 1, k), np.arange(len(x)), x)
def level(x, db):  # nejhlasitější čtvrtvteřina na stejnou úroveň; hluboké tóny, které iPad skoro nehraje, se nepočítají
    f = np.fft.rfftfreq(len(x), 1 / SR); y = np.fft.irfft(np.fft.rfft(x) / np.sqrt(1 + (300 / np.maximum(f, 1)) ** 4), len(x))
    n = int(0.25 * SR); e = np.convolve(y ** 2, np.ones(n) / n, 'same').max(); x = x * 10 ** (db / 20) / np.sqrt(e)
    return np.tanh(x / 0.9) * 0.9
def pulse(x, n=4, step=0.27):  # voda se v krabičce přelévá
    t = np.arange(len(x)) / SR; return x * (0.15 + np.abs(np.sin(np.pi * t / step)) ** 1.5)

TICK = cut(CLOCK, 0, 0.36, 0.2); O, F, C, R = 'opengameart/', 'freesound/', 'casino-audio/', 'rpg-audio/'; knock = [cut(f'impact-sounds/impactPlank_medium_00{i}', 0, 0.3) for i in range(3)]
MAKE = {
    'sova': (mix((0, cut(F + 'owl-1', 0.25, 1.6, 0.2)), (1.7, cut(F + 'owl-1', 2.9, 5.0, 0.3))), -13),
    'kocka': (cut(O + 'cat-1'), -14), 'vcela': (cut(F + 'bee-3', 0, 2.4, 0.4), -15), 'tikani': (mix(*[(i * 0.5, tune(TICK, 0.8 if i % 2 else 1.18)) for i in range(6)]), -17),
    'kapky': (cut(F + 'drip-1', 0.4, 3.2, 0.1), -20), 'zvonek': (mix((0, cut(O + 'bell-1', 0, 1.0, 0.5)), (0.6, cut(O + 'bell-1', 0, 1.0, 0.6))), -16),
    'dvere': (mix((0, knock[0]), (0.3, knock[1]), (0.6, knock[2])), -15), 'zaba': (mix((0, cut(O + 'frog-2')), (1.0, cut(O + 'frog-1'))), -15),
    'vitr': (cut(O + 'wind-2', 0.8, 4.2, 0.9), -16),
    'pisek': (cut(O + 'sprinkle-1', 0.2, 1.4, 0.1), -16), 'kostky': (cut(C + 'dice-shake-1', 0, 1.25, 0.1), -16), 'mince': (mix((0, cut(R + 'handleCoins')), (0.55, cut(R + 'handleCoins'))), -16),
    'voda': (pulse(cut(O + 'water_flow-1', 0.3, 1.6, 0.1)), -16), 'retizek': (mix(*[(i * 0.27, cut(O + f'chain-{k}')) for i, k in enumerate([2, 4, 2, 3])]), -16),
    'tamburina': (mix(*[(i * 0.27, cut(F + f'tambourine-{1 + i % 2}')) for i in range(4)]), -16), 'knofliky': (mix((0, cut(C + 'chips-handle-2')), (0.45, cut(C + 'chips-handle-1')), (0.8, cut(C + 'chips-handle-2'))), -16),
}
ONLY = sys.argv[3:]  # jen některé zvuky
for name, (x, db) in MAKE.items():
    if ONLY and name not in ONLY: continue
    y = level(x, db); f = f'{OUT}/{name}.mp3'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '80k', '-map_metadata', '-1', f], input=y.astype(np.float32).tobytes(), check=True)
    print(f'{name}: {len(y) / SR:.2f}, vrchol {np.abs(y).max():.2f}, {os.path.getsize(f) // 1024} kB')
