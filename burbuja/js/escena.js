// El motor de imagen. En cada cuadro:
//  1. pinta cielo, isla, mar, agua y fondo marino en un lienzo intermedio;
//  2. lo pasa a pantalla;
//  3. añade encima lo que se mueve: palas, globos, delfines, peces y burbujas.

import { programa, textura, usar, RUIDO } from './gl.js';
import { crearPeces3d } from './peces3d.js';

const TODO = `
layout(location=0) in vec2 a;
out vec2 vUV;
void main() { vUV = a * 0.5 + 0.5; gl_Position = vec4(a, 0.0, 1.0); }`;

const DECORADO = `
in vec2 vUV;
out vec4 sale;
uniform vec2 uRes;             // tamaño en píxeles CSS
uniform float uT, uHorizonte, uNivel, uGris, uMezcla, uLluvia, uArco, uAgua;
uniform vec3 uIsla;            // centro x, orilla y, ancho de la imagen
uniform vec4 uMarino;          // x, y, ancho y alto de la imagen del fondo
uniform vec2 uSol;
uniform vec4 uOndas[4];        // x, segundos, fuerza
uniform sampler2D uCielo, uIslaA, uIslaB, uLejos, uFondo, uDatos;
${RUIDO}
float fbm(vec2 p) {
  float s = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) { s += a * ruido(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 3.7; a *= 0.5; }
  return s;
}
vec3 lin(vec3 c) { return pow(c, vec3(2.2)); }

float ola(float x) {           // perfil del agua contra el cristal, en píxeles
  float k = uRes.y;
  float y = 0.0046 * sin(x / k * 6.0 + uT * 0.9) + 0.0030 * sin(x / k * 13.0 - uT * 1.3) + 0.0012 * sin(x / k * 31.0 + uT * 2.1);
  for (int i = 0; i < 4; i++) {
    float d = abs(x - uOndas[i].x) / k, t = uOndas[i].y;
    y += uOndas[i].z * 0.012 * sin(d * 70.0 - t * 13.0) * exp(-d * 5.0 - t * 1.6) * smoothstep(t * 0.42 + 0.03, t * 0.42 - 0.05, d);
  }
  return y * k;
}

vec3 cielo(vec2 p) {
  float alto = max(uRes.x * 0.288, uHorizonte * 1.04);
  float ancho = alto * 3.473;
  float x = (p.x - uRes.x * 0.5) / ancho + 0.5 + 0.02 * sin(uT * 0.011);
  float y = 1.0 - (uHorizonte - p.y) / alto;
  vec2 mueve = 0.0016 * vec2(ruido(vec2(x * 9.0, y * 12.0 + uT * 0.05)), ruido(vec2(x * 9.0 + 5.0, y * 12.0 - uT * 0.04)));
  vec3 c = lin(texture(uCielo, vec2(x, min(y, 0.995)) + mueve).rgb);
  c = mix(c, vec3(0.72, 0.86, 0.95), 0.55 * smoothstep(0.80, 1.0, y));          // calima del horizonte
  c += vec3(1.0, 0.95, 0.82) * 0.16 * exp(-distance(p, uSol) / uRes.y * 3.4);
  return c;
}

vec4 trozo(sampler2D s, vec2 uv, float sesgo) {
  if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) return vec4(0);
  return texture(s, uv, sesgo);
}
vec4 isla(vec2 p, float sesgo) {  // premultiplicada, en lineal
  float alto = uIsla.z * 0.375;
  vec2 uv = vec2((p.x - uIsla.x) / uIsla.z + 0.5, 1.0 - 0.074 - (uIsla.y - p.y) / alto);
  vec4 a = trozo(uIslaA, uv, sesgo);
  if (uMezcla > 0.0) {
    float n = fbm(uv * vec2(26.0, 10.0));
    float k = smoothstep(0.0, 0.16, uMezcla * 1.16 - clamp((n - 0.25) * 2.0, 0.0, 1.0));
    a = mix(a, trozo(uIslaB, uv, sesgo), k);
  }
  vec3 c = a.a > 0.0 ? lin(a.rgb / a.a) : vec3(0);
  c = mix(c, vec3(0.55, 0.68, 0.78), 0.05);
  return vec4(c * a.a, a.a);
}
vec4 lejana(vec2 p, vec2 centro, float ancho, float espejo) {
  vec2 uv = vec2((p.x - centro.x) / ancho * espejo + 0.5, 1.0 - 0.074 - (centro.y - p.y) / (ancho * 0.375));
  vec4 a = trozo(uLejos, uv, 0.0);
  vec3 c = a.a > 0.0 ? lin(a.rgb / a.a) : vec3(0);
  return vec4(mix(c, vec3(0.50, 0.68, 0.82), 0.62) * a.a, a.a);
}
vec3 arcoiris(vec2 p) {
  float r = distance(p, vec2(uIsla.x + uIsla.z * 0.06, uIsla.y + uIsla.z * 0.13)) / uIsla.z;
  float a = (r - 0.545) / 0.040, b = (0.700 - r) / 0.055;
  vec3 c = clamp(1.0 - abs(a * 3.0 - vec3(2.35, 1.5, 0.72)) * 0.85, 0.0, 1.0);
  c += 0.32 * clamp(1.0 - abs(b * 3.0 - vec3(2.35, 1.5, 0.72)) * 0.85, 0.0, 1.0);
  c += 0.10 * smoothstep(0.55, 0.40, r);         // por dentro del arco el cielo aclara
  return c * smoothstep(uIsla.y, uIsla.y - uIsla.z * 0.10, p.y);
}
vec3 arriba(vec2 p, float sesgo) {
  vec3 c = cielo(p);
  c += arcoiris(p) * 0.20 * uArco;
  vec4 l = lejana(p, vec2(uRes.x * 0.93, uHorizonte + 1.0), uIsla.z * 0.42, 1.0);
  c = c * (1.0 - l.a) + l.rgb;
  l = lejana(p, vec2(uRes.x * 0.02, uHorizonte + 1.0), uIsla.z * 0.30, -1.0);
  c = c * (1.0 - l.a) + l.rgb;
  float humo = 0.0;
  if (uGris > 0.01) {          // bruma sucia que se va al reverdecer
    vec2 q = (p - uIsla.xy) / uIsla.z;
    float n = fbm(vec2(q.x * 5.0 - uT * 0.02, q.y * 9.0 + uT * 0.012)) ;
    humo = uGris * smoothstep(0.34, 0.72, n + 0.12) * exp(-q.x * q.x * 5.5) * smoothstep(-0.46, -0.12, q.y) * 0.72;
    c = mix(c, vec3(0.30, 0.29, 0.28), humo * 0.8);
  }
  vec4 i = isla(p, sesgo);
  c = c * (1.0 - i.a) + i.rgb;
  c = mix(c, vec3(0.34, 0.33, 0.32), humo * 0.35);
  return c;
}

vec3 mar(vec2 p) {
  float franja = max(uNivel - uHorizonte, 1.0);
  float d = clamp((p.y - uHorizonte) / franja, 0.0, 1.3);
  float z = 1.0 / (d + 0.045);
  vec2 w = vec2((p.x - uRes.x * 0.5) / uRes.y * z * 7.0, z * 3.4);
  #define ALTO(o) (ruido(w * vec2(0.7, 1.0) + o + vec2(uT * 0.25, uT * 0.55)) + 0.55 * ruido(w * vec2(1.9, 2.3) + o * 1.9 - vec2(uT * 0.4, -uT * 0.7)) + 0.30 * ruido(w * vec2(4.3, 5.1) + o * 4.3 + vec2(uT * 0.9, uT * 0.8)))
  float h = ALTO(vec2(0));
  vec2 g = vec2(ALTO(vec2(0.18, 0.0)) - h, ALTO(vec2(0.0, 0.18)) - h) / 0.18;
  float lejos = smoothstep(0.0, 0.35, d);
  g *= mix(0.25, 1.0, lejos);
  float f = 0.03 + 0.97 * pow(1.0 - clamp(0.10 + 0.34 * d + g.y * 0.30, 0.0, 1.0), 4.0);
  // Reflejo: lo de arriba, dado la vuelta y roto por las olas
  float baja = p.y - uHorizonte;
  vec2 r = vec2(p.x + g.x * franja * 0.34, uHorizonte - baja * 1.5 - abs(g.y) * franja * 0.65);
  vec3 c = cielo(r);
  float bi = p.y - uIsla.y;
  if (bi > 0.0) {
    vec4 i = isla(vec2(p.x + g.x * franja * 0.28, uIsla.y - bi * 1.25 - g.y * franja * 0.30), 1.5);
    c = c * (1.0 - i.a * 0.88) + i.rgb * 0.88;
  }
  vec3 cuerpo = mix(vec3(0.010, 0.115, 0.21), vec3(0.012, 0.25, 0.31), smoothstep(0.0, 1.0, d));
  cuerpo += vec3(0.02, 0.20, 0.18) * smoothstep(0.75, 1.35, h) * lejos * 0.5;     // luz a través de las crestas
  c = mix(cuerpo, c, clamp(f, 0.0, 1.0));
  float chispa = pow(clamp(ruido(w * vec2(3.0, 4.0) + vec2(uT * 1.4, -uT)) * ruido(w * vec2(5.3, 6.1) - uT * 1.1), 0.0, 1.0), 7.0);
  c += vec3(1.0, 0.97, 0.88) * chispa * 9.0 * exp(-pow((p.x - uSol.x) / uRes.y * 2.6, 2.0));
  if (bi > -2.0) {             // espuma y sombra donde el mar toca la isla
    float x = abs(p.x - uIsla.x) / uIsla.z;
    float orilla = exp(-abs(bi - 1.5 - 1.6 * sin(uT * 0.7 + p.x * 0.03)) * 0.75) * smoothstep(0.475, 0.44, x);
    c = mix(c, vec3(0.85, 0.93, 0.95), orilla * smoothstep(0.35, 0.75, ruido(vec2(p.x * 0.22, uT * 0.6))) * 0.8);
  }
  return c;
}

vec3 color_agua(float e) {
  vec3 c = mix(vec3(0.040, 0.54, 0.62), vec3(0.008, 0.29, 0.50), smoothstep(0.0, 0.45, e));
  return mix(c, vec3(0.004, 0.13, 0.31), smoothstep(0.35, 1.05, e));
}
vec3 bajo(vec2 p, float nivel) {
  vec2 k = p / uRes.y;
  float sx = uSol.x / uRes.y, asp = uRes.x / uRes.y;
  float e = clamp((p.y - nivel) / (uRes.y - uNivel), 0.0, 1.0);
  vec3 agua = color_agua(e);
  float lado = exp(-pow((k.x - sx) * 0.95, 2.0));
  agua *= 0.78 + 0.55 * lado * (1.0 - 0.6 * e);
  vec3 c = agua;

  // La superficie vista desde abajo: espejo ondulado con destellos de cielo
  float z = 1.0 / (e + 0.035);
  vec2 w = vec2((k.x - asp * 0.5) * z * 1.5, z * 1.05);
  float h1 = ruido(w * 1.3 + vec2(uT * 0.35, uT * 0.5)) + 0.5 * ruido(w * vec2(3.1, 2.6) - vec2(uT * 0.5, -uT * 0.6)) + 0.25 * ruido(w * vec2(7.0, 5.0) + uT * 0.9);
  float h2 = ruido(w * 1.3 + vec2(uT * 0.35, uT * 0.5) + 0.22) + 0.5 * ruido(w * vec2(3.1, 2.6) - vec2(uT * 0.5, -uT * 0.6) + 0.5) + 0.25 * ruido(w * vec2(7.0, 5.0) + uT * 0.9 + 0.9);
  float pend = (h2 - h1) * 2.2;
  float techo = exp(-e * 9.5);
  float ventana = smoothstep(0.05, 0.75, pend + 0.30 * lado);
  c = mix(c, mix(vec3(0.02, 0.26, 0.36), vec3(0.62, 0.95, 0.98), ventana), techo * (0.30 + 0.62 * ventana));
  c += vec3(1.0, 1.0, 0.92) * pow(clamp(pend + 0.15, 0.0, 1.0), 5.0) * techo * lado * 2.6;

  // Rayos
  float a = atan(k.x - sx, k.y - uSol.y / uRes.y + 0.42);
  float rayo = ruido(vec2(a * 17.0, uT * 0.11)) * ruido(vec2(a * 41.0 + 4.0, uT * 0.17)) + 0.35 * ruido(vec2(a * 90.0, uT * 0.23)) * ruido(vec2(a * 23.0, 7.0 - uT * 0.09));
  float luz = smoothstep(0.18, 0.85, rayo) * exp(-e * 2.1) * (0.30 + 0.70 * lado);

  // Fondo marino: imagen más su mapa de distancia (R), orientación (G) y vaivén (B)
  vec2 uv = (p - uMarino.xy) / uMarino.zw;
  if (uv.y > 0.0) {
    float v = texture(uDatos, uv).b;
    uv.x += (sin(uT * 0.9 + uv.x * 9.0 + uv.y * 3.0) + 0.45 * sin(uT * 1.7 + uv.x * 31.0)) * v * 0.0085;
    vec4 t = texture(uFondo, uv);
    if (t.a > 0.004) {
      vec3 d = texture(uDatos, uv).rgb;
      vec3 b = lin(t.rgb / t.a);
      float m = 2.0 + d.r * 20.0;
      vec2 suelo = vec2((k.x - asp * 0.5) * m * 1.15, m * 1.35 - k.y * 2.2);
      float ca = red(suelo * 1.25, uT * 0.95) * smoothstep(0.10, 0.75, d.g + 0.12);
      b *= 0.95 + 1.75 * ca * exp(-d.r * 2.2);
      b *= exp(-(m + 1.5) * vec3(0.062, 0.012, 0.012));
      b = mix(b, agua * 1.06, 1.0 - exp(-(m - 1.9) * 0.075));
      c = mix(c, b, t.a);
    }
  }
  c += vec3(0.42, 0.95, 0.92) * luz * 0.36;

  // Partículas en suspensión
  for (int i = 0; i < 2; i++) {
    float s = i == 0 ? 26.0 : 44.0;
    vec2 q = k * s + vec2(uT * 0.10 + 0.3 * sin(uT * 0.2 + float(i)), uT * (0.07 + 0.05 * float(i)));
    vec2 id = floor(q), f = fract(q) - 0.5;
    vec2 o = (vec2(azar(id), azar(id + 7.3)) - 0.5) * 0.7;
    float g = azar(id + 3.1);
    c += vec3(0.7, 0.95, 0.95) * smoothstep(0.045 + 0.05 * g, 0.0, length(f - o)) * step(0.55, g) * 0.13 * (1.0 - 0.6 * e);
  }
  return c;
}

void main() {
  vec2 p = vec2(vUV.x, 1.0 - vUV.y) * uRes;
  float nivel = uNivel + (uAgua > 0.5 ? ola(p.x) : 0.0);
  float m = p.y - nivel;
  vec3 c;
  // Junto al cristal el agua sube un poco y dobla lo que hay detrás
  float men = uAgua * exp(-abs(m) / (uRes.y * 0.0075));
  vec2 pd = p + vec2(0.0, men * uRes.y * 0.022 * (m < 0.0 ? -1.0 : 1.0));
  if (m < 0.0) {
    bool es_mar = pd.y > uHorizonte;
    c = es_mar ? mar(pd) : arriba(pd, 0.0);
    if (es_mar) {
      c = mix(c, vec3(0.55, 0.76, 0.88), 0.42 * exp(-(pd.y - uHorizonte) / (uRes.y * 0.006)));
      if (pd.y < uIsla.y) { vec4 i = isla(pd, 0.0); c = c * (1.0 - i.a) + i.rgb; }
    }
  } else {
    c = bajo(pd, nivel);
  }
  if (uAgua > 0.5) {
    float g = uRes.y / 900.0;
    c = mix(c, vec3(0.006, 0.10, 0.16), 0.62 * exp(-pow((m - 5.0 * g) / (3.6 * g), 2.0)));
    c += vec3(0.80, 1.0, 1.0) * 0.75 * exp(-pow((m - 0.4 * g) / (1.25 * g), 2.0)) * (0.55 + 0.45 * sin(p.x / uRes.y * 9.0 + uT));
    c += vec3(0.30, 0.75, 0.78) * 0.22 * exp(-max(m, 0.0) / (15.0 * g)) * step(0.0, m);
  }
  if (uLluvia > 0.0) {
    c *= 1.0 - 0.22 * uLluvia;
    for (int i = 0; i < 3; i++) {
      float s = 46.0 + 34.0 * float(i);
      vec2 q = vec2((p.x + p.y * 0.10) / uRes.y * s, p.y / uRes.y * s * 0.055 - uT * (3.4 - 0.5 * float(i)));
      q.y += azar(vec2(floor(q.x), 3.0)) * 9.0;
      float g = azar(floor(q));
      float gota = smoothstep(0.14, 0.0, abs(fract(q.x) - 0.5)) * smoothstep(0.0, 0.5, fract(q.y)) * smoothstep(1.0, 0.86, fract(q.y)) * step(0.55, g);
      c = mix(c, vec3(0.80, 0.90, 0.96), gota * 0.34 * uLluvia);
    }
  }
  vec2 v = vUV - 0.5;
  c *= 1.0 - 0.42 * smoothstep(0.38, 0.92, length(v * vec2(1.0, 1.08)));
  c = pow(clamp(c, 0.0, 1.0), vec3(1.0 / 2.2));
  c = mix(vec3(dot(c, vec3(0.2126, 0.7152, 0.0722))), c, 1.17);   // revelado: algo más de color y contraste
  c = mix(c, c * c * (3.0 - 2.0 * c), 0.30);
  sale = vec4(c, 1.0);
}`;

