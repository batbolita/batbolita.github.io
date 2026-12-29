"""Ayudas para montar escenas de Blender por código (módulo `bpy`)."""
import math

import bpy
import numpy as np


def limpiar():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    return bpy.context.scene


def cycles(esc, ancho, alto, muestras, transparente=True, exposicion=0.0, contraste='AgX - Base Contrast'):
    esc.render.engine = 'CYCLES'
    c = esc.cycles
    c.device = 'CPU'
    c.samples = muestras
    c.use_adaptive_sampling = True
    c.adaptive_threshold = 0.02
    c.use_denoising = True
    c.denoiser = 'OPENIMAGEDENOISE'
    c.max_bounces = 8
    c.transparent_max_bounces = 24
    esc.render.resolution_x, esc.render.resolution_y = ancho, alto
    esc.render.film_transparent = transparente
    esc.render.image_settings.file_format = 'PNG'
    esc.render.image_settings.color_mode = 'RGBA'
    esc.view_settings.view_transform = 'AgX'
    try:
        esc.view_settings.look = contraste
    except TypeError:
        pass
    esc.view_settings.exposure = exposicion


def render(esc, ruta):
    esc.render.filepath = str(ruta)
    bpy.ops.render.render(write_still=True)


def malla(nombre, v, caras, material=None, suave=True, atributos=None, uv=None):
    """v: (N,3). caras: (M,3) o (M,4). atributos: {nombre: (N,) o (N,3)}."""
    v, caras = np.asarray(v, 'f4'), np.asarray(caras, 'i4')
    m = bpy.data.meshes.new(nombre)
    k = caras.shape[1]
    m.vertices.add(len(v))
    m.vertices.foreach_set('co', v.ravel())
    m.loops.add(caras.size)
    m.loops.foreach_set('vertex_index', caras.ravel())
    m.polygons.add(len(caras))
    m.polygons.foreach_set('loop_start', np.arange(0, caras.size, k, dtype='i4'))
    m.update(calc_edges=True)
    m.validate()
    if suave:
        m.polygons.foreach_set('use_smooth', np.ones(len(m.polygons), bool))
    for n, a in (atributos or {}).items():
        a = np.asarray(a, 'f4')
        if a.ndim == 1:
            m.attributes.new(n, 'FLOAT', 'POINT').data.foreach_set('value', a)
        else:
            m.attributes.new(n, 'FLOAT_VECTOR', 'POINT').data.foreach_set('vector', a.ravel())
    if uv is not None:
        m.uv_layers.new(name='UVMap').data.foreach_set('uv', np.asarray(uv, 'f4')[caras.ravel()].ravel())
    o = bpy.data.objects.new(nombre, m)
    bpy.context.scene.collection.objects.link(o)
    if material:
        m.materials.append(material)
    return o


class Junta:
    """Acumula trozos de malla triangulada en una sola."""

    def __init__(self):
        self.v, self.c, self.a, self.n = [], [], {}, 0

    def suma(self, v, c, **atr):
        c = np.asarray(c)
        if c.shape[1] == 4:
            c = np.concatenate([c[:, [0, 1, 2]], c[:, [0, 2, 3]]])
        self.v.append(np.asarray(v))
        self.c.append(c + self.n)
        for k, x in atr.items():
            x = np.asarray(x, float)
            self.a.setdefault(k, []).append(np.full(len(v), float(x)) if x.ndim == 0 else x)
        self.n += len(v)

    def objeto(self, nombre, material, suave=True):
        return malla(nombre, np.concatenate(self.v), np.concatenate(self.c), material, suave,
                     {k: np.concatenate(x) for k, x in self.a.items()})


