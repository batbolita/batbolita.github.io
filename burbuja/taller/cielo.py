"""Recorta del cielo 8K (Poly Haven, CC0) el trozo que se ve.

Uso: python cielo.py cielo_8k.hdr ../img
cielo.webp abarca 118 grados de ancho y de 0 a 34 de alto; abajo del todo, el horizonte.
"""
import sys

import bpy
import numpy as np
from PIL import Image

im = bpy.data.images.load(sys.argv[1])
w, h = im.size
a = np.empty(w * h * 4, 'f4')
im.pixels.foreach_get(a)
a = a.reshape(h, w, 4)[:, :, :3]                    # la fila 0 es la de abajo
CENTRO, ANCHO, ALTO = .273, 118 / 360, 34 / 180
x0 = int((CENTRO - ANCHO / 2) * w)
y0 = int(.5 * h) + int(h * .4 / 180)
t = np.take(a, np.arange(x0, x0 + int(ANCHO * w)), axis=1, mode='wrap')[y0:y0 + int(ALTO * h)][::-1].copy()

t *= .36 / np.median(t)
luz = t @ [.2126, .7152, .0722]
t = luz[..., None] + (t - luz[..., None]) * 1.22    # algo más de color, como una diapositiva
t = np.clip(t * [.84, 1.0, 1.03], 0, None)          # del violeta al azul limpio
t = np.clip((t * (2.51 * t + .03)) / (t * (2.43 * t + .59) + .14), 0, 1) ** (1 / 2.2)
f = Image.fromarray((t * 255).astype('uint8')).resize((2560, round(2560 * t.shape[0] / t.shape[1])), Image.LANCZOS)
f.save(f'{sys.argv[2]}/cielo.webp', quality=82, method=6)
print(f.size)