const COPIA = `
in vec2 vUV;
out vec4 sale;
uniform sampler2D uImagen;
uniform float uT;
${RUIDO}
void main() {
  vec3 c = texture(uImagen, vUV).rgb;
  c += (azar(gl_FragCoord.xy * 0.37 + fract(uT) * 91.0) - 0.5) * 0.016;   // grano, como en una foto
  sale = vec4(c, 1.0);
}`;

const PIEZA_V = `
layout(location=0) in vec2 a;
uniform vec2 uRes, uPos, uTam;
uniform float uAngulo;
out vec2 vUV;
void main() {
  float c = cos(uAngulo), s = sin(uAngulo);
  vec2 p = uPos + mat2(c, s, -s, c) * (a * uTam * 0.5);
  vUV = vec2(a.x, a.y) * 0.5 + 0.5;
  gl_Position = vec4(p / uRes * vec2(2.0, -2.0) + vec2(-1.0, 1.0), 0.0, 1.0);
}`;
const PIEZA_P = `
in vec2 vUV;
out vec4 sale;
uniform sampler2D uImagen;
uniform vec4 uTinte;           // color hacia el que se funde y cuánto
uniform float uAlfa;
void main() {
  vec4 c = texture(uImagen, vUV);
  sale = vec4(mix(c.rgb, uTinte.rgb * c.a, uTinte.a), c.a) * uAlfa;
}`;
const BURBUJA_P = `
in vec2 vUV;
out vec4 sale;
uniform sampler2D uImagen;     // lo que hay detrás
uniform vec2 uRes, uPos, uTam;
uniform float uAlfa;
void main() {                  // una burbuja de aire: desvía la luz y en el borde hace de espejo
  vec2 p = vUV * 2.0 - 1.0;
  float r = length(p);
  if (r > 1.0) discard;
  float borde = smoothstep(1.0, 0.90, r);
  vec2 q = uPos + p * uTam.x * (0.5 - 1.7 * r * r * r);
  vec3 c = texture(uImagen, vec2(q.x / uRes.x, 1.0 - q.y / uRes.y)).rgb;
  float f = smoothstep(0.45, 0.97, r);
  vec3 cielo = mix(vec3(0.05, 0.38, 0.55), vec3(0.88, 1.0, 1.0), smoothstep(0.15, -0.95, p.y));
  c = mix(c * (1.0 - 0.18 * f), cielo, f * (0.38 + 0.42 * abs(p.y)));
  c += 0.95 * smoothstep(0.17, 0.05, length((p - vec2(-0.34, -0.46)) * vec2(1.0, 1.5)));
  c += 0.35 * smoothstep(0.10, 0.02, length(p - vec2(0.38, 0.50)));
  c += 0.30 * smoothstep(0.80, 0.93, r) * smoothstep(0.1, 0.9, p.y);
  sale = vec4(c, 1.0) * borde * uAlfa;
}`;

