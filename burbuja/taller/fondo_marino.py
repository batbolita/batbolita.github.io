"""Fondo del mar. Uso: python fondo_marino.py carpeta [escala] [muestras]"""
import sys

from comun import *

salida = sys.argv[1]
ESCALA = float(sys.argv[2]) if len(sys.argv) > 2 else 1
MUESTRAS = int(sys.argv[3]) if len(sys.argv) > 3 else 160
az = np.random.default_rng(11)

esc = limpiar()
cycles(esc, int(2560 * ESCALA), int(1000 * ESCALA), MUESTRAS, True, 0.15, 'AgX - Medium High Contrast')

# ---------------------------------------------------------------- arena

def altura(x, y):
    p = np.stack([x * .35, y * .35, 0 * x], -1)
    h = .5 * (fbm(p, 3, 5) - .5) + .10 * (fbm(p * 5, 3, 8) - .5)
    h += .45 * suave(1.6, 6.5, np.abs(x)) + .035 * np.clip(y, 0, 30)
    t = 1.3 * (fbm(np.stack([x * .8, y * .8, 0 * x + 3], -1), 3, 2) - .5)
    f = (y * 1.0 + x * .22 + t) * 2 * np.pi / .17
    onda = (1 - np.abs(np.sin(f / 2))) ** 1.4
    return h + onda * .030 * (.5 + fbm(p * 3 + 7, 2, 4))


def rejilla(x0, x1, y0, y1, nx, ny, pot=1.0):
    xs = np.linspace(x0, x1, nx)
    ys = y0 + (y1 - y0) * np.linspace(0, 1, ny) ** pot
    X, Y = np.meshgrid(xs, ys)
    V = np.stack([X, Y, altura(X, Y)], -1).reshape(-1, 3)
    i, j = np.meshgrid(np.arange(ny - 1), np.arange(nx - 1), indexing='ij')
    a = i * nx + j
    return V, np.stack([a, a + 1, a + nx + 1, a + nx], -1).reshape(-1, 4)


def m_arena():
    n = Nodos('arena')
    g = n('TexCoord')
    grano = n('TexNoise', Vector=(g, 'Object'), Scale=420.0, Detail=2.0)
    manchas = n('TexNoise', Vector=(g, 'Object'), Scale=1.6, Detail=6.0)
    motas = n('TexVoronoi', Vector=(g, 'Object'), Scale=95.0)
    base = n.rampa((manchas, 'Fac'), (.3, rgb('#8a7653')), (.55, rgb('#b09b70')), (.75, rgb('#cbb98f')))
    c = n.mezcla(n.rampa((grano, 'Fac'), (.35, 0), (.65, 1)), base, rgb('#dccfae'))
    c = n.mezcla(n.rampa((motas, 'Distance'), (.08, .7), (.16, 0)), c, rgb('#5d4c3a'))
    alt = n.cuenta('ADD', (grano, 'Fac'), n.cuenta('MULTIPLY', (motas, 'Distance'), .5))
    b = n('Bump', Height=alt, Strength=.55, Distance=.004)
    return n.fin(n('BsdfPrincipled', Base_Color=c, Roughness=.92, Normal=b))


arena = m_arena()
malla('arena', *rejilla(-6, 6, -1.6, 5, 1500, 900, 1.3), arena)
malla('arena-lejos', *rejilla(-40, 40, 4.95, 60, 500, 300, 2), arena)

# ---------------------------------------------------------------- rocas

def esfera(n):
    """Esfera por cubo: vértices repartidos sin polos."""
    vs, cs, k = [], [], 0
    l = np.linspace(-1, 1, n)
    A, B = np.meshgrid(np.tan(l * np.pi / 4), np.tan(l * np.pi / 4))
    i, j = np.meshgrid(np.arange(n - 1), np.arange(n - 1), indexing='ij')
    a = i * n + j
    q = np.stack([a, a + 1, a + n + 1, a + n], -1).reshape(-1, 4)
    U = np.ones_like(A)
    for x in ([U, A, B], [-U, B, A], [B, U, A], [A, -U, B], [A, B, U], [B, A, -U]):
        v = np.stack(x, -1).reshape(-1, 3)
        vs.append(v / np.linalg.norm(v, axis=1, keepdims=True))
        cs.append(q + k)
        k += n * n
    return np.concatenate(vs), np.concatenate(cs)


