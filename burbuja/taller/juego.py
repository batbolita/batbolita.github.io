"""Lo que llevan dentro las bolas del juego y los trozos que sueltan al reventar.

Uso: python juego.py carpeta_modelos ../img [--muestras N]
Sale una sola imagen, img/juego.webp, de 8 x 7 casillas:
  fila 0     gota, hoja, sol, flor, luna y diamante
  filas 1-2  una hoja dando una vuelta en el aire, en 16 posturas
  filas 3-4  un pétalo, igual
  fila 5     esquirlas de hielo
  fila 6     cristales de amatista
"""
from objetos import *

CASILLA = 160
atlas = Image.new('RGBA', (CASILLA * 8, CASILLA * 7))


def escena(orto=2.2, cielo=1.1):
    esc = estudio(CASILLA * 2, CASILLA * 2, cielo, 4, orto)
    plato(esc, cielo)
    viva(esc)
    return esc


def casilla(esc, x, y):
    ruta = f'{TMP}/juego.png'
    render(esc, ruta)
    atlas.paste(Image.open(ruta).resize((CASILLA, CASILLA), Image.LANCZOS), (x * CASILLA, y * CASILLA))


def rejilla(n, m):
    i, j = np.meshgrid(np.arange(n - 1), np.arange(m - 1), indexing='ij')
    q = (i * m + j).ravel()
    return np.stack([q, q + 1, q + m + 1, q + m], -1)


def fina(nombre, color, transluz=.4, rug=.45):
    """Lámina que deja pasar parte de la luz: hojas y pétalos. color: (nodos) -> entrada."""
    n = Nodos(nombre)
    c = color(n)
    return n.fin(n('MixShader', Fac=transluz, i1=n('BsdfPrincipled', Base_Color=c, Roughness=rug, Coat_Weight=.4, Coat_Roughness=.2), i2=n('BsdfTranslucent', Color=c)))


# ---------------------------------------------------------------- piezas

def hoja(largo=1.0):
    u, v = np.meshgrid(np.linspace(0, 1, 90), np.linspace(-1, 1, 49), indexing='ij')
    ancho = .40 * np.sin(np.pi * u ** .80) ** .85 * (1 - .25 * u) + .006
    borde = 1 + .05 * np.abs(np.sin(u * 60)) * np.abs(v) ** 6
    x = v * ancho * borde
    z = (u - .5) * 2
    nervio = np.abs(np.sin((u * 1.0 - np.abs(v) * .16) * np.pi * 9)) ** 14 * (np.abs(v) < .93)
    centro = np.exp(-(v / .07) ** 2)
    y = .16 * np.abs(v) ** 1.4 * ancho * 2 + .22 * (u - .5) ** 2 - .035 * np.maximum(centro, nervio * .5)
    color = lambda n: n.mezcla(n.cuenta('MULTIPLY', (n('Attribute', dict(attribute_name='nervio')), 'Fac'), .75),
                              n.rampa(n('TexNoise', Scale=5.0, Detail=4.0), (.3, rgb('#4fae14')), (.7, rgb('#9be02c'))), rgb('#e4ff9a'))
    o = malla('hoja', np.stack([x, y, z], -1).reshape(-1, 3) * largo, rejilla(90, 49), fina('hoja', color), True, {'nervio': np.maximum(centro, nervio * .6).ravel()})
    return o


def petalo(largo=1.0, mat=None):
    u, v = np.meshgrid(np.linspace(0, 1, 60), np.linspace(-1, 1, 41), indexing='ij')
    ancho = .56 * np.sin(np.pi * (.06 + .80 * u) ** 1.25) ** .8 + .02
    muesca = .10 * np.exp(-(v / .22) ** 2) * u ** 6
    x = v * ancho
    z = u * (1 - .16 * v**2 * u) - muesca
    y = -.26 * u**2 + .34 * (v * ancho) ** 2 * 1.6 + .02 * np.sin(v * 14) * u
    if mat is None:
        def color(n):
            a = n('Attribute', dict(attribute_name='punta'))
            return n.rampa((a, 'Fac'), (0, rgb('#e8297f')), (.3, rgb('#f8659f')), (.75, rgb('#fb9cc4')), (1, rgb('#fcc6dd')))
        mat = fina('petalo', color, .45)
    vena = .10 * np.abs(np.sin(v * 9)) ** 8 * (1 - u)
    return malla('petalo', np.stack([x, y, z], -1).reshape(-1, 3) * largo, rejilla(60, 41), mat, True, {'punta': np.clip(u - vena, 0, 1).ravel()})


def convexa(puntos, mat, nombre='cristal'):
    from scipy.spatial import ConvexHull
    p = np.asarray(puntos, float)
    h = ConvexHull(p)
    c = h.simplices.copy()
    for k, (t, e) in enumerate(zip(c, h.equations)):
        if np.dot(np.cross(p[t[1]] - p[t[0]], p[t[2]] - p[t[0]]), e[:3]) < 0:
            c[k] = t[::-1]
    o = malla(nombre, p, c, mat, False)
    o.data.shade_flat()
    return o


