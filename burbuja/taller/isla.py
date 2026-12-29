"""La isla en todos sus estados, del gris al verde.

Uso: python isla.py carpeta_modelos carpeta_salida [escala] [muestras] [estados...]
Los árboles, las flores y el cielo son de Poly Haven (CC0). El resto se modela aquí.
"""
import json
import os
import sys

from comun import *

from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector

modelos, salida = sys.argv[1], sys.argv[2]
ESCALA = float(sys.argv[3]) if len(sys.argv) > 3 else 1
MUESTRAS = int(sys.argv[4]) if len(sys.argv) > 4 else 128
ESTADOS = ['gris', 'hierba', 'prado', 'flores', 'arboles', 'molino', 'bosque', 'paneles', 'molinos']
PEDIDOS = sys.argv[5:] or ESTADOS
az = np.random.default_rng(5)

esc = limpiar()
cycles(esc, int(2160 * ESCALA), int(810 * ESCALA), MUESTRAS, True, 0.3, 'AgX - Medium High Contrast')

# ---------------------------------------------------------------- relieve (metros)

def altura(x, y):
    p = np.stack([x, y, 0 * x], -1)
    costa = 9 * (fbm(p * .035 + 3, 4, 31) - .5) * 2
    r = np.sqrt((x / 59) ** 2 + ((y - 4) / 40) ** 2)
    borde = 1 - r + costa / 45                      # >0 dentro
    base = 4.6 * suave(-.02, .22, borde) - 1.6
    base += 1.7 * suave(.12, .3, borde)
    g = lambda cx, cy, ax, ay, h: h * np.exp(-((x - cx) / ax) ** 2 - ((y - cy) / ay) ** 2)
    lomas = g(-19, 15, 19, 21, 18) + g(22, 17, 18, 20, 13.5) + g(3, 6, 20, 16, 5) + g(-39, 6, 9, 10, 4.5) + g(42, 4, 8, 9, 4)
    dentro = suave(.03, .34, borde)
    lomas *= dentro
    carcava = fbm(p * .055 + 9, 5, 12, cresta=True)
    roca = fbm(p * .13, 5, 4, cresta=True)
    fino = fbm(p * .5, 4, 7)
    h = base + lomas * (.80 + .38 * carcava) + dentro * (2.4 * (roca - .45) + .55 * (fino - .5))
    # Un acantilado en la cara izquierda y otro corto a la derecha
    zona = fbm(p * .045 + 20, 4, 15) + .16 * np.exp(-((x + 36) / 9) ** 2) + .10 * np.exp(-((x - 14) / 6) ** 2 - ((y - 2) / 8) ** 2)
    cort = suave(.56, .66, zona) * dentro
    alto = 5.2
    hh = h + 3.4 * (fbm(p * .07 + 40, 3, 19) - .5)     # estratos torcidos
    salto = np.floor(hh / alto) * alto + alto * suave(.32, .62, (hh / alto) % 1) - (hh - h)
    return h + (salto - h) * cort


def z(x, y):
    return altura(np.atleast_1d(np.asarray(x, float)), np.atleast_1d(np.asarray(y, float)))


NX, NY = (1500, 1000) if ESCALA > .6 else (900, 600)
xs, ys = np.linspace(-66, 66, NX), np.linspace(-42, 52, NY)
X, Y = np.meshgrid(xs, ys)
Z = altura(X, Y)
gx, gy = np.gradient(Z, xs, axis=1), np.gradient(Z, ys, axis=0)
PEND = np.hypot(gx, gy)
i, j = np.meshgrid(np.arange(NY - 1), np.arange(NX - 1), indexing='ij')
q = (i * NX + j).ravel()
C = np.stack([q, q + 1, q + NX + 1, q + NX], -1)
C = C[Z.ravel()[C].max(1) > -.35]


def mira(M, x, y):
    fx = np.clip((np.asarray(x) - xs[0]) / (xs[-1] - xs[0]) * (NX - 1), 0, NX - 1.001)
    fy = np.clip((np.asarray(y) - ys[0]) / (ys[-1] - ys[0]) * (NY - 1), 0, NY - 1.001)
    return M[np.round(fy).astype(int), np.round(fx).astype(int)]


