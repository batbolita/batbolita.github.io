"""Iconos, pompas del juego, palas, globos y delfín.

Uso: python objetos.py carpeta_modelos ../img [nombres...] [--muestras N]
"""
import os
import sys

from comun import *
import peces as taller_peces
from PIL import Image
from mathutils import Vector

args = [a for a in sys.argv[1:] if not a.startswith('--')]
MU = int(sys.argv[sys.argv.index('--muestras') + 1]) if '--muestras' in sys.argv else 160
args = [a for a in args if a != str(MU)]
modelos, salida, PEDIDOS = args[0], args[1], args[2:]
TMP = '/tmp/burbuja-tmp'
os.makedirs(TMP, exist_ok=True)


def estudio(ancho, alto, cielo=1.0, sol_=3.0, orto=2.2, exposicion=.3, alto_cam=0.0, giro=0.0):
    esc = limpiar()
    cycles(esc, ancho, alto, MU, True, exposicion, 'AgX - Medium High Contrast')
    esc.cycles.film_transparent_glass = True
    esc.cycles.max_bounces = 16
    esc.cycles.transmission_bounces = 16
    esc.cycles.caustics_refractive = True
    n = Nodos('mundo', True)
    co = n('TexCoord')
    m = n('Mapping', Vector=(co, 'Generated'), Rotation=(0, 0, math.radians(giro)))
    im = bpy.data.images.load(os.path.abspath(f'{modelos}/kloofendal_48d_partly_cloudy_puresky.hdr'))
    esc.world = n.fin(n('Background', Color=n('TexEnvironment', dict(image=im), Vector=m), Strength=cielo))
    if sol_:
        sol(esc, (.5, -.6, .9), sol_, (1, .96, .9), 1)
    c = camara(esc, (0, -10, alto_cam), (0, 0, 0), 50)
    c.data.type = 'ORTHO'
    c.data.ortho_scale = orto
    return esc


def plato(esc, fuerza=1.0):
    """Fondo claro de estudio con dos ventanas de luz que se reflejan en el cristal."""
    n = Nodos('plato', True)
    z = n('SeparateXYZ', Vector=(n('TexCoord'), 'Generated'))
    f = n('MapRange', Value=(z, 'Z'), From_Min=-1.0, From_Max=1.0)
    c = n.rampa(f, (0, (.75, .95, 1)), (.35, (.32, .62, .85)), (.55, (.16, .42, .75)), (.75, (.45, .78, 1)), (1, (1, 1, 1)))
    esc.world = n.fin(n('Background', Color=c, Strength=fuerza))
    for x, y, zz, w, h, e in ((-5.2, -4.5, 7, 9, 6.5, 5), (6, -4, -6, 6, 4, 2.2)):
        n = Nodos('ventana')
        o = malla('ventana', [[-w / 2, -h / 2, 0], [w / 2, -h / 2, 0], [w / 2, h / 2, 0], [-w / 2, h / 2, 0]], [[0, 1, 2, 3]], n.fin(n('Emission', Color=(1, 1, 1), Strength=e)), False)
        o.location = (x, y, zz)
        o.rotation_euler = (Vector((0, 0, 0)) - Vector((x, y, zz))).to_track_quat('Z', 'Y').to_euler()


def tapiz(paradas, fuerza=1.0, r=.985, desde=-1.0, hasta=1.0):
    """Media bola por detrás, con un degradado de abajo arriba."""
    a, b = np.meshgrid(np.linspace(0, np.pi, 60), np.linspace(0, np.pi, 60))
    v = np.stack([np.sin(a) * np.cos(b), np.sin(a) * np.sin(b), np.cos(a)], -1).reshape(-1, 3) * r
    q = (np.arange(59)[:, None] * 60 + np.arange(59)).ravel()
    n = Nodos('tapiz')
    z = n('SeparateXYZ', Vector=(n('NewGeometry'), 'Position'))
    f = n('MapRange', Value=(z, 'Z'), From_Min=desde, From_Max=hasta)
    malla('tapiz', v, np.stack([q, q + 1, q + 61, q + 60], -1), n.fin(n('Emission', Color=n.rampa(f, *[(p, rgb(c)) for p, c in paradas]), Strength=fuerza)))


def viva(esc, exposicion=0.0):
    """Colores sin la curva de película: para objetos pequeños de cristal."""
    esc.view_settings.view_transform = 'Standard'
    esc.view_settings.look = 'None'
    esc.view_settings.exposure = exposicion


def m_cristal():
    """Pared fina de cristal: deja pasar la luz y refleja en el borde."""
    n = Nodos('cristal')
    f = n('Fresnel', IOR=1.5)
    return n.fin(n('MixShader', Fac=n.rampa(f, (.03, .05), (.4, .5), (1, 1)), i1=n('BsdfTransparent', Color=(.97, .995, 1)), i2=n('BsdfGlossy', Roughness=0.0)))