def m_gema(nombre, claro, oscuro, brillo=.35):
    """Cristal tallado: cada cara con su tono y un reflejo limpio."""
    n = Nodos(nombre)
    z = n('SeparateXYZ', Vector=(n('NewGeometry'), 'Normal'))
    f = n.cuenta('ADD', n.cuenta('MULTIPLY', (z, 'X'), -.62), n.cuenta('ADD', n.cuenta('MULTIPLY', (z, 'Z'), .55), .42))
    c = n.rampa(f, (.05, rgb(oscuro)), (.5, rgb(claro)), (.95, (1, 1, 1)))
    a = n('MixShader', Fac=.16, i1=n('Emission', Color=c, Strength=.92), i2=n('BsdfGlossy', Color=(1, 1, 1), Roughness=.03))
    return n.fin(n('MixShader', Fac=n.rampa(n('LayerWeight', Blend=.5), (0, .10), (.5, 0)), i1=a, i2=n('BsdfTransparent')))


# ---------------------------------------------------------------- fila 0: dentro de la bola

def dentro_gota():
    esc = escena(2.5)
    t = np.linspace(0, np.pi, 90)
    r = np.sin(t) * np.sin(t / 2) ** 1.5 * 1.10
    a = np.linspace(0, 2 * np.pi, 97)
    v = np.stack([r[:, None] * np.cos(a), r[:, None] * np.sin(a), np.broadcast_to((1.02 * np.cos(t) + .08)[:, None], (90, 97))], -1).reshape(-1, 3)
    c = rejilla(90, 97)
    malla('gota', v, c, m_cristal())
    n = Nodos('agua')
    z = n('SeparateXYZ', Vector=(n('NewGeometry'), 'Position'))
    lw = n('LayerWeight', Blend=.45)
    k = n.rampa(n('MapRange', Value=(z, 'Z'), From_Min=-1.0, From_Max=1.1), (0, (1, 1, 1)), (.30, rgb('#c5f4ff')), (.62, rgb('#7fd2ff')), (1, (1, 1, 1)))
    d = malla('dentro', v * .985, c, n.fin(n('Emission', Color=n.mezcla((lw, 'Facing'), k, (1, 1, 1)))))
    d.location.y = .02
    casilla(esc, 0, 0)


def dentro_hoja():
    esc = escena(2.2)
    o = hoja(.98)
    o.rotation_euler = (.12, .62, .25)
    casilla(esc, 1, 0)


def dentro_sol():
    esc = escena(2.3)
    n = Nodos('nucleo')
    lw = n('LayerWeight', Blend=.35)
    g = n('TexNoise', Scale=5.0, Detail=6.0, Distortion=1.2)
    bola(.50, mat=n.fin(n('Emission', Color=n.mezcla((lw, 'Facing'), n.rampa(g, (.35, rgb('#ffd23c')), (.65, rgb('#fffbe0'))), rgb('#ff9d12')), Strength=1.1)))
    n = Nodos('rayo')
    z = n('Attribute', dict(attribute_name='lejos'))
    m = n.fin(n('AddShader', i0=n('Emission', Color=n.rampa((z, 'Fac'), (0, rgb('#fff3b0')), (1, rgb('#ffc21a'))), Strength=.85), i1=n('BsdfGlossy', Color=(.35, .3, .2), Roughness=.12)))
    for k in range(12):
        a, L = k * np.pi / 6, 1.0 if k % 2 == 0 else .80
        b = .15
        p = np.array([[0, -.13, .56], [b, 0, .53], [0, .13, .56], [-b, 0, .53], [0, 0, L]])
        c, s = np.cos(a), np.sin(a)
        q = np.stack([p[:, 0] * c + p[:, 2] * s, p[:, 1], -p[:, 0] * s + p[:, 2] * c], -1)
        malla('rayo', q, [[0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4]], m, False, {'lejos': np.array([0, 0, 0, 0, 1.0])})
    casilla(esc, 2, 0)


def dentro_flor():
    esc = escena(2.2)
    mat = None
    for k in range(5):
        o = petalo(.98, mat)
        mat = o.data.materials[0]
        o.rotation_euler = (0, k * 2 * np.pi / 5, 0)
        o.location.y = -.01 * k
    n = Nodos('centro')
    m = n.fin(n('BsdfPrincipled', Base_Color=rgb('#ffc928'), Roughness=.5, Emission_Color=rgb('#ffb400'), Emission_Strength=.35))
    bola(.11, (0, -.06, 0), m, n=32)
    az = np.random.default_rng(3)
    for k in range(16):
        a, L = k * np.pi / 8 + az.normal(0, .08), az.uniform(.22, .34)
        bola(.028, (np.cos(a) * L, -.20 - .1 * az.random(), np.sin(a) * L), m, n=16)
    casilla(esc, 3, 0)


