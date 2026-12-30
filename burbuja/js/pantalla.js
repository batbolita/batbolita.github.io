// La pantalla de las máquinas: 224 x 288 píxeles, una paleta fija, letra propia
// y dibujos escritos con letras. Todos los juegos pintan con esto.

export const AN = 224, AL = 288;

// Cada letra es un color. El punto es transparente.
export const COLOR = {
  k: '#07070d', w: '#ffffff', W: '#ffe9c0', g: '#9aa0b5', G: '#42465e', r: '#ff3b3b', R: '#a3142d',
  o: '#ff8a1f', O: '#b4511a', y: '#ffe03a', Y: '#d19a12', l: '#7bea3c', L: '#1f8f3a', c: '#45e0ff',
  b: '#2f6bff', B: '#1c2a86', p: '#ff7ac8', P: '#d22a9c', v: '#9a5bff', V: '#4a1f96', s: '#ffc08a',
  S: '#c97a4a', m: '#8a5230', M: '#4a2814', t: '#17a398', T: '#0b4f57', n: '#0d1030',
};

const lienzo = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });

export function sprite(texto, cambios = {}) {
  const filas = texto.trim().split('\n').map((f) => f.trim());
  const w = Math.max(...filas.map((f) => f.length)), l = lienzo(w, filas.length), c = l.getContext('2d');
  filas.forEach((f, y) => [...f].forEach((k, x) => {
    if (k === '.') return;
    c.fillStyle = COLOR[cambios[k] ?? k] ?? cambios[k];
    c.fillRect(x, y, 1, 1);
  }));
  return l;
}

// Dibujo calculado punto a punto: f(x, y) devuelve una letra de color o nada.
export function trazado(w, h, f) {
  const l = lienzo(w, h), c = l.getContext('2d');
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const k = f(x, y);
      if (k && k !== '.') { c.fillStyle = COLOR[k] || k; c.fillRect(x, y, 1, 1); }
    }
  }
  return l;
}

export function silueta(s, color) {
  const l = lienzo(s.width, s.height), c = l.getContext('2d');
  c.drawImage(s, 0, 0);
  c.globalCompositeOperation = 'source-in';
  c.fillStyle = COLOR[color] || color;
  c.fillRect(0, 0, l.width, l.height);
  return l;
}

export function girado(s, cuartos) {
  const l = cuartos % 2 ? lienzo(s.height, s.width) : lienzo(s.width, s.height), c = l.getContext('2d');
  c.translate(l.width / 2, l.height / 2);
  c.rotate((cuartos * Math.PI) / 2);
  c.drawImage(s, -s.width / 2, -s.height / 2);
  return l;
}

// Letra de 5 x 7. Cada carácter del código es una fila de cinco puntos en base 32.
const LETRA = {
  A: 'ehhvhhh', B: 'uhhuhhu', C: 'ehggghe', D: 'uhhhhhu', E: 'vgguggv', F: 'vgguggg', G: 'ehgnhhf', H: 'hhhvhhh', I: 'e44444e',
  J: '72222ic', K: 'hikokih', L: 'ggggggv', M: 'hrllhhh', N: 'hhpljhh', O: 'ehhhhhe', P: 'uhhuggg', Q: 'ehhhlid',
  R: 'uhhukih', S: 'fgge11u', T: 'v444444', U: 'hhhhhhe', V: 'hhhhha4', W: 'hhhllla', X: 'hha4ahh', Y: 'hhha444', Z: 'v1248gv',
  0: 'ehjlphe', 1: '4c4444e', 2: 'eh1248v', 3: 'v2421he', 4: '26aiv22', 5: 'vgu11he', 6: '68guhhe', 7: 'v124888', 8: 'ehhehhe', 9: 'ehhf12c',
  '.': '00000cc', ',': '0000cc8', ':': '0cc0cc0', '!': '4444404', '?': 'eh12404', '¡': '4044444', '¿': '4048ghe', '-': '000e000', '+': '044v440',
  '/': '01248g0', '×': '00a4a00', "'": '4480000', '(': '2488842', ')': '8422248', '%': 'op248j3', '>': '8421248', '<': '248g842', '=': '00v0v00',
  '♥': '0avve40', '★': '44ve4ah', '←': '048v840', '→': '042v240', '↑': '4el4444', '↓': '4444le4',
};
// Las tildes van por encima de la letra, que conserva su altura
const TILDE = { Á: ['A', '2-3'], É: ['E', '2-3'], Í: ['I', '2-3'], Ó: ['O', '2-3'], Ú: ['U', '2-3'], Ü: ['U', 'd'], Ñ: ['N', 'n'] };
const PUNTOS = { '2-3': [[3, -3], [2, -2]], d: [[1, -2], [3, -2]], n: [[1, -3], [2, -3], [4, -3], [0, -2], [3, -2]] };
const tintas = new Map();
function tinta(color) {
  if (tintas.has(color)) return tintas.get(color);
  const claves = Object.keys(LETRA), l = lienzo(claves.length * 6, 8), c = l.getContext('2d');
  c.fillStyle = COLOR[color] || color;
  claves.forEach((k, i) => [...LETRA[k]].forEach((n, y) => {
    const v = parseInt(n, 32);
    for (let x = 0; x < 5; x++) if (v & (16 >> x)) c.fillRect(i * 6 + x, y, 1, 1);
  }));
  const t = { l, sitio: Object.fromEntries(claves.map((k, i) => [k, i * 6])) };
  tintas.set(color, t);
  return t;
}