def guarda(esc, nombre, lado=None, calidad=88):
    ruta = f'{TMP}/{nombre}.png'
    render(esc, ruta)
    im = Image.open(ruta)
    if lado:
        im = im.resize(lado, Image.LANCZOS)
    im.save(f'{salida}/{nombre}.webp', quality=calidad, method=6)
    print('HECHO', nombre, im.size, os.path.getsize(f'{salida}/{nombre}.webp') // 1024, 'KB', flush=True)


def bola(r, donde=(0, 0, 0), mat=None, nombre='bola', dentro=None, n=128):
    u, w = np.meshgrid(np.linspace(0, np.pi, n // 2), np.linspace(0, 2 * np.pi, n))
    v = np.stack([np.sin(u) * np.cos(w), np.sin(u) * np.sin(w), np.cos(u)], -1).reshape(-1, 3)
    k = n // 2
    q = (np.arange(n - 1)[:, None] * k + np.arange(k - 1)).ravel()
    o = malla(nombre, v * r, np.stack([q, q + 1, q + k + 1, q + k], -1)[:, ::-1], mat)
    import bmesh
    b = bmesh.new()
    b.from_mesh(o.data)
    bmesh.ops.remove_doubles(b, verts=b.verts, dist=1e-5)
    bmesh.ops.recalc_face_normals(b, faces=b.faces)
    b.to_mesh(o.data)
    b.free()
    o.data.polygons.foreach_set('use_smooth', np.ones(len(o.data.polygons), bool))
    o.location = donde
    return o


def m_vidrio(nombre, color=(1, 1, 1), ior=1.45, densidad=0.0, rug=0.0):
    n = Nodos(nombre)
    vol = n('VolumeAbsorption', Color=color, Density=densidad) if densidad else None
    return n.fin(n('BsdfPrincipled', Base_Color=(1, 1, 1), Transmission_Weight=1.0, Roughness=rug, IOR=ior), vol)


def m_pompa(nombre='pompa', giro=0.0):
    """Película de jabón: casi invisible de frente, irisada hacia el borde."""
    n = Nodos(nombre)
    g = n('TexCoord')
    lw = n('LayerWeight', Blend=.32)
    z = n('TexNoise', Vector=n('Mapping', Vector=(g, 'Object'), Scale=(1.2, 1.2, 2.6), Rotation=(giro, .4, 0)), Scale=1.6, Detail=3.0, Distortion=1.6)
    f = n.cuenta('ADD', n.cuenta('MULTIPLY', (lw, 'Facing'), 1.35), n.cuenta('MULTIPLY', (z, 'Fac'), .9))
    f = n.cuenta('FRACT', f)
    c = n.rampa(f, (0, rgb('#ff5fb0')), (.18, rgb('#ffd84a')), (.36, rgb('#5dffa0')), (.54, rgb('#3fd0ff')), (.72, rgb('#7a6bff')), (.88, rgb('#ff6fd0')), (1, rgb('#ff5fb0')))
    c = n.mezcla(.22, c, (1, 1, 1))
    k = n.rampa((lw, 'Facing'), (0, .10), (.4, .26), (.75, .62), (.95, 1))
    return n.fin(n('MixShader', Fac=k, i1=n('BsdfTransparent'), i2=n('BsdfGlossy', Color=c, Roughness=.015)))


def hacer_pompa():
    esc = estudio(400, 400, 1.7, 5, 2.06)
    plato(esc, 1.2)
    viva(esc)
    bola(1, mat=m_pompa())
    guarda(esc, 'pompa', (200, 200))


# ---------------------------------------------------------------- iconos

def pez(especie, donde, L, giro=0.0, fase=.9):
    e = taller_peces.ESPECIES[especie]
    p, nn, uv, m, i = taller_peces.modelar(especie, e, 2)
    s = .5 - p[:, 0]
    amp = .01 + .085 * s * s
    p = p.copy()
    p[:, 2] += amp * np.sin(fase - s * 3.4) * .8
    piel = Image.open(f'../peces/{especie}-piel.webp').convert('RGBA')
    piel.save(f'{TMP}/{especie}.png')
    n = Nodos('piel')
    t = n('TexImage', dict(image=bpy.data.images.load(f'{TMP}/{especie}.png')))
    n.t.links.new(n('UVMap').outputs[0], t.inputs[0])
    cuerpo = n('BsdfPrincipled', Base_Color=(t, 'Color'), Roughness=.32, Subsurface_Weight=.15, Subsurface_Scale=.03, Alpha=(t, 'Alpha'), Coat_Weight=.4)
    mat = n.fin(cuerpo)
    n = Nodos('ojo')
    at = n('Attribute', dict(attribute_name='radio'))
    ojo = n.fin(n('BsdfPrincipled', Base_Color=n.rampa((at, 'Fac'), (.39, (.004, .004, .006)), (.42, rgb('#e0a040')), (.7, rgb('#8a5a1a')), (.85, (.02, .02, .02))), Roughness=.05))
    esOjo = m[i[:, 0], 0] == taller_peces.OJO
    P = np.stack([p[:, 0], -p[:, 2], p[:, 1]], -1) * L
    UV = np.stack([uv[:, 0], 1 - uv[:, 1]], -1)
    padre = bpy.data.objects.new('pez', None)
    bpy.context.scene.collection.objects.link(padre)
    for caras, mt in ((i[~esOjo], mat), (i[esOjo], ojo)):
        r = np.hypot(uv[:, 0] * 2 - 1, uv[:, 1] * 2 - 1)
        o = malla('trozo', P, caras, mt, True, {'radio': r}, UV)
        o.parent = padre
    padre.location = donde
    padre.rotation_euler = (0, 0, giro)
    return padre


def hacer_icono_pecera():
    esc = estudio(640, 640, 1.25, 5, 2.12, .25, 1.6)
    plato(esc, 1.0)
    bola(1, mat=m_cristal())
    # Agua: media esfera por detrás con el azul de la pecera
    viva(esc, -.1)
    tapiz([(.1, '#0a4f9e'), (.5, '#1192d6'), (.8, '#4fd4f0'), (.95, '#d8fbff')])
    pez('mandarino', (.06, -.1, .02), .92, -.35)
    r = 200
    X, Y = np.meshgrid(np.linspace(-.95, .95, r), np.linspace(-.95, .95, r))
    R = np.hypot(X, Y)
    Z = -.66 + .14 * (fbm(np.stack([X * 2, Y * 2, 0 * X], -1), 4, 3) - .5)
    j, k = np.meshgrid(np.arange(r - 1), np.arange(r - 1), indexing='ij')
    q = (j * r + k).ravel()
    C = np.stack([q, q + 1, q + r + 1, q + r], -1)
    ok = (np.sqrt(R**2 + Z**2).ravel()[C].max(1) < .985)
    n = Nodos('arena')
    z = n('TexNoise', Scale=60.0, Detail=4.0)
    malla('arena', np.stack([X, Y, Z], -1).reshape(-1, 3), C[ok], n.fin(n('BsdfPrincipled', Base_Color=n.rampa(z, (.35, rgb('#b89a63')), (.65, rgb('#f0dfb4'))), Roughness=.9)))
    j = Junta()
    az = np.random.default_rng(3)
    for _ in range(46):
        x, y = -.42 + az.normal(0, .12), .28 + az.normal(0, .1)
        h = az.uniform(.35, .85)
        t = np.linspace(0, 1, 12)
        P = np.stack([x + az.normal(0, .14) * t**2, y + 0 * t, -.7 + h * t], -1)
        l = np.stack([.018 * np.sqrt(1.02 - t), 0 * t, 0 * t], -1)
        v = np.concatenate([P - l, P + l])
        k = np.arange(11)[:, None]
        j.suma(v, k + [0, 12, 13, 1])
    n = Nodos('alga')
    j.objeto('algas', n.fin(n('MixShader', Fac=.5, i1=n('BsdfPrincipled', Base_Color=rgb('#4f9c1c'), Roughness=.4), i2=n('BsdfTranslucent', Color=rgb('#8bd035')))))
    guarda(esc, 'icono-pecera', (240, 240))


def hacer_icono_burbujas():
    esc = estudio(640, 640, 1.9, 6, 2.12)
    plato(esc, 1.2)
    viva(esc)
    for k, (x, y, z, r) in enumerate([(-.28, 0, -.24, .68), (.52, -.3, .40, .42), (.62, .1, -.52, .28), (-.42, -.5, .68, .2)]):
        bola(r, (x, y, z), m_pompa(f'p{k}', k * 1.3))
    guarda(esc, 'icono-burbujas', (240, 240))


def hacer_icono_mundo():
    esc = estudio(640, 640, 1.1, 5, 2.12, .1, 2.2)
    plato(esc, 1.1)
    viva(esc)
    tapiz([(.3, '#e9fbff'), (.5, '#8fd6ff'), (.9, '#1e7fe6')], 1.0, .984)
    n = Nodos('vidrio')
    bola(1, mat=m_cristal())
    r = 260
    X, Y = np.meshgrid(np.linspace(-1, 1, r), np.linspace(-1, 1, r))
    R = np.hypot(X, Y)
    P = np.stack([X * 2.4, Y * 2.4, 0 * X], -1)
    H = lambda X, Y: -.33 + .42 * np.exp(-((X + .16) / .36) ** 2 - ((Y - .1) / .34) ** 2) + .22 * np.exp(-((X - .4) / .26) ** 2 - (Y / .3) ** 2) + .07 * (fbm(np.stack([X * 4, Y * 4, 0 * X], -1), 5, 6) - .5) - .32 * suave(.5, .82, np.hypot(X, Y))
    Z = H(X, Y)
    j, k = np.meshgrid(np.arange(r - 1), np.arange(r - 1), indexing='ij')
    q = (j * r + k).ravel()
    C = np.stack([q, q + 1, q + r + 1, q + r], -1)
    ok = np.sqrt(R**2 + Z**2).ravel()[C].max(1) < .975
    n = Nodos('tierra')
    g = n('NewGeometry')
    z = n('SeparateXYZ', Vector=(g, 'Position'))
    ru = n('TexNoise', Scale=26.0, Detail=6.0)
    alt = n.cuenta('ADD', (z, 'Z'), n.cuenta('MULTIPLY', ru, .05))
    c = n.rampa(n('MapRange', Value=alt, From_Min=-.5, From_Max=0.0), (.1, rgb('#c9ad74')), (.24, rgb('#ecd9a8')), (.36, rgb('#d9c48c')), (.42, rgb('#3f7414')), (.7, rgb('#558f1c')))
    malla('tierra', np.stack([X, Y, Z], -1).reshape(-1, 3), C[ok], n.fin(n('BsdfPrincipled', Base_Color=c, Roughness=.9)))
    # Mar
    a = np.linspace(0, 2 * np.pi, 129)[:-1]
    rm = np.sqrt(.985**2 - .41**2)
    rr = np.linspace(0, rm, 40)[:, None]
    v = np.stack([rr * np.cos(a), rr * np.sin(a), 0 * rr * a - .41], -1).reshape(-1, 3)
    q = (np.arange(39)[:, None] * 128 + np.arange(128)).ravel()
    s = (np.arange(39)[:, None] * 128 + (np.arange(128) + 1) % 128).ravel()
    n = Nodos('mar')
    ol = n('TexNoise', Scale=16.0, Detail=5.0)
    malla('mar', v, np.stack([q, s, s + 128, q + 128], -1), n.fin(n('BsdfPrincipled', Base_Color=rgb('#0d8fc4'), Roughness=.04, Normal=n('Bump', Height=ol, Strength=.35, Distance=.05))))
    # Lo que queda bajo el mar dentro de la bola
    u = np.linspace(np.arccos(-.41 / .985), np.pi, 30)[:, None]
    v = np.stack([np.sin(u) * np.cos(a), np.sin(u) * np.sin(a), np.cos(u) + 0 * a], -1).reshape(-1, 3) * .985
    q = (np.arange(29)[:, None] * 128 + np.arange(128)).ravel()
    s = (np.arange(29)[:, None] * 128 + (np.arange(128) + 1) % 128).ravel()
    n = Nodos('hondo')
    lw = n('LayerWeight', Blend=.4)
    malla('hondo', v, np.stack([q, s, s + 128, q + 128], -1), n.fin(n('BsdfPrincipled', Base_Color=n.rampa((lw, 'Facing'), (0, rgb('#0a6fb0')), (.8, rgb('#35c6ea'))), Roughness=.2)))
    # Hierba y árbol
    az = np.random.default_rng(4)
    j = Junta()
    x, y = az.uniform(-.75, .75, 26000), az.uniform(-.75, .75, 26000)
    zz = H(x, y)
    for px, py, pz in zip(x[zz > -.29], y[zz > -.29], zz[zz > -.29]):
        h, a2 = az.uniform(.015, .038), az.uniform(0, 6.28)
        d = np.array([np.cos(a2), np.sin(a2), 0]) * .0035
        b = np.array([px, py, pz - .004])
        j.suma(np.array([b - d, b + d, b + [*az.normal(0, .009, 2), h]]), np.array([[0, 1, 2]]), tono=az.random())
    n = Nodos('hierba')
    at = n('Attribute', dict(attribute_name='tono'))
    c = n.rampa((at, 'Fac'), (0, rgb('#3c7d10')), (1, rgb('#a5d83e')))
    j.objeto('hierba', n.fin(n('MixShader', Fac=.4, i1=n('BsdfPrincipled', Base_Color=c, Roughness=.5), i2=n('BsdfTranslucent', Color=c))), False)
    base = np.array([-.14, .05, float(H(np.array([-.14]), np.array([.05]))[0]) - .02])
    tronco, hojas = Junta(), Junta()
    copas = [((0, 0, .66), .25), ((-.21, .02, .54), .19), ((.22, 0, .55), .20), ((.06, -.13, .50), .19), ((-.09, .12, .52), .19), ((.10, .02, .79), .15)]
    for centro, r in copas:
        centro = np.array(centro)
        t = np.linspace(0, 1, 14)[:, None]
        P = base + centro * [1, 1, .92] * np.hstack([t**2.2, t**2.2, t])
        P[:, 0] += .02 * np.sin(t[:, 0] * 7)
        tronco.suma(*tubo(P, .040 * (1 - t[:, 0]) + .006))
        for _ in range(2600):
            d = az.normal(size=3)
            d /= np.linalg.norm(d)
            p = base + centro + d * r * az.uniform(.55, 1.06) * [1, 1, .82]
            a = np.cross(d + az.normal(0, .6, 3), az.normal(size=3))
            a /= np.linalg.norm(a)
            b = np.cross(a, d + az.normal(0, .5, 3))
            b /= np.linalg.norm(b)
            L = az.uniform(.020, .034)
            hojas.suma(np.array([p - a * L, p + b * L * .5, p + a * L, p - b * L * .5]), np.array([[0, 1, 2, 3]]), tono=az.random())
    n = Nodos('corteza')
    tronco.objeto('tronco', n.fin(n('BsdfPrincipled', Base_Color=n.rampa(n('TexNoise', Scale=60.0, Detail=6.0), (.3, rgb('#4a3222')), (.7, rgb('#9a7655'))), Roughness=.9)))
    n = Nodos('hojas')
    c = n.rampa((n('Attribute', dict(attribute_name='tono')), 'Fac'), (0, rgb('#2f7d14')), (.6, rgb('#63b022')), (1, rgb('#b4dd48')))
    hojas.objeto('hojas', n.fin(n('MixShader', Fac=.42, i1=n('BsdfPrincipled', Base_Color=c, Roughness=.42), i2=n('BsdfTranslucent', Color=c))), False)
    guarda(esc, 'icono-mundo', (240, 240))


# ---------------------------------------------------------------- pompas del juego

def contorno(forma):
    t = np.linspace(0, 2 * np.pi, 120, endpoint=False)
    if forma == 'gota':
        r = .30
        x = r * np.sin(t) * np.sin(t / 2) ** 1.4 * 1.25
        return np.stack([x, .06 + .40 * np.cos(t)], -1)
    if forma == 'hoja':
        a = np.linspace(-1, 1, 60)
        lado = np.stack([a * .42, .23 * (1 - a**2) ** .8], -1)
        p = np.vstack([lado, lado[::-1][1:-1] * [1, -1]])
        c, s = np.cos(.8), np.sin(.8)
        return p @ np.array([[c, s], [-s, c]])
    if forma == 'sol':
        k = np.arange(20)
        r = np.where(k % 2, .24, .42)
        return np.stack([r * np.cos(k * np.pi / 10 + .157), r * np.sin(k * np.pi / 10 + .157)], -1)
    if forma == 'flor':
        r = .27 + .13 * np.abs(np.cos(2.5 * t)) ** .7
        return np.stack([r * np.sin(t), r * np.cos(t)], -1)
    if forma == 'luna':
        a = np.linspace(.75, 2 * np.pi - .75, 70)
        f = np.stack([.4 * np.cos(a), .4 * np.sin(a)], -1)
        b = np.linspace(2 * np.pi - 1.12, 1.12, 50)
        d = np.stack([.17 + .30 * np.cos(b), .303 * np.sin(b)], -1)
        return np.vstack([f, d]) - [.05, 0]
    return np.array([[0, .44], [.3, 0], [0, -.44], [-.3, 0]])


def hacer_bola(nombre, color, forma):
    esc = estudio(320, 320, 1.35, 5, 2.04, .45)
    plato(esc, 1.35)
    viva(esc)
    bola(1, mat=m_cristal())
    c = np.array([int(color[i:i + 2], 16) for i in (1, 3, 5)]) / 255
    h = lambda q: '#' + ''.join(f'{int(round(255 * min(1, max(0, x)))):02x}' for x in q)
    tapiz([(.02, h(c + (1 - c) * .75)), (.24, h(c + (1 - c) * .25)), (.5, h(c * .92)), (.72, h(c * .72)), (1, h(c * .6))])
    p = contorno(forma) * 1.32
    from mathutils.geometry import tessellate_polygon
    tri = np.array(tessellate_polygon([[Vector((*q, 0)) for q in p]]))
    k = len(p)
    v = np.vstack([np.stack([p[:, 0], 0 * p[:, 0] - .38, p[:, 1]], -1), np.stack([p[:, 0], 0 * p[:, 0] - .24, p[:, 1]], -1)])
    c = np.vstack([tri, tri[:, ::-1] + k, np.stack([np.arange(k), (np.arange(k) + 1) % k, np.arange(k) + k], -1), np.stack([(np.arange(k) + 1) % k, (np.arange(k) + 1) % k + k, np.arange(k) + k], -1)])
    n = Nodos('dibujo')
    malla('dibujo', v, c, n.fin(n('AddShader', i0=n('BsdfPrincipled', Base_Color=(.95, .95, .95), Roughness=.4), i1=n('Emission', Color=(1, 1, 1), Strength=.35))), False)
    guarda(esc, f'bola-{nombre}', (160, 160))


BOLAS = dict(azul=('#1f8dff', 'gota'), verde=('#5fd61a', 'hoja'), naranja=('#ff8a0a', 'sol'), rosa=('#ff3f93', 'flor'), morada=('#8a3dff', 'luna'), blanca=('#d5e4ee', 'rombo'))
for k, (c, f) in BOLAS.items():
    globals()[f'hacer_bola_{k}'] = (lambda k=k, c=c, f=f: hacer_bola(k, c, f))


# ---------------------------------------------------------------- aire

def hacer_gota():
    esc = estudio(320, 440, 1.2, 4, 2.9)
    plato(esc, 1.2)
    viva(esc)
    t = np.linspace(0, np.pi, 90)
    r = np.sin(t) * np.sin(t / 2) ** 1.5 * 1.18
    z = 1.05 * np.cos(t) + .12
    a = np.linspace(0, 2 * np.pi, 97)
    v = np.stack([r[:, None] * np.cos(a), r[:, None] * np.sin(a), np.broadcast_to(z[:, None], (90, 97))], -1).reshape(-1, 3)
    q = (np.arange(1, 88)[:, None] * 97 + np.arange(96)).ravel()
    c = np.stack([q, q + 97, q + 98, q + 1], -1)
    malla('gota', v * 1.25, c, m_cristal())
    n = Nodos('dentro')
    z = n('SeparateXYZ', Vector=(n('NewGeometry'), 'Position'))
    f = n('MapRange', Value=(z, 'Z'), From_Min=-1.2, From_Max=1.4)
    d = malla('dentro', v * 1.235, c, n.fin(n('Emission', Color=n.rampa(f, (.0, rgb('#d5fbff')), (.2, rgb('#5fd0ff')), (.45, rgb('#1a86ea')), (.7, rgb('#1566cf')), (1, rgb('#a9e4ff'))))))
    d.location.y = .02
    guarda(esc, 'gota', (80, 110))


def hacer_palas():
    esc = estudio(720, 720, .85, 3.2, 2.06, .3)
    n = Nodos('blanco')
    b = n.fin(n('BsdfPrincipled', Base_Color=rgb('#f4f6f7'), Roughness=.3))
    for k in range(3):
        t = np.linspace(0, 1, 60)
        cuerda = np.interp(t, [0, .06, .22, .6, .95, 1], [.030, .034, .085, .050, .022, .004])
        grueso = np.interp(t, [0, .06, .22, 1], [.030, .028, .016, .002])
        giro = np.interp(t, [0, .2, 1], [.7, .45, .05])
        a = np.linspace(0, 2 * np.pi, 25)[:-1]
        px = (np.cos(a) * .5 + .22 * (np.interp(t, [0, .2], [0, 1]))[:, None]) * cuerda[:, None]
        py = np.sin(a) * .5 * grueso[:, None]
        X = px * np.cos(giro)[:, None] - py * np.sin(giro)[:, None]
        Y = px * np.sin(giro)[:, None] + py * np.cos(giro)[:, None]
        Z = np.broadcast_to((.03 + .96 * t)[:, None], X.shape)
        w = k * 2 * np.pi / 3
        v = np.stack([X * np.cos(w) + Z * np.sin(w), Y, -X * np.sin(w) + Z * np.cos(w)], -1).reshape(-1, 3)
        i, j = np.meshgrid(np.arange(59), np.arange(24), indexing='ij')
        c = np.stack([i * 24 + j, i * 24 + (j + 1) % 24, (i + 1) * 24 + (j + 1) % 24, (i + 1) * 24 + j], -1).reshape(-1, 4)
        malla(f'pala{k}', v, c, b)
    o = bola(.062, (0, -.01, 0), b)
    o.scale = (1, 1.5, 1)
    guarda(esc, 'palas', (320, 320), 90)


def hacer_globo(nombre, colores):
    esc = estudio(480, 660, 1.0, 4, 2.75, .3)
    esc.camera.data.ortho_scale = 2.75
    esc.camera.location.z = -.25
    esc.camera.rotation_euler = (math.pi / 2, 0, 0)
    t = np.linspace(0, 1, 90)
    r = np.interp(t, [0, .04, .12, .25, .4, .55, .7, .85, .95, 1], [.0, .22, .5, .80, .97, 1, .9, .62, .36, .2])
    from scipy.ndimage import gaussian_filter1d
    r = gaussian_filter1d(r, 3, mode='nearest')
    r[0] = 0
    z = np.interp(t, [0, 1], [1.0, -1.02]) + .06 * np.sin(t * np.pi)
    G, F = 20, 16
    a = np.linspace(0, 2 * np.pi, G * F + 1)
    bul = 1 + .035 * np.abs(np.sin(a * G / 2)) * np.ones_like(t)[:, None]
    R = r[:, None] * bul
    v = np.stack([R * np.cos(a), R * np.sin(a), np.broadcast_to(z[:, None], R.shape)], -1).reshape(-1, 3)
    k = G * F + 1
    i, j = np.meshgrid(np.arange(89), np.arange(k - 1), indexing='ij')
    c = np.stack([i * k + j, i * k + j + 1, (i + 1) * k + j + 1, (i + 1) * k + j], -1).reshape(-1, 4)
    gajo = (j.ravel() // F)
    c = c[k - 1:]                                       # sin las caras del polo, que no tienen área
    i, gajo = i[1:], gajo[k - 1:]
    o = malla('globo', v, c)
    for q in colores:
        n = Nodos('tela')
        te = n('TexNoise', Scale=7.0, Detail=5.0)
        p = n('BsdfPrincipled', Base_Color=rgb(q), Roughness=.45, Normal=n('Bump', Height=te, Strength=.25, Distance=.05))
        o.data.materials.append(n.fin(n('MixShader', Fac=.4, i1=p, i2=n('BsdfTranslucent', Color=rgb(q)))))
    fila = i.ravel()
    idx = gajo % 2
    if len(colores) > 2:
        idx = np.where((fila > 38) & (fila < 56), 2, idx)
    o.data.polygons.foreach_set('material_index', idx.astype('i4'))
    n = Nodos('mimbre')
    ex = n('TexBrick', Scale=26.0, Color1=rgb('#8a5a2a'), Color2=rgb('#b07a3e'), Mortar=rgb('#3a2412'))
    mim = n.fin(n('BsdfPrincipled', Base_Color=(ex, 'Color'), Roughness=.8))
    w, h, zc = .115, .19, -1.40
    q = np.array([[sx * w * (1 if s else .9), sy * w * (1 if s else .9), zc + s * h] for s in (0, 1) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))])
    malla('cesta', q, [[0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7], [0, 3, 2, 1]], mim, False)
    j = Junta()
    aro = np.array([[w * a, w * b, zc + h] for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1), (-1, -1))])
    v, c = tubo(aro, .016, 8)
    j.suma(v, c)
    for s in range(12):
        an = s * np.pi / 6 + .2
        b = np.array([np.sign(np.cos(an)) * min(w, abs(np.cos(an)) * w * 1.4), np.sign(np.sin(an)) * min(w, abs(np.sin(an)) * w * 1.4), zc + h])
        v, c = tubo(np.array([b, [np.cos(an) * .2, np.sin(an) * .2, -1.0]]), .0045, 5)
        j.suma(v, c)
    n = Nodos('cuerda')
    j.objeto('cuerdas', n.fin(n('BsdfPrincipled', Base_Color=rgb('#4a3018'), Roughness=.7)))
    guarda(esc, nombre, (192, 264))