def dentro_luna():
    esc = escena(2.2, 1.0)
    a, w = np.meshgrid(np.linspace(.62, 2 * np.pi - .62, 220), np.linspace(0, 2 * np.pi, 81), indexing='ij')
    k = np.cos((a - np.pi) / (np.pi - .62) * np.pi / 2) ** .75
    rr = .36 * k + .002
    p = np.stack([(.62 + rr * np.cos(w)) * np.cos(a), rr * 1.05 * np.sin(w), (.62 + rr * np.cos(w)) * np.sin(a)], -1)
    s = p.reshape(-1, 3)
    crater = np.zeros(len(s))
    az = np.random.default_rng(8)
    for q in s[az.integers(0, len(s), 26)]:
        d = np.linalg.norm(s - q, axis=1) / az.uniform(.05, .13)
        crater += -.028 * np.exp(-d**4) + .012 * np.exp(-((d - 1.05) / .22) ** 2)
    c0 = np.stack([.62 * np.cos(a), 0 * a, .62 * np.sin(a)], -1).reshape(-1, 3)
    s = s + (s - c0) / np.maximum(np.linalg.norm(s - c0, axis=1, keepdims=True), 1e-6) * (crater * k.ravel())[:, None]
    n = Nodos('luna')
    g = n('TexNoise', Scale=6.0, Detail=7.0)
    c = n.rampa(g, (.3, rgb('#a993d8')), (.7, rgb('#e9e0f2')))
    o = malla('luna', s + [.12, 0, 0], rejilla(220, 81), n.fin(n('BsdfPrincipled', Base_Color=c, Roughness=.6, Emission_Color=c, Emission_Strength=.22)))
    o.rotation_euler = (0, .35, 0)
    casilla(esc, 4, 0)


def dentro_diamante():
    esc = escena(2.3)
    p = [[0, 0, -1.0]]
    for z, r, giro in ((.42, .74, 0), (.60, .60, .5), (.78, .36, 0)):
        p += [[r * np.cos((k + giro) * np.pi / 4), r * np.sin((k + giro) * np.pi / 4), z] for k in range(8)]
    o = convexa(p, m_gema('diamante', '#86c8f6', '#1f5f9f'))
    o.rotation_euler = (.22, 0, .2)
    casilla(esc, 5, 0)


# ---------------------------------------------------------------- trozos en el aire

def vueltas(pieza, fila, orto, eje):
    esc = escena(orto)
    o = pieza()
    o.rotation_mode = 'QUATERNION'
    from mathutils import Quaternion
    for k in range(16):
        o.rotation_quaternion = Quaternion(Vector(eje), k / 16 * 2 * np.pi) @ Quaternion((0, 1, 0), .5)
        casilla(esc, k % 8, fila + k // 8)


def petalo_suelto():
    o = petalo(1.5)
    o.data.transform(__import__('mathutils').Matrix.Translation((0, .1, -.75)))
    return o


def trozos(fila, claro, oscuro, semilla, largos):
    az = np.random.default_rng(semilla)
    for k in range(8):
        esc = escena(2.2)
        if largos:      # prismas de amatista: seis caras y punta
            r, h = az.uniform(.26, .40), az.uniform(.45, .62)
            p = [[r * np.cos(i * np.pi / 3), r * np.sin(i * np.pi / 3), z] for z in (-h, h * .6) for i in range(6)] + [[.06, 0, h + .38], [0, .05, -h - .25]]
        else:           # esquirlas: láminas afiladas
            a = np.sort(az.uniform(0, 2 * np.pi, 5))
            r = az.uniform(.55, 1.0, 5)
            q = np.stack([r * np.cos(a) * .62, 0 * a, r * np.sin(a)], -1)
            p = np.vstack([q + [0, .10, 0], q * .72 + [0, -.13, 0]])
        o = convexa(p, m_gema('trozo', claro, oscuro))
        o.rotation_euler = (az.uniform(-.8, .8), az.uniform(0, 6.28), az.uniform(-.8, .8))
        casilla(esc, k, fila)


if __name__ == '__main__':
    for f in (dentro_gota, dentro_hoja, dentro_sol, dentro_flor, dentro_luna, dentro_diamante):
        f()
    vueltas(lambda: hoja(.98), 1, 2.2, (.75, .1, .65))
    vueltas(petalo_suelto, 3, 2.0, (.8, .15, .55))
    trozos(5, '#b5e4ff', '#3d8cc6', 5, False)
    trozos(6, '#a468f5', '#3d0f96', 11, True)
    atlas.save(f'{salida}/juego.webp', quality=86, method=6, alpha_quality=92)
    print('HECHO juego', atlas.size, os.path.getsize(f'{salida}/juego.webp') // 1024, 'KB')