def tubo(P, r, lados=8, tapa=True):
    """Tubo a lo largo de los puntos P con radio r (número o uno por punto)."""
    P = np.asarray(P, float)
    n = len(P)
    r = np.broadcast_to(np.asarray(r, float), (n,))
    T = np.gradient(P, axis=0)
    T /= np.maximum(np.linalg.norm(T, axis=1, keepdims=True), 1e-9)
    ref = np.array([0, 0, 1.0]) if abs(T[0, 2]) < .9 else np.array([1.0, 0, 0])
    U = np.zeros_like(P)
    u = np.cross(T[0], ref)
    for i in range(n):
        u = u - T[i] * np.dot(u, T[i])
        u /= max(np.linalg.norm(u), 1e-9)
        U[i] = u
    W = np.cross(T, U)
    a = np.linspace(0, 2 * np.pi, lados, endpoint=False)
    V = P[:, None] + (U[:, None] * np.cos(a)[None, :, None] + W[:, None] * np.sin(a)[None, :, None]) * r[:, None, None]
    V = V.reshape(-1, 3)
    i, j = np.meshgrid(np.arange(n - 1), np.arange(lados), indexing='ij')
    j2 = (j + 1) % lados
    C = np.stack([i * lados + j, i * lados + j2, (i + 1) * lados + j2, (i + 1) * lados + j], -1).reshape(-1, 4)
    if tapa:
        V = np.vstack([V, P[-1] + T[-1] * r[-1] * .6])
        k = (n - 1) * lados
        jj = np.arange(lados)
        t = np.stack([k + jj, k + (jj + 1) % lados, np.full(lados, len(V) - 1), np.full(lados, len(V) - 1)], -1)
        C = np.vstack([C, t])
    return V, C


# ------------------------------------------------------------- ruido en numpy

def _h(x, y, z, s):
    n = (x * 374761393 + y * 668265263 + z * 2147483647 + s * 1274126177) & 0xffffffff
    n = ((n ^ (n >> 13)) * 1274126177) & 0xffffffff
    return ((n ^ (n >> 16)) & 0xffff) / 65535.0


def ruido3(p, semilla=0):
    """Ruido de valor suave en 3D, de 0 a 1. p: (...,3)."""
    p = np.asarray(p, float)
    i = np.floor(p).astype(np.int64)
    f = p - i
    f = f * f * f * (f * (f * 6 - 15) + 10)
    r = 0
    for a in (0, 1):
        for b in (0, 1):
            for c in (0, 1):
                w = (f[..., 0] if a else 1 - f[..., 0]) * (f[..., 1] if b else 1 - f[..., 1]) * (f[..., 2] if c else 1 - f[..., 2])
                r = r + w * _h(i[..., 0] + a, i[..., 1] + b, i[..., 2] + c, semilla)
    return r


def fbm(p, octavas=5, semilla=0, cresta=False, caida=.5, salto=2.03):
    p = np.asarray(p, float)
    t, a, s = 0, 1.0, 0
    for o in range(octavas):
        n = ruido3(p, semilla + o * 17)
        t = t + a * ((1 - np.abs(2 * n - 1)) ** 2 if cresta else n)
        s += a
        a *= caida
        p = p * salto + 11.3
    return t / s


