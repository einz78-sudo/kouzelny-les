#!/usr/bin/env python3
"""Před každým sloučením: sedí seznam FILES v sw.js se soubory hry a zvedlo se číslo verze?
Chybějící soubor v FILES znamená, že se nová verze do iPadu vůbec neuloží."""
import os, re, subprocess, sys
os.chdir(sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
sw = open('sw.js').read()
files = [f.removeprefix('./') for f in re.findall(r"'([^']+)'", re.search(r'const FILES = \[(.*?)\];', sw, re.S)[1])]
game = [f for f in subprocess.check_output(['git', 'ls-files'], text=True).split() if re.match(r'(js|css|img|icons)/|index\.html$|manifest\.webmanifest$', f)]
bad = [f'v sw.js je, ale soubor není: {f}' for f in files if f and not os.path.exists(f)] + [f've sw.js chybí: {f}' for f in game if f not in files]
css = re.sub(r'/\*.*?\*/', '', open('css/style.css').read(), flags=re.S)
if css.count('{') != css.count('}'): bad.append('css/style.css: nesedí počet složených závorek')
number = lambda s: re.search(r'kouzelny-les-v(\d+)', s)[1]
web = subprocess.run(['git', 'show', 'origin/main:sw.js'], capture_output=True, text=True).stdout
if web and int(number(sw)) <= int(number(web)): bad.append(f'CACHE v{number(sw)} není vyšší než na webu (v{number(web)})')
print('\n'.join(bad) or 'v pořádku'); sys.exit(bool(bad))
