// El mueble de la máquina: su forma y las pegatinas que lo cubren.
// Medidas en metros. El eje z sale hacia quien juega.

import { crearLapiz, silueta } from './pantalla.js';

export const PANTALLA = { abajo: [0.17, 0.985], arriba: [0.04, 1.49], ancho: 0.63 }; // [z, y] del plano donde va el tubo
const [Z0, Y0] = PANTALLA.abajo, [Z1, Y1] = PANTALLA.arriba, LARGO = Math.hypot(Z1 - Z0, Y1 - Y0);
export const TUBO = { alto: 0.5, ancho: 0.389, centro: [0, (Y0 + Y1) / 2, (Z0 + Z1) / 2], normal: [0, -(Z1 - Z0) / LARGO, (Y1 - Y0) / LARGO], arriba: [0, (Y1 - Y0) / LARGO, (Z1 - Z0) / LARGO] };

// Materiales: 0 lateral, 1 canto, 2 negro, 3 pantalla, 4 rótulo, 5 mandos,
// 6 frontal, 7 marco del tubo, 8 palanca, 9 bola, 10 botón A, 11 botón B, 12 altavoz, 13 base de los mandos
export function geometria() {
  const v = [];
  const quad = (a, b, c, d, n, mat, [u0, v0, u1, v1] = [0, 0, 1, 1]) => {
    const p = [[a, u0, v1], [b, u1, v1], [c, u1, v0], [a, u0, v1], [c, u1, v0], [d, u0, v0]];
    for (const [q, u, w] of p) v.push(...q, ...n, u, w, mat);
  };
  const perfil = [[0.36, 0], [0.36, 0.72], [0.46, 0.8], [0.46, 0.9], [0.2, 1.0], [0.07, 1.5], [0.31, 1.575], [0.35, 1.84], [0.27, 1.9], [-0.42, 1.9], [-0.42, 0]];
  const X = 0.34, x = 0.315;
  // Costados: el perfil se parte en triángulos recortando orejas
  const area = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  const cola = perfil.map((_, i) => i), tri = [];
  while (cola.length > 2) {
    let hecho = false;
    for (let i = 0; i < cola.length; i++) {
      const [a, b, c] = [cola.at(i - 1), cola[i], cola[(i + 1) % cola.length]].map((j) => perfil[j]);
      if (area(a, b, c) <= 1e-9) continue;
      if (cola.some((j) => { const q = perfil[j]; return q !== a && q !== b && q !== c && area(a, b, q) >= 0 && area(b, c, q) >= 0 && area(c, a, q) >= 0; })) continue;
      tri.push([a, b, c]); cola.splice(i, 1); hecho = true; break;
    }
    if (!hecho) break;
  }
  for (const s of [-1, 1]) {
    for (const t of tri) {
      for (const [z, y] of t) v.push(X * s, y, z, s, 0, 0, (z + 0.42) / 0.88, 1 - y / 1.9, 0);
      for (const [z, y] of t) v.push(x * s, y, z, -s, 0, 0, 0, 0, 2);
    }
    // Canto de color todo alrededor
    for (let i = 0; i < 9; i++) {
      const [za, ya] = perfil[i], [zb, yb] = perfil[i + 1], l = Math.hypot(zb - za, yb - ya), n = [0, -(zb - za) / l, (yb - ya) / l];
      quad([Math.min(X * s, x * s), ya, za], [Math.max(X * s, x * s), ya, za], [Math.max(X * s, x * s), yb, zb], [Math.min(X * s, x * s), yb, zb], n, 1);
    }
  }
  const banda = ([za, ya], [zb, yb], mat, uv) => { const l = Math.hypot(zb - za, yb - ya); quad([-x, ya, za], [x, ya, za], [x, yb, zb], [-x, yb, zb], [0, -(zb - za) / l, (yb - ya) / l], mat, uv); };
  banda([0.34, 0], [0.34, 0.73], 6); banda([0.34, 0.73], [0.44, 0.81], 2); banda([0.44, 0.81], [0.44, 0.885], 2);
  banda([0.44, 0.885], PANTALLA.abajo, 5); banda(PANTALLA.abajo, PANTALLA.arriba, 7);
  banda(PANTALLA.arriba, [0.28, 1.565], 12); banda([0.28, 1.565], [0.32, 1.83], 4); banda([0.32, 1.83], [0.25, 1.88], 2); banda([0.25, 1.88], [-0.4, 1.88], 2);
  // El tubo, un pelo por delante del marco
  { const { ancho: w, alto: h, centro: c, normal: n, arriba: a } = TUBO, q = (i, j) => [i * w / 2, c[1] + a[1] * j * h / 2 + n[1] * 0.004, c[2] + a[2] * j * h / 2 + n[2] * 0.004]; quad(q(-1, -1), q(1, -1), q(1, 1), q(-1, 1), n, 3); }
  // Palanca y botones, plantados en el panel
  const A = [0.44, 0.885], B = PANTALLA.abajo, l = Math.hypot(B[0] - A[0], B[1] - A[1]), at = [(B[0] - A[0]) / l, (B[1] - A[1]) / l];
  const nn = [0, -at[0], at[1]].map((q) => q), tt = [0, at[1], at[0]], N = [0, Math.abs(nn[1]), Math.abs(nn[2])];
  const sitio = (px, f) => [px, A[1] + (B[1] - A[1]) * f, A[0] + (B[0] - A[0]) * f];
  const punto = (o, r, a, h) => [o[0] + Math.cos(a) * r, o[1] + tt[1] * Math.sin(a) * r + N[1] * h, o[2] + tt[2] * Math.sin(a) * r + N[2] * h];
  const giro = (o, capas, mat, caras = 20) => { for (let c = 0; c + 1 < capas.length; c++) for (let i = 0; i < caras; i++) {
    const [r0, h0] = capas[c], [r1, h1] = capas[c + 1], a0 = (i / caras) * 6.2832, a1 = ((i + 1) / caras) * 6.2832, d = Math.hypot(r1 - r0, h1 - h0) || 1, nr = (h1 - h0) / d, nh = -(r1 - r0) / d;
    const nor = (a) => [Math.cos(a) * nr, tt[1] * Math.sin(a) * nr + N[1] * nh, tt[2] * Math.sin(a) * nr + N[2] * nh];
    for (const [r, h, a] of [[r0, h0, a0], [r0, h0, a1], [r1, h1, a1], [r0, h0, a0], [r1, h1, a1], [r1, h1, a0]]) v.push(...punto(o, r, a, h), ...nor(a), 0, h, mat);
  } };
  const p1 = sitio(-0.13, 0.5);
  giro(p1, [[0.03, 0], [0.03, 0.004], [0, 0.006]], 13); giro(p1, [[0.006, 0], [0.006, 0.07]], 8, 8);
  giro(p1, Array.from({ length: 12 }, (_, i) => [Math.sin((i / 11) * 3.1416) * 0.021, 0.083 - Math.cos((i / 11) * 3.1416) * 0.021]), 9);
  for (const [px, f, m] of [[0.09, 0.44, 10], [0.175, 0.56, 11]]) { giro(sitio(px, f), [[0.03, 0], [0.028, 0.009], [0.022, 0.009]], 13, 18); giro(sitio(px, f), [[0.021, 0.004], [0.021, 0.017], [0.016, 0.02], [0, 0.019]], m, 18); }
  return new Float32Array(v);
}