// Qué imagen toca según las gotas. Los tres primeros pasos crecen poco a poco.
const ETAPAS = [['gris', 0], ['hierba', 4], ['prado', 14], ['flores', 24], ['arboles', 50], ['molino', 72], ['bosque', 128], ['paneles', 165], ['molinos', 255]];
const BUJES = [ // en fracciones de la imagen de la isla
  { x: 0.35938, y: 0.06687, etapa: 5 }, { x: 0.6568, y: 0.14778, etapa: 8 }, { x: 0.52136, y: 0.17148, etapa: 8 },
];
const PALA = 0.0887;
const GLOBOS = [['rojo', -0.33, 0.300, 0.075, 0], ['azul', 0.30, 0.335, 0.095, 2.1], ['verde', 0.07, 0.385, 0.055, 4.4]];

export function nivelIsla(gotas, nacidos = {}) {
  if (gotas < 14) return gotas < 4 ? gotas / 4 : 1 + (gotas - 4) / 10;
  let i = ETAPAS.length - 1;
  while (ETAPAS[i][1] > gotas) i--;
  const s = nacidos[ETAPAS[i][0]];
  return s === undefined || i <= 2 ? i : i - 1 + Math.min(1, s / 2);
}

export function crearEscena(lienzo, { completa = true } = {}) {
  const gl = lienzo.getContext('webgl2', { alpha: false, antialias: completa, depth: completa, powerPreference: completa ? 'high-performance' : 'low-power' });
  if (!gl) return null;
  let P;
  try {
    P = { decorado: programa(gl, TODO, DECORADO), copia: programa(gl, TODO, COPIA), pieza: programa(gl, PIEZA_V, PIEZA_P), burbuja: programa(gl, PIEZA_V, BURBUJA_P) };
  } catch (e) { console.warn('Burbuja: el sombreador no compila', e.message); return null; }

  const cuadrado = gl.createVertexArray();
  gl.bindVertexArray(cuadrado);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindVertexArray(null);

  const pre = { premultiplicar: true };
  const T = {
    cielo: textura(gl, 'img/cielo.webp', { color: [70, 140, 225, 255], mapas: false }),
    lejos: textura(gl, 'img/isla-lejos.webp', pre),
    fondo: textura(gl, completa ? 'img/fondo-color.webp' : null, pre),
    datos: textura(gl, completa ? 'img/fondo-datos.webp' : null, { color: [255, 0, 0, 255], mapas: false }),
    palas: textura(gl, 'img/palas.webp', pre),
    delfin: textura(gl, 'img/delfin.webp', pre),
    nada: textura(gl, null),
  };
  const islas = new Map();     // etapa -> textura
  const globos = {};
  const pedirIsla = (i) => {
    if (i < 0 || i >= ETAPAS.length) return null;
    if (!islas.has(i)) {
      const t = textura(gl, `img/isla-${ETAPAS[i][0]}.webp`, pre);
      islas.set(i, t);
      t.lista.then((ok) => { t.lleno = Boolean(ok); });
    }
    return islas.get(i);
  };
  const peces3d = completa ? crearPeces3d(gl) : null;

  const intermedio = { marco: gl.createFramebuffer(), t: gl.createTexture(), an: 0, al: 0 };
  let ancho = 1, alto = 1, enPantalla = 0;

  function medir(w, h, dpr, detalle) {
    ancho = w; alto = h;
    lienzo.width = Math.max(1, Math.round(w * dpr));
    lienzo.height = Math.max(1, Math.round(h * dpr));
    intermedio.an = Math.max(1, Math.round(w * detalle));
    intermedio.al = Math.max(1, Math.round(h * detalle));
    gl.bindTexture(gl.TEXTURE_2D, intermedio.t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, intermedio.an, intermedio.al, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.bindFramebuffer(gl.FRAMEBUFFER, intermedio.marco);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, intermedio.t, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }

  function pieza(tex, x, y, w, h, angulo = 0, alfa = 1, tinte = [0, 0, 0, 0]) {
    const { u } = P.pieza;
    gl.uniform2f(u.uPos, x, y);
    gl.uniform2f(u.uTam, w, h);
    gl.uniform1f(u.uAngulo, angulo);
    gl.uniform1f(u.uAlfa, alfa);
    gl.uniform4fv(u.uTinte, tinte);
    usar(gl, 0, tex, u.uImagen);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  // e: { horizonte, nivel, sol, isla: {x, base, ancho}, marino: [x, y, w, h] }
  function decorado(e, t, v) {
    const { p, u } = P.decorado;
    gl.bindFramebuffer(gl.FRAMEBUFFER, intermedio.marco);
    gl.viewport(0, 0, intermedio.an, intermedio.al);
    gl.disable(gl.BLEND);
    gl.useProgram(p);
    const n = nivelIsla(v.gotas, v.nacidos);
    // Si la imagen siguiente aún no ha llegado, se queda la última que haya
    let i = Math.floor(n), k = n - i;
    const a = pedirIsla(i), b = pedirIsla(i + 1);
    if (!b?.lleno) k = 0;
    if (a.lleno) enPantalla = i;
    for (const [j, tex] of islas) if (j < i - 1 && tex.lleno && j !== enPantalla) { gl.deleteTexture(tex); islas.delete(j); }
    const imagen = a.lleno ? a : islas.get(enPantalla) || T.nada;
    if (!a.lleno) k = 0;
    gl.uniform2f(u.uRes, ancho, alto);
    gl.uniform1f(u.uT, 40 + (t % 3000));
    gl.uniform1f(u.uHorizonte, e.horizonte);
    gl.uniform1f(u.uNivel, e.nivel);
    gl.uniform1f(u.uGris, Math.max(0, 1 - v.gotas / 45));
    gl.uniform1f(u.uMezcla, k);
    gl.uniform1f(u.uLluvia, v.lluvia || 0);
    gl.uniform1f(u.uArco, v.arco || 0);
    gl.uniform1f(u.uAgua, completa ? 1 : 0);
    gl.uniform3f(u.uIsla, e.isla.x, e.isla.base, e.isla.ancho);
    gl.uniform4fv(u.uMarino, e.marino || [0, alto * 2, 1, 1]);
    gl.uniform2f(u.uSol, e.sol.x, e.sol.y);
    const ondas = new Float32Array(16);
    (v.ondas || []).slice(-4).forEach((o, j) => ondas.set([o.x, o.t, 1, 0], j * 4));
    gl.uniform4fv(u.uOndas, ondas);
    [[T.cielo, u.uCielo], [imagen, u.uIslaA], [k > 0 ? b : imagen, u.uIslaB], [T.lejos, u.uLejos], [T.fondo, u.uFondo], [T.datos, u.uDatos]].forEach(([x, s], j) => usar(gl, j, x, s));
    gl.bindVertexArray(cuadrado);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    return enPantalla + k;
  }

  let etapa = 0;
  return {
    medir,
    cargarPez: (id) => peces3d?.cargar(id),
    listo: () => Promise.all([T.cielo.lista, T.fondo.lista, T.datos.lista]),
    pintar(e, t, v, repintar = true) {
      if (gl.isContextLost()) return;
      if (repintar) etapa = decorado(e, t, v);

      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, lienzo.width, lienzo.height);
      gl.disable(gl.BLEND);
      if (completa) gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.useProgram(P.copia.p);
      gl.uniform1f(P.copia.u.uT, t);
      usar(gl, 0, intermedio.t, P.copia.u.uImagen);
      gl.bindVertexArray(cuadrado);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      // Lo que se mueve por encima del agua
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(P.pieza.p);
      gl.uniform2f(P.pieza.u.uRes, ancho, alto);
      const w = e.isla.ancho, h = w * 0.375;
      const ix = e.isla.x - w / 2, iy = e.isla.base - h * (1 - 0.074);
      BUJES.forEach((b, i) => {
        const nace = Math.min(1, Math.max(0, etapa - b.etapa + 1));
        if (nace > 0) pieza(T.palas, ix + b.x * w, iy + b.y * h, w * PALA * 2.06, w * PALA * 2.06, -(t * (0.75 + i * 0.13) + i * 2), nace);
      });
      if (v.globos > 0) {
        for (const [id, gx, gy, tam, f] of GLOBOS) {
          globos[id] ||= textura(gl, `img/globo-${id}.webp`, pre);
          const x = e.isla.x + (gx + 0.024 * Math.sin(t * 0.09 + f)) * w;
          const y = e.isla.base - (gy + 0.011 * Math.sin(t * 0.31 + f)) * w;
          pieza(globos[id], x, y, tam * w * v.globos, tam * w * 1.375 * v.globos, 0.03 * Math.sin(t * 0.4 + f), 1, [0.62, 0.80, 0.95, 0.10]);
        }
      }
      for (const d of v.delfines || []) {
        if (d.t < 0) continue;
        // Solo la parte que está fuera del agua
        const esc = lienzo.height / alto;
        gl.enable(gl.SCISSOR_TEST);
        gl.scissor(0, Math.round((alto - d.linea) * esc), lienzo.width, lienzo.height);
        pieza(T.delfin, d.x, d.y, d.largo, d.largo * 0.623, d.angulo, 1, [0.55, 0.72, 0.85, 0.08]);
        gl.disable(gl.SCISSOR_TEST);
      }
      if (!completa) return;

      for (const s of v.escamas || []) pieza(s.tex ||= escama(gl, s.k), s.x, s.y, s.r * 2, s.r * 2 * s.canto, s.a, s.alfa);
      peces3d.pintar(v.peces, { ancho, alto, sol: e.sol, t, agua: [0.010, 0.25, 0.44] });

      gl.useProgram(P.burbuja.p);
      const { u } = P.burbuja;
      gl.bindVertexArray(cuadrado);
      gl.uniform2f(u.uRes, ancho, alto);
      gl.uniform1f(u.uAngulo, 0);
      usar(gl, 0, intermedio.t, u.uImagen);
      for (const b of v.pompas) {
        gl.uniform2f(u.uPos, b.x, b.y);
        gl.uniform2f(u.uTam, b.r * 2, b.r * 2 * (b.aplasta || 1));
        gl.uniform1f(u.uAlfa, 0.95);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
    },
    soltar() { gl.getExtension('WEBGL_lose_context')?.loseContext(); },
  };
}

// Copos de comida: láminas finas, irregulares, dibujadas una vez.
const COPOS = [];
function escama(gl, k) {
  if (COPOS[k]) return COPOS[k];
  const l = document.createElement('canvas');
  l.width = l.height = 64;
  const c = l.getContext('2d');
  const [claro, oscuro] = [['#e9a24a', '#8a4312'], ['#d8c069', '#7d6420'], ['#cc5a3c', '#701f12']][k];
  c.beginPath();
  for (let i = 0; i < 15; i++) {
    const a = (i / 15) * Math.PI * 2, r = 20 + 9 * Math.abs(Math.sin(i * 12.9 + k * 5));
    c.lineTo(32 + Math.cos(a) * r, 32 + Math.sin(a) * r);
  }
  c.closePath();
  const g = c.createLinearGradient(8, 8, 56, 56);
  g.addColorStop(0, claro);
  g.addColorStop(1, oscuro);
  c.fillStyle = g;
  c.fill();
  c.clip();
  for (let i = 0; i < 90; i++) {
    c.fillStyle = i % 2 ? 'rgba(255,235,190,.25)' : 'rgba(50,15,5,.25)';
    c.fillRect(64 * Math.abs(Math.sin(i * 78.2)), 64 * Math.abs(Math.sin(i * 41.7)), 3, 2);
  }
  const t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, l);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.generateMipmap(gl.TEXTURE_2D);
  return (COPOS[k] = t);
}