hacer_globo_rojo = lambda: hacer_globo('globo-rojo', ['#e01818', '#fff4e6'])
hacer_globo_azul = lambda: hacer_globo('globo-azul', ['#0a6fe8', '#29b6ff', '#ffd21a'])
hacer_globo_verde = lambda: hacer_globo('globo-verde', ['#3fb51a', '#f7ffe8'])


def hacer_delfin():
    esc = estudio(900, 560, 1.0, 4, 2.5, .2)
    x = np.linspace(0, 1, 140)                          # de la punta del morro a la cola
    alto = np.interp(x, [0, .015, .07, .10, .15, .22, .35, .48, .62, .76, .88, .96, 1], [.004, .018, .024, .034, .066, .084, .104, .106, .086, .054, .030, .020, .014])
    bajo = np.interp(x, [0, .015, .07, .10, .15, .22, .35, .48, .62, .76, .88, .96, 1], [.004, .018, .026, .036, .054, .076, .100, .104, .080, .048, .028, .018, .012])
    anc = np.interp(x, [0, .015, .07, .10, .15, .22, .35, .48, .62, .76, .88, .96, 1], [.004, .018, .026, .036, .064, .084, .104, .102, .076, .040, .018, .012, .008])
    from scipy.ndimage import gaussian_filter1d
    alto, bajo, anc = (gaussian_filter1d(q, 2.2, mode='nearest') for q in (alto, bajo, anc))
    L = 2.15

    def eje(s):                                         # lomo arqueado, como en lo alto del salto
        ang = (s - .42) * 1.25
        return np.stack([-np.sin(ang) / 1.25, 0 * s, (np.cos(ang) - 1) / 1.25], -1), np.stack([-np.sin(ang), 0 * s, np.cos(ang)], -1), np.stack([-np.cos(ang), 0 * s, -np.sin(ang)], -1)
    c0, up, tg = eje(x)
    a = np.linspace(0, 2 * np.pi, 49)[:-1]
    y = np.where(np.sin(a) > 0, alto[:, None], bajo[:, None]) * np.sin(a)
    v = (c0[:, None] + up[:, None] * y[..., None] + np.array([0, 1, 0]) * (anc[:, None] * np.cos(a))[..., None]).reshape(-1, 3) * L
    i, j = np.meshgrid(np.arange(139), np.arange(48), indexing='ij')
    c = np.stack([i * 48 + j, i * 48 + (j + 1) % 48, (i + 1) * 48 + (j + 1) % 48, (i + 1) * 48 + j], -1).reshape(-1, 4)
    s = np.repeat(x, 48)
    lomo = np.tile(np.sin(a), 140)
    cap = suave(-.55, .55, lomo + .55 * np.exp(-((s - .42) / .14) ** 2) - .15 + .1 * np.sin(s * 9))
    n = Nodos('piel')
    at = n('Attribute', dict(attribute_name='capa'))
    ru = n('TexNoise', Scale=5.0, Detail=5.0)
    f = n.cuenta('ADD', (at, 'Fac'), n.cuenta('MULTIPLY', n.cuenta('SUBTRACT', ru, .5), .25))
    m = n.fin(n('BsdfPrincipled', Base_Color=n.rampa(f, (.12, rgb('#e6ecef')), (.45, rgb('#8d9ea9')), (.8, rgb('#3e4e5b'))), Roughness=.16, Coat_Weight=.6, Coat_Roughness=.04))
    malla('cuerpo', v, c, m, True, {'capa': cap})

    def aleta(s0, cuerda, punta, grueso, planta, lado, abajo=0.0):
        """Aleta con sección de ala. planta: dirección hacia la punta en (atrás, arriba, lado)."""
        t = np.linspace(0, 1, 26)[:, None]
        q = np.linspace(0, 2 * np.pi, 21)[:-1]
        C0, U, T = eje(np.array([s0]))
        base = C0[0] + U[0] * abajo
        d = -np.array(T[0]) * 0 + T[0] * planta[0] + U[0] * planta[1] + np.array([0, 1, 0]) * planta[2]
        w = cuerda * (1 - t**1.6) ** .75 + .003
        centro = base + d * t + T[0] * (punta * t**1.8)
        plano = np.cross(T[0], d / np.linalg.norm(d))
        V = centro[:, None] + T[0] * ((np.cos(q) * .5) * w)[..., None] + plano * ((np.sin(q) * grueso) * w)[..., None]
        ii, jj = np.meshgrid(np.arange(25), np.arange(20), indexing='ij')
        cc = np.stack([ii * 20 + jj, ii * 20 + (jj + 1) % 20, (ii + 1) * 20 + (jj + 1) % 20, (ii + 1) * 20 + jj], -1).reshape(-1, 4)
        malla('aleta', V.reshape(-1, 3) * L, cc, m, True, {'capa': np.full(V.size // 3, .85)})
    aleta(.47, .17, .07, .07, (.05, .13, 0), 0, .085)
    for k in (1, -1):
        aleta(.265, .095, .07, .09, (.06, -.10, k * .10), k, -.04)
        aleta(.985, .085, .06, .09, (.02, 0, k * .15), k)
    n = Nodos('ojo')
    neg = n.fin(n('BsdfPrincipled', Base_Color=(.01, .01, .012), Roughness=.05))
    C0, U, T = eje(np.array([.155]))
    bola(.019, (C0[0] + U[0] * -.004 + np.array([0, -.066, 0])) * L, neg, n=24)
    guarda(esc, 'delfin', (300, 187))


if __name__ == '__main__':
    todos = [k[6:] for k in list(globals()) if k.startswith('hacer_') and k != 'hacer_bola' and k != 'hacer_globo']
    for k in PEDIDOS or todos:
        globals()['hacer_' + k]()