manchas = fbm(np.stack([X * .06, Y * .06, 0 * X], -1), 4, 44)
# Dónde puede crecer hierba: ni playa ni pared
FERTIL = suave(1.5, 2.6, Z + (manchas - .5) * 2) * suave(1.25, .85, PEND)


def m_suelo():
    """verde (valor de escena) lleva de la ceniza a la tierra con hierba."""
    n = Nodos('suelo')
    g, geo = n('NewGeometry'), n('NewGeometry')
    v = n('Attribute', dict(attribute_name='verde'))
    fert = n('Attribute', dict(attribute_name='fertil'))
    sep = n('SeparateXYZ', Vector=(g, 'Position'))
    a = n('TexNoise', Vector=(g, 'Position'), Scale=.22, Detail=9.0, Roughness=.62)
    d = n('TexNoise', Vector=(g, 'Position'), Scale=2.4, Detail=9.0, Roughness=.7)
    grieta = n('TexVoronoi', dict(feature='DISTANCE_TO_EDGE'), Vector=(g, 'Position'), Scale=.62)
    estira = n('Mapping', Vector=(g, 'Position'), Scale=(.35, .35, 2.6))
    capas = n('TexNoise', Vector=estira, Scale=.55, Detail=8.0, Roughness=.65)
    # Ceniza
    ceniza = n.rampa((a, 'Fac'), (.3, rgb('#3b3834')), (.55, rgb('#6f6a62')), (.75, rgb('#98928a')))
    ceniza = n.mezcla(n.rampa((grieta, 'Distance'), (.0, .75), (.055, 0)), ceniza, rgb('#24211e'))
    # Vivo
    tierra = n.rampa((d, 'Fac'), (.35, rgb('#24380c')), (.6, rgb('#4b6b17')), (.75, rgb('#6f8a2a')))
    campo = n.mezcla((v, 'Fac'), ceniza, tierra)
    # Roca
    r1 = n.rampa((capas, 'Fac'), (.32, rgb('#5a4c3c')), (.5, rgb('#a08e74')), (.68, rgb('#d6c5a8')))
    r0 = n.rampa((capas, 'Fac'), (.32, rgb('#2c2a28')), (.5, rgb('#5f5b56')), (.68, rgb('#8d8880')))
    roca = n.mezcla((v, 'Fac'), r0, r1)
    # Playa: seca arriba, mojada junto al agua
    z1 = n.cuenta('ADD', (sep, 'Z'), n.cuenta('MULTIPLY', (d, 'Fac'), .5))
    arena1 = n.rampa((d, 'Fac'), (.3, rgb('#c9ad78')), (.7, rgb('#ecdcb4')))
    arena0 = n.rampa((d, 'Fac'), (.3, rgb('#6f6a60')), (.7, rgb('#9a948a')))
    arena = n.mezcla((v, 'Fac'), arena0, arena1)
    arena = n.mezcla(n.rampa(n.cuenta('MULTIPLY', z1, .5), (.28, .72), (.42, 0)), arena, rgb('#3d3122'))
    c = n.mezcla((fert, 'Fac'), roca, campo)
    playa = n.rampa(n.cuenta('MULTIPLY', z1, .2), (.34, 1), (.46, 0))
    pend = n('Attribute', dict(attribute_name='pendiente'))
    playa = n.cuenta('MULTIPLY', playa, n.rampa((pend, 'Fac'), (.45, 1), (.8, 0)))
    c = n.mezcla(playa, c, arena)
    alto = n.cuenta('ADD', (d, 'Fac'), n.cuenta('MULTIPLY', (capas, 'Fac'), 1.2))
    b = n('Bump', Height=alto, Strength=.9, Distance=.35)
    return n.fin(n('BsdfPrincipled', Base_Color=c, Roughness=.9, Normal=b))


V = np.stack([X, Y, Z], -1).reshape(-1, 3)
usados = np.unique(C)
nuevo = np.full(len(V), -1)
nuevo[usados] = np.arange(len(usados))
isla = malla('isla', V[usados], nuevo[C], m_suelo(), True,
             {'verde': np.zeros(len(usados)), 'fertil': FERTIL.ravel()[usados], 'pendiente': PEND.ravel()[usados]})