def suave(a, b, x):
    t = np.clip((np.asarray(x, float) - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


# ------------------------------------------------------------- materiales

class Nodos:
    """Atajo para montar materiales: n('Tipo', entrada=valor o (nodo, salida))."""

    def __init__(self, nombre, mundo=False):
        self.m = (bpy.data.worlds if mundo else bpy.data.materials).new(nombre)
        self.m.use_nodes = True
        self.t = self.m.node_tree
        self.t.nodes.clear()

    def __call__(self, tipo, _p=None, **e):
        n = self.t.nodes.new(('ShaderNode' + tipo) if not tipo.startswith('ShaderNode') else tipo)
        for k, v in (_p or {}).items():
            setattr(n, k, v)
        for k, v in e.items():
            self.pon(n, k.replace('_', ' '), v)
        return n

    def pon(self, n, clave, v):
        ent = n.inputs[int(clave[1:])] if clave[0] == 'i' and clave[1:].isdigit() else n.inputs[clave]
        if isinstance(v, tuple) and len(v) == 2 and hasattr(v[0], 'outputs'):
            self.t.links.new(v[0].outputs[v[1]], ent)
        elif hasattr(v, 'outputs'):
            self.t.links.new(v.outputs[0], ent)
        else:
            if ent.type == 'RGBA' and len(v) == 3:
                v = (*v, 1)
            ent.default_value = v

    def rampa(self, fac, *paradas):
        n = self.t.nodes.new('ShaderNodeValToRGB')
        cr = n.color_ramp
        while len(cr.elements) < len(paradas):
            cr.elements.new(.5)
        for e, (p, c) in zip(cr.elements, paradas):
            e.position = p
            e.color = (c, c, c, 1) if np.isscalar(c) else (*c[:3], 1)
        self.pon(n, 'Fac', fac)
        return n

    def mezcla(self, fac, a, b, modo='MIX'):
        n = self.t.nodes.new('ShaderNodeMix')
        n.data_type = 'RGBA'
        n.blend_type = modo
        for ent, v in ((n.inputs[0], fac), (n.inputs[6], a), (n.inputs[7], b)):
            if isinstance(v, tuple) and hasattr(v[0], 'outputs'):
                self.t.links.new(v[0].outputs[v[1]], ent)
            elif hasattr(v, 'outputs'):
                self.t.links.new(v.outputs[0], ent)
            elif np.isscalar(v):
                ent.default_value = v
            else:
                ent.default_value = (*v[:3], 1)
        return (n, 2)

    def cuenta(self, op, a, b=0.0):
        n = self.t.nodes.new('ShaderNodeMath')
        n.operation = op
        for ent, v in zip(n.inputs, (a, b)):
            if isinstance(v, tuple):
                self.t.links.new(v[0].outputs[v[1]], ent)
            elif hasattr(v, 'outputs'):
                self.t.links.new(v.outputs[0], ent)
            else:
                ent.default_value = v
        return n

    def fin(self, superficie, volumen=None):
        s = self.t.nodes.new('ShaderNodeOutputWorld' if isinstance(self.m, bpy.types.World) else 'ShaderNodeOutputMaterial')
        self.t.links.new(superficie.outputs[0], s.inputs['Surface'])
        if volumen:
            self.t.links.new(volumen.outputs[0], s.inputs['Volume'])
        return self.m


def rgb(h):
    """Color hexadecimal a lineal."""
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c)


def camara(esc, donde, mira, lente=35, dy=0.0, dx=0.0):
    from mathutils import Vector
    c = bpy.data.cameras.new('camara')
    c.lens = lente
    c.shift_y, c.shift_x = dy, dx
    c.clip_end = 20000
    o = bpy.data.objects.new('camara', c)
    o.location = donde
    o.rotation_euler = (Vector(mira) - Vector(donde)).to_track_quat('-Z', 'Y').to_euler()
    esc.collection.objects.link(o)
    esc.camera = o
    return o


def sol(esc, direccion, fuerza, color=(1, 1, 1), angulo=.5):
    from mathutils import Vector
    l = bpy.data.lights.new('sol', 'SUN')
    l.energy, l.color, l.angle = fuerza, color, math.radians(angulo)
    o = bpy.data.objects.new('sol', l)
    o.rotation_euler = Vector(direccion).to_track_quat('Z', 'Y').to_euler()
    esc.collection.objects.link(o)
    return o


def pasada_datos(esc, ruta, cerca, lejos, atributo='vaiven', muestras=8):
    """Segunda pasada sin luces: profundidad (R), cuánto mira hacia arriba (G) y vaivén (B)."""
    n = Nodos('datos')
    cam = n('CameraData')
    prof = n('MapRange', Value=(cam, 'View Z Depth'), From_Min=cerca, From_Max=lejos)
    geo = n('NewGeometry')
    sep = n('SeparateXYZ', Vector=(geo, 'Normal'))
    arriba = n.cuenta('MAXIMUM', (sep, 'Z'), 0.0)
    at = n('Attribute', dict(attribute_name=atributo))
    col = n('CombineColor', Red=prof, Green=arriba, Blue=(at, 'Fac'))
    esc.view_layers[0].material_override = n.fin(n('Emission', Color=col))
    esc.view_settings.view_transform = 'Raw'
    esc.view_settings.look = 'None'
    esc.view_settings.exposure = 0
    esc.cycles.samples = muestras
    esc.cycles.use_denoising = False
    render(esc, ruta)
