"""Pasa los renders grandes a WebP. Uso: python empaquetar.py carpeta_renders ../img"""
import sys
from pathlib import Path

from PIL import Image

ent, sal = Path(sys.argv[1]), Path(sys.argv[2])
Image.open(ent / 'fondo-color.png').save(sal / 'fondo-color.webp', quality=80, method=6, alpha_quality=80)
Image.open(ent / 'fondo-datos.png').convert('RGB').resize((1280, 500), Image.LANCZOS).save(sal / 'fondo-datos.webp', quality=82, method=6)
for f in ent.glob('isla-*.png'):
    im = Image.open(f)
    if im.width < 2000:
        continue
    im.resize((1920, 720), Image.LANCZOS).save(sal / f'{f.stem}.webp', quality=80, method=6, alpha_quality=85)
    if f.stem in ('isla-bosque', 'isla-prado') and not (f.stem == 'isla-prado' and (ent / 'isla-bosque.png').exists()):
        im.resize((640, 240), Image.LANCZOS).save(sal / 'isla-lejos.webp', quality=78, method=6)
for f in sorted(sal.glob('*.webp')):
    print(f.name, f.stat().st_size // 1024, 'KB')