def reverdecer(k):
    a = isla.data.attributes['verde'].data
    m = manchas.ravel()[usados]
    if k <= 0:
        val = np.zeros(len(usados))
    elif k >= 1:
        val = np.ones(len(usados))
    else:                                            # brota a manchas desde la orilla de delante
        cerca = suave(18, -22, Y.ravel()[usados])
        val = suave(.52, .62, m * .55 + cerca * .45)
    a.foreach_set('value', val.astype('f4'))
    isla.data.update()
    return val


# ---------------------------------------------------------------- repartir copias

def padre(nombre, hijo, x, y, tam, hunde=0.0, inclina=.12):
    """Reparte copias de `hijo` con una malla de caritas: cada cara pone sitio, giro y tamaño."""
    n = len(x)
    if not n:
        return None
    zz = altura(x, y) - hunde
    a = az.uniform(0, 2 * np.pi, n)
    nor = np.stack([az.normal(0, inclina, n), az.normal(0, inclina, n), np.ones(n)], -1)
    nor /= np.linalg.norm(nor, axis=1, keepdims=True)
    t = np.stack([np.cos(a), np.sin(a), 0 * a], -1)
    t -= nor * (t * nor).sum(1, keepdims=True)
    t /= np.linalg.norm(t, axis=1, keepdims=True)
    b = np.cross(nor, t)
    P = np.stack([x, y, zz], -1)
    s = np.broadcast_to(tam, (n,))[:, None] * .5       # lado = tam → área tam²
    v = np.stack([P - t * s - b * s, P + t * s - b * s, P + t * s + b * s, P - t * s + b * s], 1).reshape(-1, 3)
    o = malla(nombre, v, np.arange(4 * n).reshape(-1, 4), None, False)
    o.instance_type = 'FACES'
    o.use_instance_faces_scale = True
    o.show_instancer_for_render = False
    h = hijo.copy()
    esc.collection.objects.link(h)
    h.parent = o
    h.location, h.rotation_euler, h.scale = (0, 0, 0), (0, 0, 0), (1, 1, 1)
    return o


def traer(arch, nombre):
    with bpy.data.libraries.load(os.path.abspath(f'{modelos}/{arch}/{arch}.blend')) as (de, a):
        a.objects = [nombre]
    return a.objects[0]


def puntos(n, filtro):
    x, y = az.uniform(-60, 60, n), az.uniform(-38, 48, n)
    k = az.random(n) < filtro(x, y)
    return x[k], y[k]


grupos = {k: [] for k in ('hierba0', 'hierba', 'flores', 'arboles', 'bosque', 'secos', 'molino', 'molinos', 'paneles', 'rocas')}

# Hierba: penachos propios de 34 hojas
def penacho(nombre, colores, alto, semilla):
    r = np.random.default_rng(semilla)
    j = Junta()
    for _ in range(34):
        b = np.array([*r.normal(0, .26, 2), 0])
        h, a = alto * r.uniform(.5, 1.15), r.uniform(0, 2 * np.pi)
        t = np.linspace(0, 1, 4)[:, None]
        d = np.array([*r.normal(0, .5, 2), 0]) * h
        P = b + d * t**2 + np.array([0, 0, h]) * t
        l = np.array([np.cos(a), np.sin(a), 0]) * (.022 * np.sqrt(1.02 - t))
        v = np.concatenate([P - l, P + l])
        k = np.arange(3)[:, None]
        j.suma(v, k + [0, 4, 5, 1], tono=np.tile(t[:, 0], 2))
    n = Nodos(nombre)
    at, info, g = n('Attribute', dict(attribute_name='tono')), n('ObjectInfo'), n('NewGeometry')
    zona = n('TexNoise', Vector=(g, 'Position'), Scale=.075, Detail=4.0)
    c = n.rampa((at, 'Fac'), (0, rgb(colores[0])), (.5, rgb(colores[1])), (1, rgb(colores[2])))
    c = n.mezcla(n.rampa((zona, 'Fac'), (.42, 0), (.62, .6)), c, rgb(colores[3]))
    c = n.mezcla(n.cuenta('MULTIPLY', (info, 'Random'), .45), c, rgb(colores[4]))
    p = n('MixShader', Fac=.42, i1=n('BsdfPrincipled', Base_Color=c, Roughness=.42), i2=n('BsdfTranslucent', Color=c))
    o = j.objeto(nombre, n.fin(p))
    o.hide_render = True
    return o