// Las pegatinas de una máquina en un solo lienzo de 256 x 320 píxeles:
// rótulo arriba, costado a la izquierda, frontal y mandos a la derecha.
export const ATLAS = { rotulo: [0, 0, 256, 88], lateral: [0, 88, 118, 232], frontal: [120, 88, 136, 150], mandos: [120, 240, 136, 80] };

const DIBUJOS = {
  lunares(c, w, h, a, b) { for (let y = 0; y < h + 12; y += 24) for (let x = 0; x < w + 12; x += 24) { disco(c, x + ((y / 24) % 2) * 12, y, 7, (x + y) % 72 ? a : b); } },
  rayos(c, w, h, a, b) { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const g = Math.atan2(y - h * 0.62, x - w / 2); if (Math.floor((g / 6.2832) * 18 + 20) % 2) pix(c, x, y, a); } disco(c, w / 2, h * 0.62, 34, b); },
  toldo(c, w, h, a, b) { for (let x = 0; x < w; x += 20) { rec(c, x, 0, 10, 64, a); disco(c, x + 5, 64, 5, a); rec(c, x + 10, 0, 10, 64, b); disco(c, x + 15, 64, 5, b); } },
  ladrillo(c, w, h, a, b) { for (let y = 0; y < h; y += 12) for (let x = -12; x < w; x += 24) { const n = (x * 7 + y * 13) % 11; if (y > h - (Math.sin(x * 0.06) * 30 + 120)) { rec(c, x + ((y / 12) % 2) * 12, y, 22, 10, n > 8 ? b : a); } } },
  madera(c, w, h, a) { for (let x = 0; x < w; x++) for (let y = 0; y < h; y++) { const q = Math.sin(x * 0.5 + Math.sin(y * 0.03 + x * 0.02) * 4); if (q > 0.72) pix(c, x, y, 'rgba(0,0,0,.22)'); else if (q < -0.8) pix(c, x, y, 'rgba(255,220,170,.1)'); } for (let i = 0; i < 3; i++) rec(c, 0, h * 0.72 + i * 10, w, 5, a); },
  olas(c, w, h, a, b) { for (let y = 40; y < h; y += 18) for (let x = 0; x < w; x++) { const q = y + Math.sin(x * 0.14 + y * 0.2) * 5; rec(c, x, q, 1, 5, y % 36 ? a : b); } },
  sol(c, w, h, a, b) { for (let j = -44; j < 44; j++) if (j < 0 || Math.floor(j / 5) % 2) { const m = Math.sqrt(44 * 44 - j * j); rec(c, w / 2 - m, h * 0.5 + j, m * 2, 1, j < 0 ? b : a); } for (let i = 0; i < 6; i++) rec(c, 0, h * 0.5 + 52 + i * i * 2.4 + i * 4, w, 3, a); },
  damero(c, w, h, a, b) { for (let y = 0; y < h; y += 15) for (let x = 0; x < w; x += 15) { const n = (x / 15 + y / 15) % 2; if (n) rec(c, x, y, 15, 15, (x * 3 + y) % 60 ? a : b); } },
  montes(c, w, h, a, b) { for (let x = 0; x < w; x++) { const y = h * 0.42 - Math.abs(((x * 1.2 + 20) % 70) - 35) * 1.7 + 30; rec(c, x, y, 1, 14, b); rec(c, x, y + 14, 1, h, '#4a7f8f'); const z = h * 0.66 - Math.abs(((x + 60) % 90) - 45) * 0.9 + 30; rec(c, x, z, 1, h, a); } },
  rombos(c, w, h, a, b) { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const q = (Math.abs(((x + 200) % 40) - 20) * 1.6 + Math.abs(((y + 200) % 64) - 32)); if (q < 12) pix(c, x, y, b); else if (q > 27 && q < 32) pix(c, x, y, a); } },
  estrellas(c, w, h, a, b) { for (let i = 0; i < 90; i++) pix(c, (i * 97) % w, (i * 61) % h, i % 4 ? b : a); for (let i = 0; i < 5; i++) for (let j = 0; j < 80; j++) rec(c, w * 0.9 - j, h * 0.25 + i * 9 + j * 0.8, 2, 3, i % 2 ? a : b); },
  zigzag(c, w, h, a, b) { for (let i = 0; i < 4; i++) for (let x = 0; x < w; x++) rec(c, x, 60 + i * 34 + Math.abs(((x + 200) % 34) - 17) * 1.2, 1, 12, i % 2 ? b : a); },
};
const rec = (c, x, y, w, h, k) => { c.fillStyle = k; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
const pix = (c, x, y, k) => { c.fillStyle = k; c.fillRect(x, y, 1, 1); };
const disco = (c, x, y, r, k) => { c.fillStyle = k; for (let j = -r; j <= r; j++) { const m = Math.floor(Math.sqrt(r * r - j * j)); c.fillRect(Math.round(x) - m, Math.round(y) + j, m * 2 + 1, 1); } };
export const oscuro = (hex, f) => `rgb(${[1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * f))})`;

export function pegatinas(j) {
  const l = Object.assign(document.createElement('canvas'), { width: 256, height: 320 }), c = l.getContext('2d'), { dibujo, base, a, b } = j.mueble, s = j.emblema, negro = silueta(j.emblema, 'k');
  const p = crearLapiz(l); c.imageSmoothingEnabled = false;
  const en = ([x, y, w, h], f) => { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.translate(x, y); f(w, h); c.restore(); };
  const pon = (x, y, alto) => { const e = Math.max(1, Math.floor(alto / Math.max(s.height, s.width * 0.8))); for (const [dx, dy] of [[-e, 0], [e, 0], [0, -e], [0, e]]) c.drawImage(negro, Math.round(x - (s.width * e) / 2) + dx, Math.round(y - (s.height * e) / 2) + dy, s.width * e, s.height * e);  c.drawImage(s, Math.round(x - (s.width * e) / 2), Math.round(y - (s.height * e) / 2), s.width * e, s.height * e); };
  en(ATLAS.lateral, (w, h) => { rec(c, 0, 0, w, h, base); DIBUJOS[dibujo](c, w, h, a, b); pon(w * 0.42, h * 0.62, 84); });
  en(ATLAS.rotulo, (w, h) => {
    for (let y = 0; y < h; y++) rec(c, 0, y, w, 1, oscuro(base, 0.75 + 0.5 * (y / h)));
    c.globalAlpha = 0.5; c.translate(0, -60); DIBUJOS[dibujo](c, w, h + 90, a, b); c.translate(0, 60); c.globalAlpha = 1; rec(c, 0, 0, w, 3, a); rec(c, 0, h - 3, w, 3, a);
    const t = j.corto.toUpperCase(), e = Math.min(5, Math.floor((w - 16) / (t.length * 6))), y = Math.round((h - 7 * e) / 2) + 1;
    for (let i = -2; i <= 2; i++) for (let k = -2; k <= 3; k++) p.texto(t, w / 2 + i * e * 0.5, y + k * e * 0.5, 'k', { centro: true, escala: e });
    p.texto(t, w / 2, y, 'w', { centro: true, escala: e, degradado: ['w', b === '#ffffff' ? 'W' : b, a] });
  });
  en(ATLAS.frontal, (w, h) => {
    rec(c, 0, 0, w, h, '#15161d'); for (let i = 0; i < 3; i++) rec(c, 0, 8 + i * 6, w, 3, [a, b, base][i]);
    rec(c, 32, 40, 72, 92, '#3a3d49'); rec(c, 34, 42, 68, 88, '#23252e'); rec(c, 34, 42, 68, 1, '#6a6e80');
    for (const x of [44, 74]) { rec(c, x, 52, 18, 26, '#0b0b10'); rec(c, x + 1, 53, 16, 24, '#c2361f'); rec(c, x + 3, 55, 12, 20, '#f0603a'); rec(c, x + 8, 57, 2, 14, '#1a0805'); p.texto('5', x + 10, 64, 'W', { centro: true }); rec(c, x + 2, 84, 14, 10, '#0b0b10'); rec(c, x + 3, 85, 12, 1, '#80849a'); }
    p.texto('Duros', 68, 100, 'g', { centro: true }); disco(c, 68, 119, 4, '#8a8ea0'); rec(c, 67, 117, 2, 5, '#1a1b22');
  });
  en(ATLAS.mandos, (w, h) => { rec(c, 0, 0, w, h, '#1b1c26'); c.globalAlpha = 0.5; DIBUJOS[dibujo](c, w, h, oscuro(a, 0.6), oscuro(base, 0.9)); c.globalAlpha = 1; rec(c, 0, 0, w, 3, a); rec(c, 0, h - 4, w, 4, a); disco(c, 40, 40, 19, '#0f1016'); disco(c, 87, 45, 11, '#0f1016'); disco(c, 106, 35, 11, '#0f1016'); });
  return l;
}