def m_roca():
    n = Nodos('roca')
    g, geo = n('TexCoord'), n('NewGeometry')
    a = n('TexNoise', Vector=(g, 'Object'), Scale=5.0, Detail=9.0, Roughness=.65)
    d = n('TexNoise', Vector=(g, 'Object'), Scale=46.0, Detail=6.0, Roughness=.7)
    v = n('TexVoronoi', Vector=(g, 'Object'), Scale=24.0)
    al = n('TexNoise', Vector=(g, 'Object'), Scale=2.6, Detail=5.0)
    c = n.rampa((a, 'Fac'), (.3, rgb('#2c2925')), (.5, rgb('#5d554a')), (.7, rgb('#94897a')))
    c = n.mezcla(n.rampa((al, 'Fac'), (.47, 0), (.6, .85)), c, n.rampa((d, 'Fac'), (.35, rgb('#5c2944')), (.65, rgb('#b5688c'))))
    arriba = n('SeparateXYZ', Vector=(geo, 'Normal'))
    musgo = n.cuenta('MULTIPLY', n.rampa((arriba, 'Z'), (.25, 0), (.8, 1)), n.rampa((d, 'Fac'), (.42, 0), (.58, 1)))
    c = n.mezcla(musgo, c, n.rampa((a, 'Fac'), (.35, rgb('#39491a')), (.65, rgb('#8d9640'))))
    c = n.mezcla(n.rampa((geo, 'Pointiness'), (.44, .8), (.5, 0)), c, rgb('#0f0d0c'))
    h = n.cuenta('ADD', (d, 'Fac'), n.cuenta('MULTIPLY', (v, 'Distance'), .6))
    b = n('Bump', Height=h, Strength=.8, Distance=.03)
    return n.fin(n('BsdfPrincipled', Base_Color=c, Roughness=.85, Normal=b))


roca = m_roca()


def poner_roca(x, y, r, semilla, aplasta=.72, n=90):
    v, c = esfera(n)
    q = v * 1.35 + semilla * 7.7
    d = .62 + .62 * fbm(q, 6, semilla) + .30 * (fbm(q * 2.1, 5, semilla + 3, cresta=True) - .5)
    p = v * d[:, None] * r * np.array([1.18, 1, aplasta])
    z = float(altura(np.array([x]), np.array([y]))[0])
    o = malla(f'roca{semilla}', p, c, roca)
    o.location = (x, y, z + r * aplasta * .28)
    return o, p + np.array(o.location)


rocas = []
for k, (x, y, r) in enumerate([(-3.5, 1.2, .95), (-2.65, .55, .5), (-4.4, 2.3, 1.3), (-1.95, 2.6, .42),
                               (3.35, 1.0, .85), (4.35, 1.9, 1.35), (2.5, 1.75, .5), (2.75, .2, .28),
                               (-.9, 4.6, .42), (.5, 5.2, .62), (1.25, 4.4, .28), (-6.6, 7, 2.2), (7.2, 7.4, 2.4), (2.8, 13, 1.7), (-3.4, 15, 1.9)]):
    rocas.append(poner_roca(x, y, r, k + 1)[1])

# Cantos y trozos de concha
canto = Junta()
v0, c0 = esfera(7)
for i in range(1500):
    x, y = az.uniform(-5.5, 5.5), -1.3 + 6 * az.random() ** 1.4
    if fbm(np.array([x * .9, y * .9, 4.0]), 3, 9) < .47 and az.random() < .85:
        continue
    r = .006 + .035 * az.random() ** 4
    p = v0 * (1 + .35 * (ruido3(v0 * 1.7 + i) - .5))[:, None] * r * az.uniform(.5, 1.2, 3)
    canto.suma(p + [x, y, float(altura(np.array([x]), np.array([y]))[0]) + r * .25], c0, tono=az.random())


def m_tono(nombre, *colores, brillo=.5, atributo='tono', sss=0.0, bulto=0.0, escala=60.0, trans=0.0):
    n = Nodos(nombre)
    a = n('Attribute', dict(attribute_name=atributo))
    c = n.rampa((a, 'Fac'), *[(i / (len(colores) - 1), rgb(k)) for i, k in enumerate(colores)])
    g = n('TexCoord')
    z = n('TexNoise', Vector=(g, 'Object'), Scale=escala, Detail=4.0)
    c = n.mezcla(n.rampa((z, 'Fac'), (.3, .38), (.7, 0)), c, (0, 0, 0))
    e = dict(Base_Color=c, Roughness=brillo)
    if bulto:
        e['Normal'] = n('Bump', Height=(z, 'Fac'), Strength=.7, Distance=bulto)
    p = n('BsdfPrincipled', **e)
    if sss:
        p.inputs['Subsurface Weight'].default_value = sss
        p.inputs['Subsurface Radius'].default_value = (.03, .02, .015)
        p.inputs['Subsurface Scale'].default_value = 1
    if trans:
        t = n('BsdfTranslucent', Color=c)
        p = n('MixShader', Fac=trans, i1=p, i2=t)
    return n.fin(p)