// El lápiz: lo que recibe cada juego para pintar.
export function crearLapiz(l = lienzo(AN, AL), ajustes = { alpha: false }) {
  const c = l.getContext('2d', ajustes);
  c.imageSmoothingEnabled = false;
  const de = (k) => COLOR[k] || k;
  const p = {
    lienzo: l, c,
    limpia(k = 'k') { c.fillStyle = de(k); c.fillRect(0, 0, AN, AL); },
    caja(x, y, w, h, k) { c.fillStyle = de(k); c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); },
    marco(x, y, w, h, k, g = 1) { p.caja(x, y, w, g, k); p.caja(x, y + h - g, w, g, k); p.caja(x, y, g, h, k); p.caja(x + w - g, y, g, h, k); },
    punto(x, y, k) { c.fillStyle = de(k); c.fillRect(Math.round(x), Math.round(y), 1, 1); },
    linea(x0, y0, x1, y1, k, g = 1) {
      c.fillStyle = de(k);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) c.fillRect(Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n), g, g);
    },
    disco(x, y, r, k) {
      c.fillStyle = de(k);
      for (let j = -Math.floor(r); j <= r; j++) {
        const m = Math.floor(Math.sqrt(r * r - j * j));
        c.fillRect(Math.round(x) - m, Math.round(y) + j, m * 2 + 1, 1);
      }
    },
    aro(x, y, r, k) {
      c.fillStyle = de(k);
      const n = Math.max(8, Math.round(r * 6));
      for (let i = 0; i < n; i++) c.fillRect(Math.round(x + Math.cos((i / n) * 6.2832) * r), Math.round(y + Math.sin((i / n) * 6.2832) * r), 1, 1);
    },
    // o: { cx: centrado, espejo, escala, alfa }
    dibuja(s, x, y, o = {}) {
      const e = o.escala || 1, w = Math.round(s.width * e), h = Math.round(s.height * e);
      if (o.centro) { x -= w / 2; y -= h / 2; }
      x = Math.round(x); y = Math.round(y);
      if (o.alfa !== undefined) c.globalAlpha = Math.max(0, o.alfa);
      if (o.espejo) { c.save(); c.translate(x + w, y); c.scale(-1, 1); c.drawImage(s, 0, 0, w, h); c.restore(); } else c.drawImage(s, x, y, w, h);
      c.globalAlpha = 1;
    },
    ancho: (t, e = 1) => (String(t).length * 6 - 1) * e,
    // o: { centro, derecha, escala, sombra, degradado: [arriba, medio, abajo] }
    texto(t, x, y, k = 'w', o = {}) {
      t = String(t).toUpperCase();
      const e = o.escala || 1;
      if (o.centro) x -= p.ancho(t, e) / 2;
      if (o.derecha) x -= p.ancho(t, e);
      x = Math.round(x); y = Math.round(y);
      if (o.sombra) p.texto(t, x + (o.salto || e), y + (o.salto || e), o.sombra, { escala: e });
      const partes = o.degradado ? o.degradado.map((q, i, a) => [q, Math.round((i * 7) / a.length), Math.round(((i + 1) * 7) / a.length)]) : [[k, 0, 8]];
      for (const [color, y0, y1] of partes) {
        const { l: hoja, sitio } = tinta(color);
        for (let i = 0; i < t.length; i++) {
          const con = TILDE[t[i]], s = sitio[con ? con[0] : t[i]];
          if (con && y0 === 0) { c.fillStyle = de(color); for (const [a, b] of PUNTOS[con[1]]) c.fillRect(x + (i * 6 + a) * e, y + b * e, e, e); }
          if (s !== undefined) c.drawImage(hoja, s, y0, 5, y1 - y0, x + i * 6 * e, y + y0 * e, 5 * e, (y1 - y0) * e);
        }
      }
    },
  };
  return p;
}

