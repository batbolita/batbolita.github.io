// La sala en 3D: la fila de máquinas, la pared con los luminosos y el suelo
// encerado que lo refleja todo. La pantalla de cada máquina es un tubo curvo.

import { programa, textura, usar, camara, V } from './gl.js';
import { geometria, pegatinas, ATLAS, TUBO } from './mueble.js';
import { crearLapiz, AN, AL } from './pantalla.js';
import { pintarPortada } from './maquina.js';

export const PASO = 0.93;         // de máquina a máquina
const DIST = 4.1, PLANO = 0.2;    // la cámara se queda a DIST del plano de las pantallas
const LUCES = `
const vec3 TECHO = vec3(0.30, 0.52, 0.62);
// Dos tubos fluorescentes corren por el techo, a lo largo de la sala
float brilloTubo(vec3 p, vec3 r) {
  if (r.y <= 0.02) return 0.0;
  vec3 q = p + r * ((3.1 - p.y) / r.y);
  float d = abs(q.z - 1.5);
  return exp(-d * d * 22.0) * smoothstep(0.02, 0.3, r.y);
}`;

const VS = `
in vec3 p; in vec3 n; in vec2 uv; in float mat;
uniform mat4 pv; uniform float mx; uniform float espejo; uniform vec2 palanca; uniform vec2 boton;
out vec3 vp; out vec3 vn; out vec2 vu; flat out int vm;
void main() {
  vec3 q = p; int m = int(mat + 0.5);
  if (m == 8 || m == 9) q += vec3(palanca.x, palanca.y * 0.35, -palanca.y * 0.94) * uv.y * 0.42;
  if (m == 10) q.y -= 0.009 * boton.x;
  if (m == 11) q.y -= 0.009 * boton.y;
  q.x += mx; vp = q; vn = n; vu = uv; vm = m;
  gl_Position = pv * vec4(q.x, q.y * espejo, q.z, 1.0);
}`;
const FS = `
in vec3 vp; in vec3 vn; in vec2 vu; flat in int vm; out vec4 sale;
uniform sampler2D pega; uniform sampler2D tubo;
uniform vec3 ojo; uniform vec3 base; uniform vec3 canto; uniform vec3 luz; uniform vec3 vecinaI; uniform vec3 vecinaD;
uniform float espejo; uniform float penumbra; uniform bool sinMandos; uniform float foco; uniform vec2 sacude; uniform float t; uniform float mx; uniform vec4 zona[4];
${LUCES}
vec3 lin(vec3 c) { return c * c; }
vec3 trozo(int i, vec2 u) { vec4 z = zona[i]; return lin(texture(pega, z.xy + z.zw * u).rgb); }

vec3 pantalla(vec2 u) {
  vec2 q = u * 2.0 - 1.0;
  q *= 1.0 + 0.034 * q.yx * q.yx;               // cristal abombado
  vec2 r = q * 0.5 + 0.5 + sacude;
  vec2 b = abs(q); float marco = smoothstep(1.0, 0.985, b.x) * smoothstep(1.0, 0.988, b.y);
  vec2 px = r * vec2(${AN}.0, ${AL}.0);
  float porPunto = 1.0 / max(fwidth(px.y), 1e-4); // píxeles reales por cada píxel del juego
  // Píxel nítido con el borde suave
  vec2 f = fwidth(px);
  vec2 fino = (floor(px + 0.5) + clamp((fract(px + 0.5) - 0.5) / clamp(f, 1e-4, 1.0), -0.5, 0.5)) / vec2(${AN}.0, ${AL}.0);
  vec3 c = porPunto > 1.0 ? lin(textureLod(tubo, fino, 0.0).rgb) : lin(texture(tubo, r).rgb);
  float cerca = smoothstep(1.6, 2.6, porPunto);
  float raya = 0.5 + 0.5 * cos((px.y - 0.5) * 6.28318);
  float lum = dot(c, vec3(0.3, 0.6, 0.1));
  c *= mix(1.0, mix(0.62, 1.0, mix(raya, 1.0, lum * 0.55)) * 1.16, cerca);
  float col = mod(gl_FragCoord.x, 3.0);          // tríadas de fósforo
  vec3 masc = col < 1.0 ? vec3(1.12, 0.9, 0.94) : col < 2.0 ? vec3(0.92, 1.1, 0.92) : vec3(0.94, 0.9, 1.14);
  c *= mix(vec3(1.0), masc, cerca);
  // El brillo se derrama alrededor de lo claro
  vec3 halo = lin(textureLod(tubo, r, 2.0).rgb) * 0.22 + lin(textureLod(tubo, r, 3.6).rgb) * 0.26;
  c = c * 0.95 + halo;
  c *= 1.0 - 0.26 * dot(q * q, vec2(0.5));
  return c * marco;
}

void main() {
  if (sinMandos && (vm == 13 || (vm > 7 && vm < 12))) discard;
  vec3 N = normalize(vn), V = normalize(ojo - vp), R = reflect(-V, N), c;
  float alto = vp.y;
  float cielo = 0.5 + 0.5 * dot(N, normalize(vec3(0.0, 0.9, 0.55)));
  vec3 amb = TECHO * (0.07 + 0.30 * cielo * cielo) * mix(0.35, 1.0, smoothstep(0.0, 1.9, alto));
  float tubos = brilloTubo(vp, R), fres = 0.04 + 0.5 * pow(1.0 - max(dot(N, V), 0.0), 4.0);
  vec3 suelo = luz * 0.10 * max(0.0, 1.0 - alto * 1.1);
  if (vm == 0) {                                  // costado: lo ilumina la máquina de al lado
    vec3 v = N.x < 0.0 ? vecinaI : vecinaD; float z = smoothstep(-0.35, 0.5, vp.z);
    float h = exp(-pow((alto - 1.35) * 1.5, 2.0));
    c = trozo(1, vu) * (amb * 1.5 + v * z * (0.12 + 0.62 * h) + 0.02) + tubos * fres * TECHO;
  } else if (vm == 1) {
    c = canto * (amb * 1.6 + 0.10 + luz * 0.10 * smoothstep(0.7, 1.4, alto)) + tubos * 0.35 * TECHO;
  } else if (vm == 3) {
    c = pantalla(vu);
    vec2 q = vu * 2.0 - 1.0; vec3 Nb = normalize(N + vec3(q.x * 0.10, q.y * 0.10, 0.0)), Rb = reflect(-V, Nb);
    c += TECHO * (brilloTubo(vp, Rb) * 0.10 + 0.012);
  } else if (vm == 4) {
    float bulbo = 0.72 + 0.4 * exp(-pow((vu.y - 0.5) * 2.2, 2.0)) - 0.25 * pow(abs(vu.x * 2.0 - 1.0), 4.0);
    c = trozo(0, vu) * bulbo * 1.75;
  } else if (vm == 5) {                           // panel, bañado por el tubo
    c = trozo(3, vu) * (amb + luz * (0.75 - 0.5 * vu.y) + 0.03) + tubos * 0.12 * TECHO;
  } else if (vm == 6) {
    c = trozo(2, vu) * (amb * 2.4 + suelo * 2.5 + 0.09) + tubos * fres * TECHO;
  } else if (vm == 7) {                           // marco de cristal ahumado
    vec2 d = abs((vu - 0.5) * vec2(${(0.63).toFixed(2)}, 0.5215)) - vec2(${(TUBO.ancho / 2).toFixed(4)}, ${(TUBO.alto / 2).toFixed(4)});
    float l = length(max(d, 0.0));
    c = vec3(0.006) + luz * exp(-l * 26.0) * 0.32 + base * 0.05 * smoothstep(0.02, 0.09, l) + tubos * 0.05 * TECHO;
  } else if (vm == 8) { c = vec3(0.35, 0.37, 0.42) * (amb * 2.0 + luz * 0.4) + tubos * 0.6;
  } else if (vm == 9 || vm == 10 || vm == 11) {
    vec3 k = vm == 9 ? vec3(0.75, 0.03, 0.03) : vm == 10 ? vec3(0.8, 0.05, 0.05) : vec3(0.85, 0.6, 0.05);
    float s = pow(max(dot(R, normalize(vec3(0.1, 0.8, 0.5))), 0.0), 40.0);
    c = k * (amb * 1.6 + luz * (0.25 + 0.5 * max(-N.z, 0.0)) + 0.10) + s * 0.5;
  } else if (vm == 12) {
    vec2 g = fract(vu * vec2(40.0, 7.0)) - 0.5; c = mix(vec3(0.05), vec3(0.004), smoothstep(0.36, 0.2, length(g))) * (luz * 2.2 + 0.4);
  } else c = vec3(0.03) * (amb * 4.0 + luz * 0.6 + 0.5) + tubos * fres * 0.5 * TECHO;
  if (vm != 3 && vm != 4) c *= mix(0.72, 1.1, foco); else c *= mix(0.8, 1.0, foco);
  float a = 1.0;
  c *= penumbra;
  if (espejo < 0.0) c *= exp(-alto * 0.9) * 1.1;
  c = c / (1.0 + max(c - 0.75, 0.0) * 0.7);
  sale = vec4(sqrt(c), a);
}`;

