"""Modela los peces y pinta sus texturas. No hay fotos: todo sale de aquí.

Uso: python peces.py ../peces
Por cada especie escribe:
  <id>.bin       malla (ver `guardar_malla`)
  <id>-piel.webp color: arriba el cuerpo, abajo las aletas (con transparencia)
  <id>-datos.webp relieve (R), plata (G) y sombra (B) del cuerpo
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy.interpolate import PchipInterpolator
from scipy.ndimage import gaussian_filter, map_coordinates

AN, AL = 1024, 512           # textura del cuerpo
rng = np.random.default_rng(7)


def hexa(h):
    return np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)]) / 255.0


def paso(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def ruido(forma, celdas, octavas=4, semilla=0):
    """Ruido suave de 0 a 1. celdas: (en vertical, en horizontal)."""
    r = np.random.default_rng(semilla)
    total, amp, suma = np.zeros(forma), 1.0, 0.0
    for o in range(octavas):
        cy, cx = max(2, int(celdas[0] * 2**o)), max(2, int(celdas[1] * 2**o))
        g = r.random((cy + 3, cx + 3))
        yy, xx = np.meshgrid(np.linspace(1, cy, forma[0]), np.linspace(1, cx, forma[1]), indexing='ij')
        total += amp * map_coordinates(g, [yy, xx], order=3, mode='nearest')
        suma += amp
        amp *= 0.5
    return total / suma


# ---------------------------------------------------------------- especies
# Perfiles medidos sobre la anatomía de cada pez, en largos de cuerpo.
# s va del morro (0) al final del pedúnculo (1).
ESPECIES = {
    'mandarino': dict(  # carpín dorado, variedad cometa
        s=[0, .02, .06, .12, .22, .36, .52, .68, .82, .93, 1],
        arriba=[.0, .032, .066, .105, .165, .205, .195, .145, .092, .068, .07],
        abajo=[.0, .034, .062, .092, .142, .19, .195, .15, .09, .062, .066],
        ancho=[.0, .03, .052, .074, .1, .112, .1, .07, .04, .022, .014],
        ojo=(.125, .022, .031), agalla=.265, escama=.034,
        lomo='#c23a04', flanco='#ff7a12', vientre='#ffc15a', plata=.55,
        aletas=dict(color='#ff7d1c', punta='#ffd9a8', alfa=.62),
        cola=dict(tipo='cometa', largo=.62, abre=.42, horquilla=.5),
        dorsal=dict(s0=.34, s1=.78, alto=.19, forma='vela', cae=.5),
        anal=dict(s0=.72, s1=.86, alto=.16, forma='pico', cae=.7),
        pectoral=dict(s=.28, y=-.07, largo=.17, ancho=.1), pelvica=dict(s=.45, largo=.15, ancho=.085)),
    'celeste': dict(  # tetra neón
        s=[0, .02, .06, .12, .22, .36, .52, .68, .82, .93, 1],
        arriba=[.0, .026, .05, .076, .11, .132, .122, .092, .062, .046, .047],
        abajo=[.0, .03, .055, .08, .115, .138, .128, .086, .054, .044, .046],
        ancho=[.0, .024, .042, .055, .064, .066, .056, .04, .024, .014, .01],
        ojo=(.115, .012, .042), agalla=.25, escama=.03,
        lomo='#3d4a35', flanco='#7f8f8c', vientre='#d3dcd8', plata=.5,
        aletas=dict(color='#dfeeee', punta='#ffffff', alfa=.3),
        cola=dict(tipo='horquilla', largo=.27, abre=.19, horquilla=.55),
        dorsal=dict(s0=.45, s1=.57, alto=.15, forma='pico', cae=.75),
        anal=dict(s0=.6, s1=.85, alto=.1, forma='pico', cae=.55),
        pectoral=dict(s=.27, y=-.06, largo=.11, ancho=.045), pelvica=dict(s=.44, largo=.1, ancho=.045)),
    'limon': dict(  # pez mariposa amarillo
        s=[0, .02, .06, .11, .2, .34, .5, .66, .82, .93, 1],
        arriba=[.0, .018, .04, .085, .19, .3, .335, .285, .16, .068, .06],
        abajo=[.0, .02, .038, .068, .15, .25, .3, .27, .155, .064, .058],
        ancho=[.0, .015, .03, .05, .074, .086, .08, .058, .034, .018, .012],
        ojo=(.135, .034, .034), agalla=.275, escama=.036,
        lomo='#f0a400', flanco='#ffce08', vientre='#ffe56a', plata=.25,
        aletas=dict(color='#ffc60a', punta='#ffe98a', alfa=.82),
        cola=dict(tipo='abanico', largo=.2, abre=.12, horquilla=.04),
        dorsal=dict(s0=.24, s1=.95, alto=.12, forma='larga', cae=.55),
        anal=dict(s0=.6, s1=.95, alto=.13, forma='larga', cae=.55),
        pectoral=dict(s=.3, y=-.04, largo=.15, ancho=.08), pelvica=dict(s=.38, largo=.17, ancho=.06)),
    'farolillo': dict(  # pez ángel de agua dulce
        s=[0, .02, .06, .12, .22, .36, .52, .68, .82, .93, 1],
        arriba=[.0, .026, .06, .115, .215, .325, .385, .31, .17, .072, .066],
        abajo=[.0, .028, .058, .1, .19, .3, .37, .31, .17, .07, .064],
        ancho=[.0, .02, .038, .054, .068, .074, .066, .048, .028, .016, .011],
        ojo=(.135, .026, .037), agalla=.28, escama=.026,
        lomo='#7d8067', flanco='#dfe4df', vientre='#fbfdfb', plata=.9,
        aletas=dict(color='#cfd6d4', punta='#eef3f3', alfa=.6),
        cola=dict(tipo='abanico', largo=.3, abre=.2, horquilla=.12),
        dorsal=dict(s0=.42, s1=.93, alto=.5, forma='hoz', cae=.8),
        anal=dict(s0=.45, s1=.93, alto=.56, forma='hoz', cae=.8),
        pectoral=dict(s=.31, y=-.03, largo=.15, ancho=.07), pelvica=dict(s=.38, largo=.6, ancho=.012)),
    'menta': dict(  # damisela verde azulada
        s=[0, .02, .06, .12, .22, .36, .52, .68, .82, .93, 1],
        arriba=[.0, .036, .072, .112, .168, .212, .206, .155, .094, .064, .062],
        abajo=[.0, .036, .07, .104, .152, .198, .2, .15, .09, .06, .058],
        ancho=[.0, .028, .05, .066, .08, .086, .076, .054, .032, .018, .012],
        ojo=(.125, .024, .042), agalla=.27, escama=.042,
        lomo='#0f8f86', flanco='#4fe0bd', vientre='#d6fff0', plata=.75,
        aletas=dict(color='#8ff0d8', punta='#d8fff6', alfa=.42),
        cola=dict(tipo='horquilla', largo=.36, abre=.26, horquilla=.62),
        dorsal=dict(s0=.3, s1=.82, alto=.13, forma='larga', cae=.6),
        anal=dict(s0=.6, s1=.84, alto=.14, forma='pico', cae=.65),
        pectoral=dict(s=.29, y=-.03, largo=.18, ancho=.08), pelvica=dict(s=.38, largo=.17, ancho=.05)),
    'globo': dict(  # pez globo de puntos
        s=[0, .02, .06, .12, .22, .36, .52, .68, .82, .93, 1],
        arriba=[.0, .044, .078, .118, .17, .2, .192, .15, .1, .072, .068],
        abajo=[.0, .046, .08, .125, .2, .255, .24, .165, .09, .064, .062],
        ancho=[.0, .042, .074, .112, .158, .182, .168, .118, .062, .034, .022],
        ojo=(.19, .085, .046), agalla=.33, escama=0,
        lomo='#5c6a2c', flanco='#c9c56c', vientre='#fbfbf2', plata=.08,
        aletas=dict(color='#e3cf6a', punta='#f5ecb8', alfa=.6),
        cola=dict(tipo='abanico', largo=.27, abre=.12, horquilla=-.12),
        dorsal=dict(s0=.7, s1=.8, alto=.15, forma='pala', cae=.6),
        anal=dict(s0=.72, s1=.81, alto=.13, forma='pala', cae=.6),
        pectoral=dict(s=.36, y=-.03, largo=.13, ancho=.13), pelvica=None),
    'cometa': dict(  # cometa sarasa: blanco y rojo, colas largas
        s=[0, .02, .06, .12, .22, .36, .52, .68, .82, .93, 1],
        arriba=[.0, .03, .06, .096, .146, .18, .17, .126, .082, .062, .062],
        abajo=[.0, .032, .058, .086, .13, .168, .17, .13, .08, .056, .058],
        ancho=[.0, .028, .05, .07, .092, .102, .09, .062, .036, .02, .013],
        ojo=(.125, .02, .03), agalla=.265, escama=.033,
        lomo='#ece6e2', flanco='#fbf6f1', vientre='#ffffff', plata=.7,
        aletas=dict(color='#fff4ee', punta='#ffffff', alfa=.46),
        cola=dict(tipo='cometa', largo=.95, abre=.5, horquilla=.52),
        dorsal=dict(s0=.34, s1=.78, alto=.25, forma='vela', cae=.55),
        anal=dict(s0=.72, s1=.86, alto=.24, forma='pico', cae=.75),
        pectoral=dict(s=.28, y=-.065, largo=.2, ancho=.1), pelvica=dict(s=.45, largo=.2, ancho=.09)),
}


class Cuerpo:
    """Superficie del cuerpo. v va de 0 (lomo) a 1 (vientre)."""

    def __init__(self, e):
        s = np.array(e['s']) ** 0.5      # en raíz: el morro sale redondo
        self.f = {k: PchipInterpolator(s, e[k]) for k in ('arriba', 'abajo', 'ancho')}

    def perfil(self, s):
        r = np.sqrt(np.clip(s, 0, 1))
        return self.f['arriba'](r), self.f['abajo'](r), self.f['ancho'](r)

    def punto(self, s, v):
        a, b, w = self.perfil(s)
        ang = np.pi * v
        c = np.cos(ang)
        y = np.where(c > 0, a * c, b * c)
        z = w * np.sin(ang) ** np.where(c > 0, 0.86, 0.78)
        return 0.5 - s, y, z


# ---------------------------------------------------------------- piel

def escamas(X, Y, talla, inicio):
    """Escamas montadas como tejas: la de delante tapa a la de detrás.
    Devuelve relieve, borde y un número al azar por escama."""
    dx, dy = talla * 0.62, talla * 0.5
    fila = np.round(Y / dy)
    mejor = np.full(X.shape, 1e9)
    alto, borde, suerte = np.zeros(X.shape), np.zeros(X.shape), np.zeros(X.shape)
    for df in (-1, 0, 1):
        f = fila + df
        corr = np.where(f % 2 == 0, 0, 0.5)
        base = np.floor(X / dx - corr)
        for dc in (1, 0, -1, -2):          # de atrás adelante; gana la primera por delante
            cx = (base + dc + corr) * dx
            cy = f * dy
            rx = (X - cx) / (talla * 0.86)
            ry = (Y - cy) / (talla * 0.6)
            r = np.sqrt(np.clip(rx, 0, 9) ** 2 + ry**2)
            dentro = (r < 1) & (rx > -0.35) & (cx < mejor - 1e-9)
            mejor = np.where(dentro, cx, mejor)
            alto = np.where(dentro, 0.25 + 0.75 * r**1.5, alto)
            borde = np.where(dentro, paso(0.72, 1.0, r), borde)
            h = np.sin(np.round(cx / dx * 2) * 127.1 + f * 311.7) * 43758.5453
            suerte = np.where(dentro, h - np.floor(h), suerte)
    k = paso(inicio, inicio + 0.05, X)
    return alto * k, borde * k, 0.5 + (suerte - 0.5) * k


def pintar_cuerpo(nombre, e, cuerpo):
    s = np.linspace(0, 1, AN)[None, :].repeat(AL, 0)
    v = np.linspace(0, 1, AL)[:, None].repeat(AN, 1)
    _, y, z = cuerpo.punto(s, v)
    # Longitud real sobre la piel, contada desde la línea lateral
    arco = np.cumsum(np.hypot(np.diff(y, axis=0, prepend=y[:1]), np.diff(z, axis=0, prepend=z[:1])), 0)
    medio = np.take_along_axis(arco, np.full((1, AN), AL // 2), 0)
    Y = arco - medio
    a, b, _ = cuerpo.perfil(s)
    alt = np.where(y > 0, y / np.maximum(a, 1e-4), y / np.maximum(b, 1e-4))   # 1 lomo, -1 vientre
    F = (AL, AN)
    lento, fino = ruido(F, (4, 8), 4, 1), ruido(F, (60, 120), 3, 2)

    c = np.zeros(F + (3,))
    lomo, flanco, vientre = (hexa(e[k]) for k in ('lomo', 'flanco', 'vientre'))
    onda = alt + (lento - 0.5) * 0.35
    c[:] = flanco
    c += (lomo - flanco) * paso(0.1, 0.95, onda)[..., None]
    c += (vientre - flanco) * paso(-0.15, -0.85, onda)[..., None]

    agalla = e['agalla'] - 0.075 * np.abs((v - 0.6) / 0.42) ** 2      # curva del opérculo
    cabeza = paso(0.012, -0.012, s - agalla)
    alto, borde, suerte = np.zeros(F), np.zeros(F), np.full(F, 0.5)
    if e['escama']:
        # Más pequeñas hacia la cola: se deforma la coordenada, no la escama
        X = np.where(s < .5, s, .5 + (s - .5) * 1.18)
        alto, borde, suerte = escamas(X, Y * (1 + .25 * paso(.5, 1, s)), e['escama'], e['agalla'] - .1)
        fuera = 1 - cabeza
        alto, borde, suerte = alto * fuera, borde * fuera, .5 + (suerte - .5) * fuera

    plata = np.full(F, e['plata'])
    MANCHAS[nombre](c, s, v, y, alt, lento, fino, plata)

    # Cada escama, con su tono; el filo, más oscuro por arriba
    c *= (1 + (suerte - 0.5) * 0.34)[..., None]
    c *= (1 - borde * (0.13 + 0.3 * paso(-0.3, 0.8, alt)))[..., None]
    c *= (0.93 + 0.14 * fino)[..., None]
    plata *= (0.72 + 0.56 * suerte) * (1 - 0.5 * borde)

    # Línea lateral
    ll = np.abs(Y - 0.02 * np.sin(s * 5)) < 0.0035
    poros = ll & (np.sin(s * 400) > 0.1) & (s > e['agalla'] + .02) & (s < .97)
    c[poros] *= 0.72

    # Cabeza: opérculo, preopérculo, boca y orificio nasal
    relieve = alto * 0.55
    filo = np.exp(-((s - agalla) / 0.006) ** 2) * paso(0.16, 0.26, v) * paso(0.97, 0.88, v)
    pre = np.exp(-((s - agalla + 0.075 + 0.05 * (v - .5)) / 0.006) ** 2) * paso(0.42, 0.52, v) * paso(0.88, 0.78, v)
    c *= (1 - 0.34 * filo - 0.12 * pre)[..., None]
    sombra = 1 - 0.42 * np.exp(-np.clip(s - agalla, 0, 1) / 0.018) * (s > agalla) * paso(0.16, 0.26, v)
    relieve += cabeza * 0.62 + pre * -0.1 - 0.35 * filo
    relieve += cabeza * 0.12 * ruido(F, (22, 60), 3, 5)
    if True:
        boca_s = 0.052 if nombre != 'globo' else 0.03
        linea = np.exp(-((y + 0.012 + 0.25 * s**1.1 * (0.4 if nombre in ('limon', 'globo') else 1)) / 0.0042) ** 2) * paso(boca_s, boca_s - .012, s)
        c *= (1 - 0.72 * linea)[..., None]
        relieve -= 0.5 * linea
        labio = np.exp(-((s - .012) / .012) ** 2)
        c += labio[..., None] * 0.05
        nx, ny = e['ojo'][0] * .52, e['ojo'][1] + .022
        nariz = np.exp(-(((s - nx) / .006) ** 2 + ((y - ny) / .005) ** 2))
        c *= (1 - .6 * nariz)[..., None]
        relieve -= .3 * nariz
    # El final del cuerpo se deshace en los radios de la cola
    raices = paso(.5, .8, np.abs(((v * 15) % 1) - .5) * 2)
    k = paso(.93, .985, s) * (.55 + .45 * raices)
    c += (hexa(e['aletas']['color']) * (.75 + .3 * raices)[..., None] - c) * k[..., None]
    plata *= 1 - .8 * k
    # Órbita del ojo
    ox, oy, ro = e['ojo']
    d = np.hypot(s - ox, y - oy) / ro
    c *= (1 - 0.45 * np.exp(-((d - 1.04) / 0.13) ** 2))[..., None]
    sombra *= 1 - 0.4 * np.exp(-((d - 1.06) / 0.16) ** 2)
    relieve += .12 * np.exp(-((d - 1.35) / .2) ** 2)
    plata *= 1 - 0.55 * cabeza
    relieve = gaussian_filter(relieve, 0.7)
    datos = np.stack([np.clip(relieve, 0, 1), np.clip(plata, 0, 1), np.clip(sombra, 0, 1)], -1)
    return np.clip(c, 0, 1), datos


def mezcla(c, color, k):
    c += (hexa(color) - c) * np.clip(k, 0, 1)[..., None]


def m_mandarino(c, s, v, y, alt, lento, fino, plata):
    mezcla(c, '#e2540a', paso(.55, .75, lento) * .5)
    mezcla(c, '#ffd68a', paso(.0, -.5, alt) * paso(.35, .2, s) * .6)


def m_celeste(c, s, v, y, alt, lento, fino, plata):
    # Franja azul eléctrico del ojo a la aleta adiposa, y roja en la mitad trasera
    centro = .042 - .035 * s
    azul = np.exp(-((y - centro) / (.026 - .008 * s)) ** 4) * paso(.03, .08, s) * paso(.86, .78, s)
    rojo = paso(centro - .012, centro - .03, y) * paso(.42, .5, s) * paso(1.1, .96, s) * paso(-1.02, -.86, alt)
    mezcla(c, '#e0131f', rojo * .96)
    mezcla(c, '#11b6ff', azul)
    mezcla(c, '#9ff7ff', azul * paso(.45, .7, fino) * .55)
    plata[:] = np.where(azul > .3, 1, plata)
    plata *= 1 - .6 * rojo


def m_limon(c, s, v, y, alt, lento, fino, plata):
    # Banda oscura sobre el ojo, ocelo y rayas finas naranjas
    banda = np.exp(-((s - .135 - .05 * np.clip(y, 0, 1)) / .03) ** 4) * paso(-.9, -.6, alt)
    rayas = .5 + .5 * np.sin((s * .75 - y * .45) * 128)
    mezcla(c, '#e07c00', paso(.62, .95, rayas) * paso(.28, .36, s) * paso(.95, .8, s) * .55)
    mezcla(c, '#fff6cf', paso(.12, .05, s) * .7)
    mezcla(c, '#14182c', banda * .95)
    mezcla(c, '#fffbe6', (np.exp(-((s - .182 - .05 * np.clip(y, 0, 1)) / .008) ** 2) + np.exp(-((s - .088 - .05 * np.clip(y, 0, 1)) / .008) ** 2)) * .75 * paso(-.9, -.6, alt))
    mezcla(c, '#17203a', np.exp(-((s - .955) / .022) ** 4) * .9)


def m_farolillo(c, s, v, y, alt, lento, fino, plata):
    for x0, w, k in ((.14, .016, .9), (.43, .026, .93), (.76, .03, .93), (.985, .014, .8)):
        b = np.exp(-((s - x0 - .05 * (np.abs(alt) ** 2) * (x0 > .3) + (lento - .5) * .03) / w) ** 4)
        mezcla(c, '#15161a', b * k)
        plata *= 1 - .75 * b
    mezcla(c, '#c79a3c', paso(.35, .9, alt) * paso(.35, .15, s) * .5)


def m_menta(c, s, v, y, alt, lento, fino, plata):
    mezcla(c, '#19b7d8', paso(.45, .7, lento) * paso(-.3, .5, alt) * .55)
    mezcla(c, '#1a9fc0', np.exp(-((y - .03 - .1 * s) / .006) ** 2) * paso(.16, .05, s) * .8)


def m_globo(c, s, v, y, alt, lento, fino, plata):
    r = np.random.default_rng(3)
    k = np.zeros(c.shape[:2])
    for _ in range(330):
        ps, py = r.random(), r.uniform(-.06, .24)
        rad = r.uniform(.006, .0135) * (1 - .3 * ps)
        k = np.maximum(k, paso(rad, rad * .6, np.hypot(s - ps, (y - py) * 1.05)))
    mezcla(c, '#23331a', k * paso(-.42, -.05, alt) * .92)
    mezcla(c, '#8a8f3a', paso(.5, .72, lento) * paso(-.1, .4, alt) * .5)


def m_cometa(c, s, v, y, alt, lento, fino, plata):
    n = ruido(c.shape[:2], (2.2, 4.5), 5, 21)
    k = paso(.5, .545, n + .16 * paso(-.5, .9, alt) - .05)
    k = np.maximum(k, paso(.13, .1, s + .1 * (alt < 0) + (lento - .5) * .06) * paso(-.2, .1, alt))
    mezcla(c, '#e2260c', k * .97)
    mezcla(c, '#ff5a1a', k * paso(.4, .8, fino) * .35)
    mezcla(c, '#ffd9cc', paso(.2, .12, s) * (1 - k) * .5)
    plata *= 1 - .35 * k


MANCHAS = {k[2:]: f for k, f in list(globals().items()) if k.startswith('m_')}


# ---------------------------------------------------------------- aletas
# En la textura: columnas = a lo ancho de la aleta (v), filas = del nacimiento a la punta (u).

def pintar_aleta(nombre, e, radios, dureza, semilla, ancho=256, alto=256, cola=False):
    a = e['aletas']
    v = np.linspace(0, 1, ancho)[None, :].repeat(alto, 0)
    u = np.linspace(0, 1, alto)[:, None].repeat(ancho, 1)
    ond = ruido((alto, ancho), (4, 6), 3, semilla)
    vv = v * radios + (ond - .5) * .35
    # Cada radio se abre en dos y luego en cuatro hacia la punta
    f1 = np.abs(((vv) % 1) - .5) * 2
    f2 = np.abs(((vv * 2) % 1) - .5) * 2
    f4 = np.abs(((vv * 4) % 1) - .5) * 2
    k1, k2 = paso(.25, .45, u), paso(.6, .8, u)
    raya = (1 - k1) * paso(.6, .95, f1) + k1 * (1 - k2) * paso(.55, .95, f2) + k2 * paso(.5, .95, f4)
    artejos = .82 + .18 * paso(-.2, .4, np.sin(u * 95 + np.floor(vv * 2) * 2))
    raya *= artejos
    color, punta = hexa(a['color']), hexa(a['punta'])
    c = color + (punta - color) * (paso(.3, 1, u) ** 1.3)[..., None]
    c = c * (.8 + .34 * raya + .12 * ond)[..., None]
    alfa = a['alfa'] * (1 - .5 * u) * (.62 + .2 * ond) + raya * (.62 - .22 * u) * (.45 + .55 * a['alfa'])
    alfa = np.maximum(alfa, paso(.12, 0, u))
    # Borde deshilachado
    r = np.random.default_rng(semilla)
    mella = np.interp(np.linspace(0, 1, ancho), np.linspace(0, 1, radios * 4 + 1), r.random(radios * 4 + 1))
    tope = 1 - .055 * mella - .045 * (1 - raya[-1])
    alfa *= paso(0, .02, tope[None, :] - u)
    alfa *= paso(0, .012, v) * paso(1, .988, v)
    if nombre == 'cometa':
        m = ruido((alto, ancho), (3, 3), 4, semilla + 9)
        k = paso(.52, .6, m + .28 * (1 - u) - .1)[..., None]
        c += (hexa('#e8351a') - c) * k * .9
    if nombre == 'mandarino':
        c += (hexa('#fff0da') - c) * (paso(.6, 1, u + (ond - .5) * .4) * .55)[..., None]
    if nombre == 'farolillo':
        for x0 in (.3, .62, .88):
            k = np.exp(-((u - x0 + (ond - .5) * .1) / .055) ** 2)[..., None]
            c += (hexa('#17191d') - c) * k * .72
            alfa = np.clip(alfa + k[..., 0] * .3 * (alfa > .05), 0, 1)
    if nombre == 'limon' and cola:
        k = (np.exp(-((u - .62) / .06) ** 4))[..., None]
        c += (hexa('#1b2030') - c) * k * .85
        c += (hexa('#fff8d8') - c) * (paso(.7, .8, u))[..., None] * .9
    if nombre == 'celeste':
        c += (hexa('#ff3b3b') - c) * (paso(.3, 0, u) * .5 if cola else np.zeros_like(u))[..., None]
    return np.concatenate([np.clip(c, 0, 1), np.clip(alfa, 0, 1)[..., None]], -1)


def largo_radio(forma, v, alto):
    """Cuánto mide el radio de la aleta en cada punto v, de delante atrás."""
    if forma == 'vela':
        return alto * (paso(-.02, .16, v) * (1 - .55 * v) + .12 * np.exp(-((v - .16) / .1) ** 2))
    if forma == 'pico':
        return alto * paso(-.02, .22, v) * (1 - .62 * v)
    if forma == 'larga':
        return alto * paso(-.08, .2, v) * (.72 + .5 * paso(.45, .82, v)) * (1 - .55 * paso(.88, 1, v))
    if forma == 'hoz':
        return alto * (.1 + .9 * paso(0, .3, v) * np.exp(-(np.clip(v - .3, 0, 1) / .2) ** 1.2) + .12 * paso(.4, .8, v))
    return alto * np.sqrt(np.clip(1 - (2 * v - 1) ** 2 * .75, 0, 1))      # pala


# ---------------------------------------------------------------- malla
CUERPO, ALETA, OJO, PECTORAL = 0, 1, 2, 3


class Malla:
    def __init__(self):
        self.p, self.n, self.uv, self.m, self.i = [], [], [], [], []
        self.total = 0

    def rejilla(self, P, N, UV, M, girar=False):
        """P: (filas, columnas, 3). M: (material, flexión, retraso, lado) por vértice."""
        f, k = P.shape[:2]
        idx = np.arange(f * k).reshape(f, k) + self.total
        a, b, c, d = idx[:-1, :-1], idx[:-1, 1:], idx[1:, :-1], idx[1:, 1:]
        t = np.stack([a, c, b, b, c, d], -1).reshape(-1, 3)
        if girar:
            t = t[:, ::-1]
        self.i.append(t)
        for l, x, n in ((self.p, P, 3), (self.n, N, 3), (self.uv, UV, 2), (self.m, M, 4)):
            l.append(np.broadcast_to(x, (f, k, n)).reshape(-1, n))
        self.total += f * k

    def todo(self):
        return [np.concatenate(x) for x in (self.p, self.n, self.uv, self.m, self.i)]


def normales(P):
    du = np.gradient(P, axis=1)
    dv = np.gradient(P, axis=0)
    n = np.cross(du, dv)
    return n / np.maximum(np.linalg.norm(n, axis=-1, keepdims=True), 1e-9)


# Recuadros de la mitad de abajo de la textura (x0, x1), de 0 a 1
HUECO = {'cola': (0, .25), 'dorsal': (.25, .5), 'anal': (.5, .75), 'par': (.75, 1)}


def uv_aleta(cual, u, v):
    x0, x1 = HUECO[cual]
    m = .006
    return np.stack([x0 + m + (x1 - x0 - 2 * m) * v, .504 + .49 * u], -1)


def modelar(nombre, e, fino=1):
    cuerpo = Cuerpo(e)
    m = Malla()
    # Cuerpo, un costado y su espejo
    ns, nv = 46 * fino, 24 * fino
    s = np.linspace(0, 1, ns) ** 1.35
    v = np.linspace(0, 1, nv)
    S, V = np.meshgrid(s, v)
    x, y, z = cuerpo.punto(S, V)
    for lado in (1, -1):
        P = np.stack([x, y, z * lado], -1)
        N = normales(P)
        N *= np.sign((N * np.stack([0 * x, y, z * lado], -1)).sum(-1).mean()) or 1
        N[:, 0] = [1, 0, 0]
        N[0, 1:, 2] = 0
        N[-1, 1:, 2] = 0
        N /= np.linalg.norm(N, axis=-1, keepdims=True)
        m.rejilla(P, N, np.stack([S, V * .496 + .002], -1), [CUERPO, 0, 0, lado], lado < 0)

    def hoja(cual, base, punta, flex, material=ALETA, lado=0, comba=0.0, nu=12, nv=16, retraso=0.0):
        """Lámina entre la curva base(v) y la curva punta(v)."""
        u = np.linspace(0, 1, nu * fino)[:, None]
        w = np.linspace(0, 1, nv * fino)[None, :]
        B, T = base(w[0]), punta(w[0])
        P = B[None] + (T - B)[None] * u[..., None]
        P[..., 2] += comba * np.sin(np.pi * w) * u**1.5
        N = normales(P)
        if N[..., 2].mean() < 0:
            N = -N
        U = np.broadcast_to(u, P.shape[:2])
        W = np.broadcast_to(w, P.shape[:2])
        M = np.stack([np.full(U.shape, material), U * flex, W * .6 + retraso, np.full(U.shape, lado)], -1)
        m.rejilla(P, N, uv_aleta(cual, U, W), M)

    # Cola
    c = e['cola']
    _, _, _ = cuerpo.perfil(1.0)
    hp = float(cuerpo.perfil(.945)[0])

    def base_cola(w):
        t = 1 - 2 * w
        return np.stack([-.445 + 0 * w, hp * .93 * t, 0 * w], -1)

    def punta_cola(w):
        t = 1 - 2 * w
        h = c['horquilla']
        largo = c['largo'] * (1 - h * (1 - np.abs(t) ** (1.25 if c['tipo'] != 'abanico' else 2)))
        if c['tipo'] == 'cometa':
            largo = largo * (1 - .16 * (t < 0) * np.abs(t))
        y = np.sign(t) * np.abs(t) ** .8 * c['abre']
        return np.stack([-.5 - largo, y, 0 * w], -1)
    hoja('cola', base_cola, punta_cola, .5 + c['largo'], nu=16, nv=22)

    # Dorsal y anal: nacen del perfil y se echan hacia atrás
    for cual, signo in (('dorsal', 1), ('anal', -1)):
        a = e[cual]

        def base(w, a=a, signo=signo):
            s = a['s0'] + (a['s1'] - a['s0']) * w
            ar, ab, _ = cuerpo.perfil(s)
            return np.stack([.5 - s, signo * (ar if signo > 0 else ab) * .965, 0 * w], -1)

        def punta(w, a=a, signo=signo, base=base):
            L = largo_radio(a['forma'], w, a['alto'])
            cae = a['cae'] * (.55 + .75 * w)
            B = base(w)
            B[:, 0] -= L * np.sin(cae) * (1.15 if a['forma'] == 'hoz' else 1)
            B[:, 1] += signo * L * np.cos(cae)
            return B
        hoja(cual, base, punta, .35 + a['alto'], nu=10, nv=22, retraso=a['s0'])

    # Pares: pectorales y pélvicas
    for lado in (1, -1):
        p = e['pectoral']
        ar, ab, an = cuerpo.perfil(p['s'])
        r = p['y'] / (ab if p['y'] < 0 else ar)
        z0 = float(an * np.sqrt(max(0, 1 - r * r))) * .97

        def base(w, p=p):
            return np.stack([.5 - p['s'] + 0 * w - .012 * w, p['y'] + (.5 - w) * p['ancho'] * .32, lado * (z0 + 0 * w)], -1)

        def punta(w, p=p, base=base):
            t = 1 - 2 * w
            L = p['largo'] * np.sqrt(np.clip(1 - .8 * (t - .25) ** 2, .05, 1))
            B = base(w)
            return B + np.stack([-L * .86, t * p['ancho'] * .5 - L * .28, lado * L * .34], -1)
        hoja('par', base, punta, 1.0, PECTORAL, lado, lado * .012, nu=9, nv=10)
        q = e['pelvica']
        if q:
            ar, ab, an = cuerpo.perfil(q['s'])

            def base2(w, q=q, ab=ab, an=an):
                return np.stack([.5 - q['s'] - .03 * w, -ab * (.95 + 0 * w), lado * (an * .22 + 0 * w)], -1)

            def punta2(w, q=q, base2=base2):
                L = q['largo'] * (1 - .5 * w)
                return base2(w) + np.stack([-L * .74 - q['ancho'] * w, -L * .66 + w * q['ancho'] * .4, lado * L * .22], -1)
            hoja('par', base2, punta2, .5 + q['largo'], ALETA, lado, nu=9, nv=8, retraso=q['s'])

    # Ojos: casquetes. El color lo pone el sombreador con estas coordenadas.
    ox, oy, ro = e['ojo']
    ar, ab, an = cuerpo.perfil(ox)
    zo = float(an * np.sqrt(max(0.05, 1 - (oy / ar) ** 2)) ** .86)
    th = np.linspace(0, np.pi * .56, 10 * fino)[:, None]
    ph = np.linspace(0, 2 * np.pi, 25 * fino)[None, :]
    for lado in (1, -1):
        n = np.stack(np.broadcast_arrays(np.sin(th) * np.cos(ph), np.sin(th) * np.sin(ph), lado * np.cos(th)), -1)
        P = np.array([.5 - ox, oy, lado * (zo - ro * .5)]) + n * ro
        uv = np.stack(np.broadcast_arrays(np.sin(th) * np.cos(ph) * .5 + .5, np.sin(th) * np.sin(ph) * .5 + .5), -1)
        m.rejilla(P, n, uv, [OJO, 0, 0, lado], lado < 0)
    return m.todo()


def guardar_malla(ruta, partes):
    """20 bytes por vértice: posición (int16 x3 / 16384), normal (int8 x3),
    uv (uint16 x2) y material, flexión, retraso y lado (uint8/int8)."""
    p, n, uv, m, i = partes
    N = len(p)
    d = np.zeros(N, dtype=[('p', '<i2', 4), ('n', 'i1', 4), ('uv', '<u2', 2), ('m', 'u1', 4)])
    d['p'][:, :3] = np.clip(np.round(p * 16384), -32767, 32767)
    d['n'][:, :3] = np.round(n * 127)
    d['uv'] = np.round(np.clip(uv, 0, 1) * 65535)
    d['m'][:, 0] = m[:, 0]
    d['m'][:, 1] = np.clip(m[:, 1] * 128, 0, 255)
    d['m'][:, 2] = np.clip(m[:, 2] * 128, 0, 255)
    d['m'][:, 3] = m[:, 3] + 1
    # Primero lo opaco (cuerpo y ojos), luego las aletas
    mat = m[i[:, 0], 0]
    opaco = (mat == CUERPO) | (mat == OJO)
    i = np.concatenate([i[opaco], i[~opaco]])
    with open(ruta, 'wb') as f:
        f.write(np.array([N, opaco.sum() * 3, len(i) * 3], '<u4').tobytes())
        f.write(d.tobytes())
        f.write(i.astype('<u2').tobytes())


def texturas(nombre, e):
    c, datos = pintar_cuerpo(nombre, e, Cuerpo(e))
    piel = np.ones((AN, AN, 4))
    piel[:AL, :, :3] = c
    d = {'cola': (17, True), 'dorsal': (15, False), 'anal': (10, False), 'par': (11, False)}
    for n, (cual, (radios, cola)) in enumerate(d.items()):
        a = pintar_aleta(nombre, e, radios, 1, 40 + n, 256, 512, cola)
        piel[AL:, n * 256:(n + 1) * 256] = a
    return piel, datos


def hacer(tarea):
    nombre, salida = tarea
    e = ESPECIES[nombre]
    guardar_malla(salida / f'{nombre}.bin', modelar(nombre, e))
    piel, datos = texturas(nombre, e)
    Image.fromarray((piel * 255).astype('uint8'), 'RGBA').save(salida / f'{nombre}-piel.webp', quality=86, method=6, exact=True)
    Image.fromarray((datos * 255).astype('uint8')).save(salida / f'{nombre}-datos.webp', quality=84, method=6)
    print(nombre, [round((salida / f'{nombre}{x}').stat().st_size / 1024) for x in ('.bin', '-piel.webp', '-datos.webp')], 'KB')


if __name__ == '__main__':
    from multiprocessing import Pool
    salida = Path(sys.argv[1] if len(sys.argv) > 1 else '../peces')
    salida.mkdir(parents=True, exist_ok=True)
    with Pool(4) as grupo:
        grupo.map(hacer, [(n, salida) for n in sys.argv[2:] or ESPECIES], chunksize=1)