// Trozos que saltan. Cada juego los usa a su manera.
export class Chispas {
  constructor() { this.v = []; }
  // o: { n, v: velocidad, g: gravedad, vida, colores, t: tamaño, roza, ang, abre }
  suelta(x, y, o = {}) {
    const { n = 8, v = 60, g = 120, vida = 0.6, colores = 'wy', t = 1, roza = 1, ang = null, abre = 1 } = o;
    for (let i = 0; i < n && this.v.length < 500; i++) {
      const a = ang === null ? Math.random() * 6.2832 : ang + (Math.random() - 0.5) * abre, q = v * (0.3 + Math.random() * 0.7);
      this.v.push({ x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q, g, roza, t: 0, vida: vida * (0.5 + Math.random() * 0.6), k: colores[Math.floor(Math.random() * colores.length)], m: t });
    }
  }
  // Un trozo suelto con dibujo propio
  pieza(s, x, y, vx, vy, o = {}) { this.v.push({ s, x, y, vx, vy, g: 200, roza: 0, t: 0, vida: 1, ...o }); }
  avanzar(dt) {
    for (const k of this.v) {
      k.t += dt;
      const f = Math.exp(-k.roza * dt);
      k.vx *= f; k.vy = k.vy * f + k.g * dt;
      k.x += (k.vx + (k.mece ? Math.sin(k.t * 7 + k.y) * k.mece : 0)) * dt; k.y += k.vy * dt;
    }
    this.v = this.v.filter((k) => k.t < k.vida);
  }
  pintar(p) {
    for (const k of this.v) {
      if (k.s) p.dibuja(k.s, k.x, k.y, { centro: true, alfa: Math.min(1, (k.vida - k.t) * 4), espejo: Math.sin(k.t * 9) < 0 && !k.fijo });
      else { const m = k.t / k.vida > 0.7 ? Math.max(1, k.m - 1) : k.m; p.caja(k.x, k.y, m, m, k.k); }
    }
  }
}

export const azar = (a, b) => a + Math.random() * (b - a);
export const entero = (n) => Math.floor(Math.random() * n);
export const uno = (v) => v[Math.floor(Math.random() * v.length)];
export const limita = (x, a, b) => Math.min(b, Math.max(a, x));
export const cifras = (n, k = 6) => String(Math.floor(n)).padStart(k, '0');

// Una bola con volumen: cuatro tonos, de luz a sombra, con trama de puntos.
// extra(u, v, r) puede devolver otro color para pintar encima.
export function esfera(r, [luz, claro, medio, borde], extra = () => null) {
  const n = Math.ceil(r * 2);
  return trazado(n, n, (x, y) => {
    const u = (x - r + 0.5) / r, v = (y - r + 0.5) / r, d = Math.hypot(u, v);
    if (d > 0.99) return null;
    const e = extra(u, v, d);
    if (e) return e;
    if (d > 1 - 1.3 / r) return borde;
    if (Math.hypot(u + 0.38, v + 0.42) < 0.17) return 'w';
    const l = -u * 0.5 - v * 0.7 + ((x + y) % 2 ? 0.08 : -0.08);
    return l > 0.42 ? luz : l > -0.3 ? claro : medio;
  });
}