const VSUELO = `
in vec2 q; uniform mat4 pv; uniform int cual; out vec3 vp;
void main() { vp = cual == 0 ? vec3(q.x, 0.0, q.y) : vec3(q.x, q.y, -0.62); gl_Position = pv * vec4(vp, 1.0); }`;
const FSUELO = `
in vec3 vp; out vec4 sale;
uniform int cual; uniform vec3 ojo; uniform float penumbra; uniform vec3 luces[20]; uniform int cuantas;
${LUCES}
float az(vec2 p) { p = fract(p * vec2(127.13, 311.71)); p += dot(p, p + 34.45); return fract(p.x * p.y); }
void main() {
  vec3 suma = vec3(0.0); int c0 = int(floor(vp.x / ${PASO} + 0.5));
  for (int i = c0 - 2; i <= c0 + 2; i++) if (i >= 0 && i < cuantas) {
    float dx = vp.x - float(i) * ${PASO};
    if (cual == 0) suma += luces[i] * exp(-dx * dx * 3.4 - pow(vp.z - 0.85, 2.0) * 2.0);
    else suma += luces[i] * exp(-dx * dx * 5.0 - pow(vp.y - 1.95, 2.0) * 5.0) * 0.55;
  }
  if (cual == 0) {                                // terrazo encerado
    vec2 p = vp.xz * 26.0, b = floor(p); float d = 9.0, id = 0.0;
    for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
      vec2 c = b + vec2(i, j); vec2 o = c + vec2(az(c), az(c + 7.3)) - p; o.x += o.y * (az(c + 3.1) - 0.5);
      float e = length(o) / (0.18 + 0.42 * az(c + 1.7)); if (e < d) { d = e; id = az(c + 5.5); }
    }
    float nit = clamp(1.0 - fwidth(p.x) * 1.4, 0.0, 1.0);
    vec3 fondo = vec3(0.30, 0.27, 0.24), pie = id < 0.25 ? vec3(0.55, 0.20, 0.14) : id < 0.5 ? vec3(0.10, 0.10, 0.11) : id < 0.8 ? vec3(0.62, 0.56, 0.46) : vec3(0.16, 0.30, 0.27);
    vec3 col = mix(fondo, pie, smoothstep(1.0, 0.8, d) * nit); col = mix(col, vec3(0.33, 0.28, 0.24), (1.0 - nit) * 0.6);
    vec2 j = abs(fract(vp.xz / 0.62 + vec2(0.0, 0.3)) - 0.5) * 0.62; float junta = smoothstep(0.004 + fwidth(vp.x), 0.002, 0.31 - max(j.x, j.y)); col *= 1.0 - 0.55 * junta;
    vec3 V = normalize(ojo - vp); float f = pow(1.0 - V.y, 3.0);
    vec3 c = col * (suma * 2.1 + TECHO * 0.22) + brilloTubo(vp, vec3(-V.x, V.y, -V.z)) * TECHO * 0.4;
    c *= smoothstep(-0.7, 0.4, vp.z);
    sale = vec4(sqrt(c), mix(0.84, 0.34, f));
  } else {                                        // azulejo verde hasta media altura y pintura encima
    vec3 c; float y = vp.y;
    if (y < 2.02) { vec2 a = vec2(vp.x, y) / 0.15, g = abs(fract(a) - 0.5); float br = smoothstep(0.44, 0.40, max(g.x, g.y)); c = mix(vec3(0.03), vec3(0.03, 0.17, 0.13) * (0.8 + 0.5 * az(floor(a))), br); if (y > 1.9) c = vec3(0.30, 0.17, 0.05); }
    else c = vec3(0.085, 0.05, 0.075) * (0.9 + 0.2 * az(floor(vec2(vp.x, y) * 90.0)));
    c *= suma * 2.0 + TECHO * mix(0.14, 0.40, smoothstep(1.4, 3.1, y));
    sale = vec4(sqrt(c * penumbra), 1.0);
  }
}`;