VERDES = ('#24480a', '#5a9a18', '#a8d440', '#86b522', '#c6d95a')
N = 300000 if ESCALA > .6 else 110000
fertil = lambda x, y: mira(FERTIL, x, y) ** 1.5
x, y = puntos(int(N * 1.7), fertil)
val = None
for k in range(3):
    o = penacho(f'penacho{k}', VERDES, (.34, .5, .72)[k], k)
    s = slice(k, None, 3) if k < 2 else slice(k, None, 6)
    xx, yy = x[s], y[s]
    grupos['hierba'].append(padre(f'hierba{k}', o, xx, yy, az.uniform(.8, 1.5, len(xx))))
    m = mira(manchas, xx, yy) * .55 + suave(18, -22, yy) * .45
    b = az.random(len(xx)) < suave(.53, .63, m)
    grupos['hierba0'].append(padre(f'brotes{k}', o, xx[b], yy[b], az.uniform(.6, 1.2, b.sum())))

# Flores: corros de margaritas y amapolas entre la hierba
def flor(nombre, petalo, centro):
    r = np.random.default_rng(8)
    j = Junta()
    for _ in range(9):
        b = np.array([*r.normal(0, .4, 2), r.uniform(.42, .72)])
        inc = np.array([r.normal(0, .3), -.55 + r.normal(0, .3), 1.0])
        inc /= np.linalg.norm(inc)
        t = np.cross(inc, [0, 1, 0]); t /= np.linalg.norm(t)
        w = np.cross(inc, t)
        a = np.linspace(0, 2 * np.pi, 11)[:-1]
        R = r.uniform(.055, .085)
        aro = b + (t * np.cos(a)[:, None] + w * np.sin(a)[:, None]) * (R * (1 - .25 * (np.arange(10) % 2)))[:, None]
        v = np.vstack([b + inc * .012, aro])
        c = np.array([[0, 1 + q, 1 + (q + 1) % 10] for q in range(10)])
        j.suma(v, c, tono=np.r_[1, np.zeros(10)])
    n = Nodos(nombre)
    at = n('Attribute', dict(attribute_name='tono'))
    c = n.rampa((at, 'Fac'), (.55, rgb(petalo)), (.75, rgb(centro)))
    o = j.objeto(nombre, n.fin(n('MixShader', Fac=.35, i1=n('BsdfPrincipled', Base_Color=c, Roughness=.5), i2=n('BsdfTranslucent', Color=c))), False)
    o.hide_render = True
    return o


for k, (a, b, s) in enumerate([('#ffffff', '#ffc400', 1), ('#ffd21a', '#c46a00', 2), ('#f2387c', '#ffe08a', 3), ('#e8260f', '#1a0a08', 4), ('#9a7bff', '#ffe08a', 5)]):
    corro = lambda x, y, s=s: mira(FERTIL, x, y) ** 2 * suave(.60, .70, fbm(np.stack([x * .11, y * .11, 0 * x + s * 9], -1), 3, s)) * .4
    x, y = puntos(26000, corro)
    grupos['flores'].append(padre(f'flores{k}', flor(f'flor{k}', a, b), x, y, az.uniform(1.0, 1.7, len(x))))

# Cantos de la orilla
def m_piedra():
    n = Nodos('piedra')
    g = n('NewGeometry')
    a = n('TexNoise', Vector=(g, 'Position'), Scale=1.6, Detail=9.0, Roughness=.7)
    sep = n('SeparateXYZ', Vector=(g, 'Position'))
    c = n.rampa((a, 'Fac'), (.3, rgb('#5a5146')), (.55, rgb('#9a8d7b')), (.75, rgb('#c9bca6')))
    c = n.mezcla(n.rampa(n.cuenta('MULTIPLY', (sep, 'Z'), .5), (.15, .75), (.45, 0)), c, rgb('#15130f'))
    return n.fin(n('BsdfPrincipled', Base_Color=c, Roughness=.75, Normal=n('Bump', Height=a, Strength=.8, Distance=.25)))