canto.objeto('cantos', m_tono('canto', '#4a4038', '#8b7a63', '#d9cdb4', '#f6f1e6', '#a7664c', brillo=.6))

# ---------------------------------------------------------------- corales

def sobre(rocas_i, n, cima=.35):
    """Puntos de las rocas que miran hacia arriba."""
    p = rocas[rocas_i]
    z = p[:, 2]
    buenos = p[z > np.quantile(z, 1 - cima)]
    return buenos[az.choice(len(buenos), n)]


def ramoso(j, base, alto, ramas=9, grosor=.018, abre=.75, veces=4, tono=.5):
    """Coral cuerno: ramas que se dividen y acaban en punta clara."""
    def crecer(p, d, largo, r, k):
        n = 7
        pts = [p]
        for _ in range(n - 1):
            d = d + az.normal(0, .10, 3) + [0, 0, .07]
            d /= np.linalg.norm(d)
            pts.append(pts[-1] + d * largo / (n - 1))
        pts = np.array(pts)
        rr = np.linspace(r, r * .74, n)
        v, c = tubo(pts, rr, 9)
        s = np.repeat(np.linspace(0, 1, n), 9)
        s = np.append(s, 1)
        v = v + (ruido3(v * 90) - .5)[:, None] * r * .35
        punta = (veces - k) / veces
        j.suma(v, c, tono=np.clip(punta * .55 + s * .3 / veces + (.45 * s**3 if k == 0 else 0), 0, 1))
        if k == 0:
            return
        for _ in range(az.integers(2, 4)):
            e = d + az.normal(0, abre * .6, 3)
            crecer(pts[-1], e / np.linalg.norm(e), largo * az.uniform(.6, .85), r * .76, k - 1)
    for _ in range(ramas):
        d = np.array([*az.normal(0, abre, 2), 1.0])
        crecer(np.array(base, float), d / np.linalg.norm(d), alto * .42, grosor, veces - 1)


def suelo(x, y):
    return np.array([x, y, float(altura(np.array([x]), np.array([y]))[0])])


malva, crema, naranja = Junta(), Junta(), Junta()
for b, a in [(sobre(0, 1)[0], .5), (suelo(-2.1, 1.15), .42), (sobre(2, 1)[0], .7), (sobre(5, 1)[0], .75)]:
    ramoso(malva, b, a, 9, .016)
for b, a in [(sobre(4, 1)[0], .42), (suelo(2.05, .75), .3), (sobre(9, 1)[0], .5), (suelo(-3.0, 2.4), .5), (sobre(12, 1)[0], 1.3)]:
    ramoso(crema, b, a, 10, .019)
for b, a in [(suelo(-1.45, .35), .2), (sobre(1, 1)[0], .28), (sobre(6, 1)[0], .33), (suelo(.7, 3.1), .3)]:
    ramoso(naranja, b, a, 12, .012, .95)
malva.objeto('malva', m_tono('malva', '#43306b', '#7a5cb8', '#b9a2ea', '#f2ecff', bulto=.004, sss=.25, escala=140.))
crema.objeto('crema', m_tono('crema', '#6b4a22', '#b8894a', '#e7c98b', '#fff6dc', bulto=.004, sss=.25, escala=140.))
naranja.objeto('naranja', m_tono('naranja', '#7a1f08', '#d3491a', '#ff8a4a', '#ffd9b8', bulto=.003, sss=.25, escala=140.))