const VCARTEL = `in vec2 q; uniform mat4 pv; uniform vec4 caja; uniform vec2 zy; out vec2 vu; out vec3 vp;
void main() { vu = vec2(q.x, 1.0 - q.y) ; vp = vec3(caja.x + (q.x - 0.5) * caja.z, caja.y + (q.y - 0.5) * caja.w, zy.x + (q.y - 0.5) * zy.y); gl_Position = pv * vec4(vp, 1.0); }`;
const FCARTEL = `in vec2 vu; in vec3 vp; out vec4 sale; uniform sampler2D tex; uniform vec3 color; uniform float halo;
void main() { if (halo > 0.0) { vec2 q = (vu - 0.5) * 2.0; float d = max(0.0, 1.0 - dot(q, q)); sale = vec4(color * d * d * halo, 0.0); } else { vec4 c = texture(tex, vu); sale = vec4(c.rgb * c.a * color.x, c.a * color.y); } }`;

// ---------- Luminosos ----------
// Cada letra de 5 x 7 se dobla como un tubo de neón
function neon(lineas, ancho, alto) {
  const l = Object.assign(document.createElement('canvas'), { width: ancho, height: alto }), c = l.getContext('2d');
  c.lineCap = c.lineJoin = 'round';
  const hoja = crearLapiz(Object.assign(document.createElement('canvas'), { width: 220, height: 14 }), { willReadFrequently: true });
  for (const { texto, color, x, y, e } of lineas) {
    hoja.c.fillStyle = '#000'; hoja.c.fillRect(0, 0, 220, 14); hoja.texto(texto, 2, 4, '#ffffff');
    const d = hoja.c.getImageData(0, 0, 220, 14).data, on = (i, j) => i >= 0 && j >= 0 && i < 220 && j < 14 && d[(j * 220 + i) * 4] > 128;
    const camino = new Path2D(), x0 = x - (texto.length * 6 * e) / 2;
    for (let j = 0; j < 14; j++) for (let i = 0; i < 220; i++) if (on(i, j)) {
      const a = x0 + (i - 2) * e, b = y + (j - 4) * e; let solo = true;
      for (const [q, w] of [[1, 0], [0, 1]]) if (on(i + q, j + w)) { camino.moveTo(a, b); camino.lineTo(a + q * e, b + w * e); solo = false; }
      for (const w of [-1, 1]) if (on(i + 1, j + w) && !on(i + 1, j) && !on(i, j + w)) { camino.moveTo(a, b); camino.lineTo(a + e, b + w * e); solo = false; }
      if (solo && !on(i - 1, j) && !on(i, j - 1)) { camino.moveTo(a, b); camino.lineTo(a + 0.1, b); }
    }
    c.globalCompositeOperation = 'lighter'; c.strokeStyle = color; c.shadowColor = color;
    for (const [w, bl, al] of [[e * 0.5, e * 6, 0.42], [e * 0.5, e * 1.8, 0.75], [e * 0.52, 0, 1]]) { c.globalAlpha = al; c.shadowBlur = bl; c.lineWidth = w; c.stroke(camino); }
    c.shadowBlur = 0; c.globalCompositeOperation = 'source-over'; c.globalAlpha = 0.8; c.strokeStyle = '#fff8ec'; c.lineWidth = e * 0.17; c.stroke(camino); c.globalAlpha = 1;
  }
  return l;
}
// Chapa esmaltada, de las que ponía el dueño
function placa(lineas) {
  const p = crearLapiz(Object.assign(document.createElement('canvas'), { width: 132, height: 84 }));
  p.caja(0, 0, 132, 84, '#efe6cf'); p.marco(3, 3, 126, 78, '#a3262a', 2);
  for (const [x, y] of [[7, 7], [123, 7], [7, 75], [123, 75]]) p.disco(x, y, 1, '#6b5a45');
  lineas.forEach((l, i) => p.texto(l, 66, 17 + i * 12, i ? '#2b2420' : '#a3262a', { centro: true, escala: 1 }));
  return p.lienzo;
}
const CARTELES = [
  { x: -1.15, y: 1.45, w: 0.99, h: 0.63, placa: ['Se ruega', 'no dar golpes', 'a las máquinas.', 'Ellas no tienen', 'la culpa'] },
  { x: 1.5, y: 2.5, w: 3.5, h: 0.72, px: [1400, 288], l: [{ texto: 'Recreativos', color: '#ff5a2e', x: 700, y: 34, e: 14 }, { texto: 'Burbuja', color: '#35d8e8', x: 700, y: 158, e: 14 }] },
  { x: 5.3, y: 2.46, w: 2.7, h: 0.5, px: [1080, 200], l: [{ texto: 'A cinco duros', color: '#ffc13a', x: 540, y: 50, e: 12 }] },
  { x: 9.2, y: 2.46, w: 2.9, h: 0.62, px: [1160, 248], l: [{ texto: 'Hay cambio', color: '#7be86a', x: 580, y: 28, e: 12 }, { texto: 'en la barra', color: '#7be86a', x: 580, y: 138, e: 10 }] },
  { x: 13.7, y: 2.46, w: 3.1, h: 0.6, px: [1240, 240], l: [{ texto: 'La última', color: '#ff7ac8', x: 620, y: 28, e: 12 }, { texto: 'y nos vamos', color: '#ff7ac8', x: 620, y: 132, e: 11 }] },
];