piedra = m_piedra()
a = np.linspace(0, 2 * np.pi, 40, endpoint=False)
for k in range(46):
    ang = az.uniform(np.pi, 2 * np.pi)
    for rr in np.linspace(1.15, .6, 60):               # hacia dentro hasta tocar tierra
        px, py = 59 * rr * np.cos(ang), 4 + 40 * rr * np.sin(ang)
        if z(px, py)[0] > -.25:
            break
    r = .35 + 1.5 * az.random() ** 2.6
    v, c = [], []
    l = np.linspace(-1, 1, 26)
    U, W = np.meshgrid(np.pi * np.linspace(0, 1, 26), 2 * np.pi * np.linspace(0, 1, 40))
    v = np.stack([np.sin(U) * np.cos(W), np.sin(U) * np.sin(W), np.cos(U)], -1).reshape(-1, 3)
    v = v * (.6 + .7 * fbm(v * 1.1 + k * 3, 5, k, cresta=True))[:, None] * r * [1.25, 1, .75]
    q = (np.arange(39)[:, None] * 26 + np.arange(25)).ravel()
    o = malla(f'canto{k}', v, np.stack([q, q + 1, q + 27, q + 26], -1), piedra)
    o.location = (px + az.normal(0, .8), py + az.normal(0, .8), float(z(px, py)[0]) + r * .12)

# ---------------------------------------------------------------- árboles

def matizar(o, factor):
    """Hojas algo más vivas: multiplica el color antes de llegar al sombreador."""
    for m in o.data.materials:
        if m and ('leaves' in m.name or 'twigs' in m.name) and not m.get('hecho'):
            m['hecho'] = True
            t = m.node_tree
            for p in [x for x in t.nodes if x.type in ('BSDF_PRINCIPLED', 'BSDF_TRANSLUCENT')]:
                ent = p.inputs.get('Base Color') or p.inputs.get('Color')
                if ent.is_linked:
                    h = t.nodes.new('ShaderNodeHueSaturation')
                    h.inputs['Hue'].default_value, h.inputs['Saturation'].default_value, h.inputs['Value'].default_value = factor
                    t.links.new(ent.links[0].from_socket, h.inputs['Color'])
                    t.links.new(h.outputs[0], ent)


esp = {}
for arch, nombre, tono in [('jacaranda_tree', 'jacaranda_tree_LOD1', (.535, 1.15, 2.3)), ('island_tree_01', 'island_tree_01_LOD1', (.535, 1.2, 2.3)),
                           ('island_tree_02', 'island_tree_02_LOD1', (.53, 1.2, 2.4)), ('tree_small_02', 'tree_small_02_LOD1', (.535, 1.15, 2.3)),
                           ('searsia_burchellii', 'searsia_burchellii_medium_LOD2', (.535, 1.15, 2.3))]:
    o = traer(arch, nombre)
    matizar(o, tono)
    esp[arch] = o

# (x, y, especie, tamaño)
PRIMEROS = [(-27, 9, 'jacaranda_tree', .56), (-9, 13, 'island_tree_01', 1.7), (28, 9, 'jacaranda_tree', .5), (-41, 1, 'island_tree_02', 1.7), (12, 8, 'tree_small_02', 1.7)]
BOSQUE = [(-33, 12, 'jacaranda_tree', .5), (-35, 4, 'island_tree_01', 1.6), (-21, 4, 'tree_small_02', 1.8), (-13, 4, 'island_tree_02', 1.8), (-29, 17, 'jacaranda_tree', .6),
          (-24, 19, 'island_tree_01', 1.8), (-46, 5, 'island_tree_01', 1.3), (34, 13, 'jacaranda_tree', .55), (23, 10, 'island_tree_01', 1.7), (38, 6, 'tree_small_02', 1.7),
          (43, 3, 'island_tree_02', 1.7), (17, 16, 'jacaranda_tree', .48), (26, 19, 'island_tree_01', 1.9), (47, 7, 'island_tree_01', 1.2), (31, 2, 'island_tree_02', 1.6), (-6, 20, 'jacaranda_tree', .5), (9, 14, 'island_tree_01', 1.7), (-38, 14, 'jacaranda_tree', .45)]