# Coral cerebro: surcos de laberinto
def cerebro(x, y, r, colores, k):
    v, c = esfera(230)
    q = v * 3.1 + k * 5
    w = np.stack([ruido3(q, 1), ruido3(q, 2), ruido3(q, 3)], -1)
    f = fbm(q * .8 + w * .9, 2, 4)
    s = .5 + .5 * np.sin(f * 74)
    lomo = suave(.25, .7, s)
    p = v * (r * (1 + .07 * (ruido3(v * 2 + k) - .5) + .045 * lomo))[:, None] * [1, 1, .8]
    o = malla(f'cerebro{k}', p, c, m_tono(f'cerebro{k}', *colores, sss=.2, bulto=.002, escala=160.), True, {'tono': lomo * .85 + .1 * ruido3(v * 9)})
    o.location = suelo(x, y) + [0, 0, r * .32]


cerebro(-1.05, 1.55, .27, ('#4b2f14', '#8b6a2b', '#c4b04f', '#e9e08e'), 1)
cerebro(1.75, .3, .19, ('#16361f', '#2f7a43', '#7fc46a', '#d2f0a0'), 2)
cerebro(3.0, 2.6, .45, ('#4b2f14', '#8f5d33', '#c99a5c', '#f0d9a6'), 3)
cerebro(-4.9, .9, .4, ('#2a2150', '#5b4a9a', '#9d8cd6', '#dcd3ff'), 4)

# Esponjas de tubo
esp = Junta()
for x, y, h, r in [(2.62, .95, .52, .05), (2.72, 1.02, .4, .045), (2.52, 1.05, .33, .042), (2.8, .9, .27, .04), (-3.9, 1.2, .6, .065), (-3.75, 1.1, .45, .055), (-4.02, 1.05, .38, .05)]:
    z = suelo(x, y)[2]
    d = az.normal(0, .12, 2)
    t = np.linspace(0, 1, 26)
    P = np.stack([x + d[0] * t**2 * h, y + d[1] * t**2 * h, z - .05 + h * t], -1)
    fuera = r * (.72 + .42 * t + .05 * np.sin(t * 19 + x * 9))
    P2 = np.vstack([P, P[::-1][1:12]])
    rr = np.concatenate([fuera, fuera[::-1][1:12] * .7])
    v, c = tubo(P2, rr, 40, tapa=False)
    v = v + (fbm(v * 26, 3, 3) - .5)[:, None] * .02
    esp.suma(v, c, tono=np.repeat(np.concatenate([.35 + .55 * t, np.linspace(.5, 0, 11)]), 40))
esp.objeto('esponjas', m_tono('esponja', '#5d3a02', '#d39a0a', '#ffd23a', '#fff0a0', bulto=.006, sss=.3, escala=90.))

# Gorgonia: abanico de ramas en un plano
gor = Junta()
def gorgonia(x, y, h, inclina):
    b = suelo(x, y) - [0, 0, .03]
    puntas = [(np.zeros(2), np.pi / 2, h * .017, 0)]
    while puntas:
        p, a, r, k = puntas.pop()
        n = 6
        pts = [p]
        for _ in range(n - 1):
            a += az.normal(0, .07) + (np.pi / 2 - a) * .035
            pts.append(pts[-1] + np.array([np.cos(a), np.sin(a)]) * h * .024)
        P = np.array(pts)
        comba = .12 * np.sin(P[:, 0] * 5) * P[:, 1]
        Q = np.stack([P[:, 0], comba + P[:, 1] * inclina, P[:, 1]], -1) + b
        v, c = tubo(Q, np.linspace(r, r * .93, n), 5, tapa=False)
        j_h = (v[:, 2] - b[2]) / h
        gor.suma(v, c, tono=np.clip(j_h * .8 + .1, 0, 1), vaiven=np.clip(j_h, 0, 1) ** 1.6 * .5)
        fin = pts[-1]
        if k < 34 and (fin[0] / .62) ** 2 + (fin[1] - h * .42) ** 2 < (h * .6) ** 2 or k < 7:
            if az.random() < (.52 if k > 6 else .9):
                e = az.uniform(.45, .75)
                puntas += [(fin, a + e * .6, r * .86, k + 1), (fin, a - e, r * .8, k + 1)]
            else:
                puntas.append((fin, a, r * .97, k + 1))
for x, y, h, i in [(-2.35, 1.5, 1.0, .1), (2.2, 2.1, 1.15, -.1), (.95, 4.7, .9, .1)]:
    gorgonia(x, y, h, i)
gor.objeto('gorgonia', m_tono('gorgonia', '#3d0a2e', '#8d1f5d', '#d6478f', '#ffa3cb', sss=.1, trans=.2))