const rgb = (h) => [1, 3, 5].map((i) => (parseInt(h.slice(i, i + 2), 16) / 255) ** 2);

export function crearSala(lienzo, juegos, { calma }) {
  const gl = lienzo.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' });
  if (!gl) throw new Error('sin WebGL 2');
  const pm = programa(gl, VS, FS), ps = programa(gl, VSUELO, FSUELO), pc = programa(gl, VCARTEL, FCARTEL);
  const malla = (datos, prog, campos) => {
    const v = gl.createVertexArray(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, datos, gl.STATIC_DRAW);
    const paso = campos.reduce((a, [, n]) => a + n, 0); let o = 0;
    for (const [nombre, n] of campos) { const i = gl.getAttribLocation(prog, nombre); if (i >= 0) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, paso * 4, o * 4); } o += n; }
    return { v, n: datos.length / paso };
  };
  const mueble = malla(geometria(), pm.p, [['p', 3], ['n', 3], ['uv', 2], ['mat', 1]]);
  const x0 = -8, x1 = juegos.length * PASO + 8, tiras = (a, b, c, d) => new Float32Array([a, c, b, c, b, d, a, c, b, d, a, d]);
  const suelo = malla(tiras(x0, x1, -0.62, 4), ps.p, [['q', 2]]), pared = malla(tiras(x0, x1, 0, 3.6), ps.p, [['q', 2]]), cuadro = malla(tiras(0, 1, 0, 1), pc.p, [['q', 2]]);

  const portada = crearLapiz();
  const maq = juegos.map((j, i) => {
    pintarPortada(portada, j, 2 + i * 0.7);
    const luz = V.mezcla(rgb(j.mueble.a), rgb(j.mueble.b), 0.3).map((v) => Math.min(1, v * 0.9 + 0.08));
    return { j, x: i * PASO, pega: textura(gl, pegatinas(j), {}), tubo: textura(gl, portada.lienzo), luz, base: rgb(j.mueble.base), canto: rgb(j.mueble.a), vista: 0 };
  });
  const carteles = CARTELES.map((c) => ({ ...c, tex: textura(gl, c.placa ? placa(c.placa) : neon(c.l, ...c.px)) }));
  const zonas = new Float32Array(['rotulo', 'lateral', 'frontal', 'mandos'].flatMap((k) => { const [x, y, w, h] = ATLAS[k]; return [(x + 0.5) / 256, (y + 0.5) / 320, (w - 1) / 256, (h - 1) / 320]; }));
  const colores = new Float32Array(maq.flatMap((m) => m.luz));
  const sube = (m, fuente) => { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, m.tubo); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, fuente); gl.generateMipmap(gl.TEXTURE_2D); };
  gl.enable(gl.DEPTH_TEST); gl.clearColor(0.012, 0.01, 0.016, 1);
  let turno = 0;
  const S = { listo: true };

  // La medida de la escena la manda la página: `ppm` son píxeles por metro en
  // el plano de las pantallas, para que los botones caigan sobre las máquinas.
  // v: { w, h, dpr, ppm, camX, centro, sel, dentro (0..1), activa, rect, maquina, mando, t }
  S.pintar = (v) => {
    const W = Math.round(v.w * v.dpr), H = Math.round(v.h * v.dpr);
    if (lienzo.width !== W || lienzo.height !== H) { lienzo.width = W; lienzo.height = H; }
    gl.viewport(0, 0, W, H); gl.disable(gl.BLEND); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const f = v.dentro, tan = v.h / (2 * v.ppm * DIST), asp = v.w / v.h;
    let ojo = [v.camX, 1.3, PLANO + DIST], mira = [0, 0, -1], arriba = [0, 1, 0], sx = 0, sy = (1.3 - v.centro) / (tan * DIST), tn = tan;
    if (f > 0) { // de pie en la sala → con la nariz en el cristal
      const m = maq[v.activa], r = v.rect, C = V.suma([m.x, TUBO.centro[1], TUBO.centro[2]], TUBO.normal, 0.004), tj = 0.46, d = (TUBO.alto * v.h) / (r.h * 2 * tj);
      ojo = V.mezcla(ojo, V.suma(C, TUBO.normal, d), f); mira = V.mezcla(mira, TUBO.normal.map((q) => -q), f); arriba = V.mezcla(arriba, TUBO.arriba, f); tn = tan + (tj - tan) * f;
      sx = ((r.x + r.w / 2) / v.w * 2 - 1) * f; sy += (1 - (r.y + r.h / 2) / v.h * 2 - sy) * f;
    }
    const pv = camara(ojo, mira, arriba, tn, asp, sx, sy);
    const medio = v.w / 2 / v.ppm + 0.8, ve = maq.filter((m) => (f >= 1 ? Math.abs(m.x - maq[v.activa].x) < 0.1 + (v.w / v.h > 1.2 ? 1 : 0) : Math.abs(m.x - v.camX) < medio + 0.6));
    // Las portadas se mueven por turnos, unas pocas en cada fotograma
    if (!calma && f < 1) for (let i = 0; i < Math.min(2, ve.length); i++) { const m = ve[turno++ % ve.length]; if (f > 0 && maq[v.activa] === m) continue; pintarPortada(portada, m.j, v.t + m.x); sube(m, portada.lienzo); m.vista = 0; }
    if (v.maquina) sube(maq[v.activa], v.maquina.lienzo);

    const muebles = (espejo) => {
      gl.useProgram(pm.p); gl.bindVertexArray(mueble.v); const u = pm.u;
      gl.uniformMatrix4fv(u.pv, false, pv); gl.uniform3fv(u.ojo, espejo < 0 ? [ojo[0], -ojo[1], ojo[2]] : ojo); gl.uniform1f(u.espejo, espejo); gl.uniform4fv(u.zona, zonas); gl.uniform1f(u.t, v.t);
      for (const m of ve) {
        const i = maq.indexOf(m), act = v.maquina && i === v.activa, md = act ? v.mando : null;
        gl.uniform1f(u.mx, m.x); gl.uniform3fv(u.luz, m.luz); gl.uniform3fv(u.base, m.base); gl.uniform3fv(u.canto, m.canto);
        gl.uniform3fv(u.vecinaI, maq[i - 1]?.luz || [0.02, 0.02, 0.03]); gl.uniform3fv(u.vecinaD, maq[i + 1]?.luz || [0.02, 0.02, 0.03]);
        gl.uniform2f(u.palanca, md ? md.x : 0, md ? -md.y : 0); gl.uniform2f(u.boton, md?.a ? 1 : 0, md?.b ? 1 : 0);
        gl.uniform1f(u.penumbra, i === v.activa ? 1 : 1 - f * 0.82); gl.uniform1i(u.sinMandos, act && v.tactil ? 1 : 0); gl.uniform1f(u.foco, f > 0 ? (i === v.activa ? 1 : 1 - f) : Math.max(0, 1 - Math.abs(m.x - v.sel * PASO) * 1.4));
        const s = act ? v.maquina.sacude : 0; gl.uniform2f(u.sacude, s ? (Math.sin(v.t * 71) * s) / AN : 0, s ? (Math.cos(v.t * 83) * s) / AL : 0);
        usar(gl, 0, m.pega, u.pega); usar(gl, 1, m.tubo, u.tubo); gl.drawArrays(gl.TRIANGLES, 0, mueble.n);
      }
    };
    const plano = (cual, g) => { gl.useProgram(ps.p); gl.uniformMatrix4fv(ps.u.pv, false, pv); gl.uniform1i(ps.u.cual, cual); gl.uniform1f(ps.u.penumbra, 1 - f * 0.75); gl.uniform3fv(ps.u.ojo, ojo); gl.uniform3fv(ps.u.luces, colores); gl.uniform1i(ps.u.cuantas, maq.length); gl.bindVertexArray(g.v); gl.drawArrays(gl.TRIANGLES, 0, g.n); };
    if (f < 0.98) { muebles(-1); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); plano(0, suelo); gl.disable(gl.BLEND); }
    muebles(1);
    plano(1, pared);
    // Neones y resplandores, sumando luz
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.useProgram(pc.p); gl.bindVertexArray(cuadro.v); gl.uniformMatrix4fv(pc.u.pv, false, pv);
    for (const c of carteles) if (f < 0.98) { gl.uniform4f(pc.u.caja, c.x, c.y, c.w, c.h); gl.uniform2f(pc.u.zy, -0.55, 0); gl.uniform1f(pc.u.halo, 0); gl.uniform3f(pc.u.color, c.placa ? 0.42 : 1.15, c.placa ? 1 : 0, 0); usar(gl, 0, c.tex, pc.u.tex); gl.drawArrays(gl.TRIANGLES, 0, cuadro.n); }
    for (const m of ve) { const q = (1 - f) * 0.5; if (q < 0.02) continue; gl.uniform3fv(pc.u.color, m.luz); gl.uniform2f(pc.u.zy, 0.34, 0.03); gl.uniform1f(pc.u.halo, 0.17 * q * 2); gl.uniform4f(pc.u.caja, m.x, 1.7, 1.15, 0.7); gl.drawArrays(gl.TRIANGLES, 0, cuadro.n); gl.uniform1f(pc.u.halo, 0.10 * q * 2); gl.uniform2f(pc.u.zy, 0.3, -0.12); gl.uniform4f(pc.u.caja, m.x, 1.22, 0.95, 0.95); gl.drawArrays(gl.TRIANGLES, 0, cuadro.n); }
    gl.depthMask(true);
  };
  return S;
}