for grupo, lista in (('arboles', PRIMEROS), ('bosque', BOSQUE)):
    for nombre in esp:
        l = np.array([(a, b, s) for a, b, e, s in lista if e == nombre], float).reshape(-1, 3)
        if len(l):
            grupos[grupo].append(padre(f'{grupo}-{nombre}', esp[nombre], l[:, 0], l[:, 1], l[:, 2], .12, .03))
x, y = puntos(260, lambda x, y: (mira(FERTIL, x, y) > .8) * (mira(manchas, x, y) > .5) * .55)
grupos['bosque'].append(padre('matorral', esp['searsia_burchellii'], x, y, az.uniform(.35, .75, len(x)), .1, .1))

# Árboles secos: los mismos, sin hojas y con la madera gris
for nombre in ('island_tree_01', 'island_tree_02', 'jacaranda_tree'):
    o = esp[nombre].copy()
    o.data = esp[nombre].data.copy()
    import bmesh
    mats = [m.name for m in o.data.materials]
    idx = np.empty(len(o.data.polygons), 'i4')
    o.data.polygons.foreach_get('material_index', idx)
    fuera = np.isin(idx, [k for k, m in enumerate(mats) if 'leaves' in m])
    bm = bmesh.new()
    bm.from_mesh(o.data)
    bm.faces.ensure_lookup_table()
    bmesh.ops.delete(bm, geom=[bm.faces[int(k)] for k in np.flatnonzero(fuera)], context='FACES')
    bm.to_mesh(o.data)
    bm.free()
    n = Nodos('seco')
    r = n('TexNoise', Scale=9.0, Detail=6.0)
    gris = n.fin(n('BsdfPrincipled', Base_Color=n.rampa((r, 'Fac'), (.35, rgb('#38332e')), (.65, rgb('#7d766c'))), Roughness=.95))
    for k in range(len(o.data.materials)):
        o.data.materials[k] = gris
    l = np.array([(a, b, s) for a, b, e, s in PRIMEROS + BOSQUE[:3] + BOSQUE[9:11] if e == nombre], float).reshape(-1, 3)
    if len(l):
        grupos['secos'].append(padre(f'secos-{nombre}', o, l[:, 0], l[:, 1], l[:, 2] * .85, .1, .06))

# ---------------------------------------------------------------- energía limpia

n = Nodos('blanco')
blanco = n.fin(n('BsdfPrincipled', Base_Color=rgb('#f1f3f4'), Roughness=.32))
BUJES = {}


def molino(id_, x, y, h, grupo):
    b = np.array([x, y, float(z(x, y)[0]) - .5])
    j = Junta()
    t = np.linspace(0, 1, 12)
    v, c = tubo(b + np.stack([0 * t, 0 * t, h * t], -1), .72 - .34 * t, 32)
    j.suma(v, c)
    P = b + [0, 0, h + .35] + np.linspace(-1.5, 1.5, 12)[:, None] * [0, 1, 0]
    v, c = tubo(P, .62 * np.sqrt(np.clip(1 - np.linspace(-.96, .9, 12) ** 6, .05, 1)), 24)
    j.suma(v, c)
    grupos[grupo].append(j.objeto(id_, blanco))
    BUJES[id_] = b + [0, -1.75, h + .35]


molino('molino', -19, 14, 21, 'molino')
molino('molinos-a', 21.5, 17, 19, 'molinos')
molino('molinos-b', 3, 22, 25, 'molinos')

