"""Složí skutečné nástroje pro Hudební akademii do jednoho souboru audio/hudba/nastroje.mp3 a zapíše js/data/samples.js.
Použití: npm pack tonejs-instrument-{violin,flute,trumpet,guitar-nylon,piano}-mp3, každý rozbalit do složky podle jména a potom python3 tools/nastroje.py <složka>
Zdroj: Nicholaus Brosowsky, tonejs-instruments, nahrávky pod licencí CC BY 3.0 (musí být uvedený v README)."""
import os, subprocess, sys
import numpy as np

SRC = sys.argv[1]; ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); SR = 44100; GAP = 0.12
# nástroj: (složka, délka tónu v sekundách, dozvuk, tóny)
WHAT = {
    'housle': ('violin', 3.0, 0.15, ['C4', 'E4', 'G4', 'C5']), 'fletna': ('flute', 3.0, 0.15, ['C5', 'E5', 'A5', 'C6']), 'trubka': ('trumpet', 3.0, 0.15, ['Ds4', 'F4', 'G4', 'D5']),
    'kytara': ('guitar-nylon', 1.8, 0.5, ['Gs2', 'Cs3', 'E3', 'G3', 'B3', 'Ds4', 'Fs4', 'A4', 'Cs5']), 'klavir': ('piano', 2.2, 0.6, ['C4', 'E4', 'G4', 'C5']),
}
def key(n): return {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}[n[0]] + ('s' in n) + 12 * (int(n[-1]) - 4)  # půltóny od c1
def load(f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(float)
def env(x): return np.sqrt(np.convolve(x ** 2, np.ones(2205) / 2205, 'same'))
def off(x, k):  # o kolik je nahrávka rozladěná (poměr)
    s = x[int(0.15 * SR):][:32768]; f0 = 261.6256 * 2 ** (k / 12); S = np.abs(np.fft.rfft(s * np.hanning(len(s)), 1 << 19)); f = np.fft.rfftfreq(1 << 19, 1 / SR); m = (f > f0 * 0.965) & (f < f0 * 1.035); return f[m][S[m].argmax()] / f0
def loud(x):  # hlasitost bez hloubek, které iPad skoro nehraje
    f = np.fft.rfftfreq(len(x), 1 / SR); y = np.fft.irfft(np.fft.rfft(x) / np.sqrt(1 + (300 / np.maximum(f, 1)) ** 4), len(x)); return np.sqrt((y[:SR // 2] ** 2).mean())
parts = []; table = {}; at = 0.2
for name, (folder, dur, fade, notes) in WHAT.items():
    table[name] = []
    for n in notes:
        k = key(n); x = load(f'{SRC}/{folder}/package/{n}.mp3'); e = env(x); start = max(0, np.argmax(e > e.max() * 0.06) + int(0.02 * SR)); x = x[start:]; r = off(x, k)
        x = np.interp(np.arange(0, min(len(x) - 2, dur * SR / r), 1 / r), np.arange(len(x)), x)[:int(dur * SR)]
        x *= 0.13 / loud(x); x = np.tanh(x / 0.8) * 0.8; m = int(fade * SR); x[:44] *= np.linspace(0, 1, 44); x[-m:] *= np.linspace(1, 0, m) ** 1.5
        parts.append((at, x)); table[name].append([k, round(at, 3), round(len(x) / SR, 2)]); at += len(x) / SR + GAP; print(f'{name} {n}: {1200 * np.log2(r):+.0f} centů, {len(x) / SR:.2f} s, vrchol {np.abs(x).max():.2f}')
out = np.zeros(int(at * SR)); 
for t, x in parts: out[int(t * SR):int(t * SR) + len(x)] += x
n = int(0.05 * SR); out[n:n + 90] = 0.8  # ťuknutí na začátku: podle něj hra pozná, o kolik prohlížeč nahrávku posunul
f = f'{ROOT}/audio/hudba/nastroje.mp3'; subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '80k', '-map_metadata', '-1', f], input=out.astype(np.float32).tobytes(), check=True)
rows = '\n'.join(f"  {n}: [{', '.join(f'[{k}, {a}, {d}]' for k, a, d in v)}]," for n, v in table.items())
open(f'{ROOT}/js/data/samples.js', 'w').write(f"// Kde v souboru audio/hudba/nastroje.mp3 leží který tón: [půltóny od c1, začátek, délka v sekundách]. Vyrábí tools/nastroje.py, neupravovat ručně.\nexport const SAMPLES = {{\n{rows}\n}};\n")
print(f'{at:.1f} s, {os.path.getsize(f) // 1024} kB')