# Anémona
ane = Junta()
for x, y, r in [(.95, 1.35, .15), (-1.75, .95, .12), (3.95, .1, .16)]:
    b = suelo(x, y)
    for i in range(230):
        a, q = az.uniform(0, 2 * np.pi), np.sqrt(az.random())
        d = np.array([np.cos(a) * q, np.sin(a) * q, 1.15 - .55 * q])
        L = r * az.uniform(.8, 1.25)
        t = np.linspace(0, 1, 9)
        curva = az.normal(0, .35, 3) * [1, 1, .3]
        P = b + [np.cos(a) * q * r * .5, np.sin(a) * q * r * .5, .02] + d * (t[:, None] * L) + curva * (t[:, None] ** 2 * L)
        v, c = tubo(P, r * .042 * np.array([1, .98, .95, .92, .9, .88, .92, 1.15, .95]), 7)
        s = np.append(np.repeat(t, 7), 1)
        ane.suma(v, c, tono=s, vaiven=s**1.5 * .28)
ane.objeto('anemona', m_tono('anemona', '#4a5a2a', '#9db05c', '#d8e6a4', '#ff9ad0', brillo=.3, sss=.5, trans=.3, escala=20.))

# ---------------------------------------------------------------- pradera

pra = Junta()
def mata(x, y, n, alto, extiende, ancho=.014):
    for _ in range(n):
        px, py = x + az.normal(0, extiende), y + az.normal(0, extiende * .7)
        b = suelo(px, py) - [0, 0, .02]
        h = alto * az.uniform(.45, 1.1)
        t = np.linspace(0, 1, 15)
        dobla = az.normal(0, .26, 2) + [.10, 0]
        riza = az.uniform(0, 6)
        P = np.stack([b[0] + dobla[0] * h * t**2 + .018 * np.sin(t * 7 + riza) * t, b[1] + dobla[1] * h * t**2, b[2] + h * t * (1 - .12 * t)], -1)
        giro = az.uniform(-1.1, 1.1) + t * az.normal(0, .9)
        w = ancho * az.uniform(.7, 1.3) * np.sqrt(np.clip(1 - t**5, .02, 1))
        l = np.stack([np.cos(giro), np.sin(giro), 0 * t], -1) * w[:, None]
        v = np.stack([P - l, P + np.cross(l, [0, 0, 1]) * .18, P + l], 1).reshape(-1, 3)
        k = np.arange(14)[:, None] * 3
        c = np.vstack([k + [0, 1, 4, 3], k + [1, 2, 5, 4]])
        s = np.repeat(t, 3)
        pra.suma(v, c, tono=np.clip(az.uniform(.1, .7) + .35 * s - .5 * suave(.12, 0, s), 0, 1), vaiven=np.clip(s * h / 1.9, 0, 1) ** 1.5)


for x, y, n, h, e in [(-4.0, .1, 150, 1.55, .32), (-3.35, .0, 70, .8, .25), (-4.8, 1.0, 120, 1.9, .4), (4.15, -.05, 150, 1.45, .3), (4.9, .8, 130, 1.95, .4), (3.45, -.15, 60, .65, .22),
                      (-1.6, 3.4, 150, .7, .4), (2.3, 3.2, 150, .75, .4), (-.2, 2.7, 60, .35, .22), (.3, 6, 260, .9, .9), (-3.5, 5, 260, 1.2, .8), (4, 5.4, 260, 1.2, .8), (1.35, 1.05, 40, .22, .1), (-.75, .75, 30, .2, .08)]:
    mata(x, y, n, h, e)
pra.objeto('pradera', m_tono('pradera', '#1f3d0d', '#3f7a18', '#7fb52e', '#c9dc6a', brillo=.35, trans=.42, escala=9.))

# ---------------------------------------------------------------- luz y cámara

sol(esc, (.35, -.25, 1), 4.6, (1.0, .96, .86), 5)
n = Nodos('mundo', True)
co = n('TexCoord')
z = n('SeparateXYZ', Vector=(co, 'Generated'))
esc.world = n.fin(n('Background', Color=n.rampa((z, 'Z'), (0, rgb('#3c7f9c')), (.45, rgb('#6fc3da')), (1, rgb('#d9fbff'))), Strength=.62))
camara(esc, (0, -4.9, 1.5), (0, 4, .95), 25, dy=.082)

render(esc, f'{salida}/fondo-color.png')
pasada_datos(esc, f'{salida}/fondo-datos.png', 2.0, 22.0)