n = Nodos('celda')
uvn = n('UVMap')
rej = n('TexBrick', dict(offset=0.0), Vector=(uvn, 'UV'), Color1=(.006, .016, .05), Color2=(.008, .022, .07), Mortar=(.45, .5, .55), Scale=1.0, Mortar_Size=.012, Brick_Width=.1667, Row_Height=.1)
celda = n.fin(n('BsdfPrincipled', Base_Color=(rej, 'Color'), Roughness=.08, Coat_Weight=1.0, Coat_Roughness=.03))
marco = Junta()
for fila in range(2):
    for k in range(5):
        px, py = -9.2 + k * 4.6 - fila * .8, -10.4 + fila * 4.6
        pz = float(z(px, py)[0])
        inc = math.radians(33)
        W, L = 4.2, 2.7
        ex, ey = np.array([1, 0, 0.0]), np.array([0, np.cos(inc), np.sin(inc)])
        nn = np.cross(ex, ey)
        c0 = np.array([px, py, pz + 1.75])
        q = np.array([c0 - ex * W / 2 - ey * L / 2, c0 + ex * W / 2 - ey * L / 2, c0 + ex * W / 2 + ey * L / 2, c0 - ex * W / 2 + ey * L / 2])
        grupos['paneles'].append(malla(f'panel{fila}{k}', q + nn * .05, [[0, 1, 2, 3]], celda, False, uv=[[0, 0], [1, 0], [1, 1], [0, 1]]))
        aro = np.concatenate([q + nn * .045, q - nn * .06, q + (q - c0) * .02 - nn * .06, q + (q - c0) * .02 + nn * .055])
        car = [[a, (a + 1) % 4, 4 + (a + 1) % 4, 4 + a] for a in range(4)] + [[8 + a, 8 + (a + 1) % 4, 12 + (a + 1) % 4, 12 + a] for a in range(4)] + [[4, 5, 6, 7]] + [[a, (a + 1) % 4, 12 + (a + 1) % 4, 12 + a] for a in range(4)]
        marco.suma(aro, np.array(car))
        for sx in (-1, 1):
            v, c = tubo(np.array([[px + sx * 1.5, py + .1, pz - .5], [px + sx * 1.5, py + .1, pz + 1.7]]), .07, 10)
            marco.suma(v, c)
n = Nodos('aluminio')
grupos['paneles'].append(marco.objeto('marcos', n.fin(n('BsdfPrincipled', Base_Color=rgb('#c9ced2'), Metallic=.9, Roughness=.35)), False))

# ---------------------------------------------------------------- cielo, sol y cámara

CIELO_U = .273                                       # columna del cielo hacia la que miramos
n = Nodos('mundo', True)
co = n('TexCoord')
giro = n('Mapping', dict(vector_type='POINT'), Vector=(co, 'Generated'), Rotation=(0, 0, -math.radians((CIELO_U - .25) * 360)))
im = bpy.data.images.load(os.path.abspath(f'{modelos}/kloofendal_48d_partly_cloudy_puresky.hdr'))
esc.world = n.fin(n('Background', Color=n('TexEnvironment', dict(image=im), Vector=giro), Strength=.8))
sol(esc, (.883 * .669, -.469 * .669, .743), 3.2, (1, .95, .86), .6)
cam = camara(esc, (0, -190, 3.2), (0, 0, 3.2), 50)
# 129,6 m de ancho a la altura del centro de la isla; el agua, al 7,4 % del borde de abajo
cam.data.sensor_width = 36
cam.data.lens = 36 * 194 / 129.6
cam.data.shift_y = (24.3 - 3.6 - 3.2) / 129.6

bpy.context.view_layer.update()
datos = {k: [round(c, 5) for c in (lambda v: (v.x, 1 - v.y))(world_to_camera_view(esc, cam, Vector(p)))] for k, p in BUJES.items()}
datos['pala'] = 11.5 / 129.6                          # largo de las palas, en anchos de imagen
if 'cielo' in PEDIDOS:                                # comprobación de la orientación
    esc.render.film_transparent = False
with open(f'{salida}/isla.json', 'w') as f:
    json.dump(datos, f)

nivel = {e: k for k, e in enumerate(ESTADOS)}
DESDE = dict(secos=(0, 3), hierba0=(1, 1), hierba=(2, 99), flores=(3, 99), arboles=(4, 99), molino=(5, 99), bosque=(6, 99), paneles=(7, 99), molinos=(8, 99), rocas=(0, 99))
for e in PEDIDOS:
    if e not in nivel:
        continue
    k = nivel[e]
    reverdecer(0 if k == 0 else .5 if k == 1 else 1)
    for g, (a, b) in DESDE.items():
        for o in grupos[g]:
            if o:
                o.hide_render = not a <= k <= b
                for h in o.children:
                    h.hide_render = o.hide_render
    render(esc, f'{salida}/isla-{e}.png')
    print('HECHO', e, flush=True)
