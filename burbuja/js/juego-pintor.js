// Cómo se pinta el tablero de Burbujas. El juego llena una lista de piezas en
// cada cuadro y aquí se dibujan todas de una vez.
//
// Con WebGL 2 cada bola es una esfera de cristal calculada en vivo: enseña el
// agua de detrás del revés, brilla con las explosiones cercanas y se rompe por
// un punto, como una pompa de jabón de verdad. Sin WebGL 2 se usan imágenes.

import { programa, textura, usar, RUIDO } from './gl.js';

export const TIPO = { trozo: 0, bola: 1, gota: 2, luz: 3, rayos: 4, copo: 5, chispa: 6, aro: 7, punto: 8 };
const POR_PIEZA = 16, MAXIMO = 1800, LUCES = 6, ONDAS = 6;

// Los colores de las bolas, en el orden del juego.
export const TINTES = [[0.03, 0.36, 1.0], [0.20, 0.72, 0.02], [1.0, 0.36, 0.0], [1.0, 0.07, 0.36], [0.38, 0.09, 1.0], [0.62, 0.80, 0.92], [0.75, 0.92, 1.0]];

const PLENO = `
layout(location=0) in vec2 a;
out vec2 vUV;
void main() { vUV = a * 0.5 + 0.5; gl_Position = vec4(a, 0.0, 1.0); }`;

// El agua del fondo: la foto, mecida, con luz que se mueve.
const FONDO = `
in vec2 vUV;
out vec4 sale;
uniform sampler2D uFoto;
uniform vec2 uTam;
uniform float uT;
uniform vec4 uLuces[${LUCES}];     // x, y, fuerza, alcance
uniform vec3 uColores[${LUCES}];
${RUIDO}
void main() {
  vec2 p = vec2(vUV.x, 1.0 - vUV.y);
  float hondo = smoothstep(0.62, 0.95, p.y);
  vec2 q = p + vec2(sin(uT * 0.9 + p.y * 9.0 + p.x * 4.0), 0.0) * 0.0045 * hondo * (1.0 - smoothstep(0.93, 1.0, p.y));
  q += 0.003 * vec2(ruido(p * 7.0 + uT * 0.35) - 0.5, ruido(p * 7.0 - uT * 0.3) - 0.5);
  vec3 c = pow(texture(uFoto, q).rgb, vec3(2.2));
  // Rayos que barren despacio
  float a = (p.x - 0.62) / (p.y + 0.55);
  float rayo = ruido(vec2(a * 9.0 + uT * 0.05, uT * 0.12)) * ruido(vec2(a * 23.0, 3.0 - uT * 0.1));
  c += vec3(0.05, 0.42, 0.55) * smoothstep(0.22, 0.75, rayo) * exp(-p.y * 1.7) * 0.75;
  c *= 1.0 + 1.1 * red(vec2(p.x * 3.2, p.y * 7.0 / (0.4 + p.y)) * 1.6, uT) * smoothstep(0.72, 1.0, p.y);
  for (int i = 0; i < ${LUCES}; i++) {
    float d = distance(p * uTam, uLuces[i].xy) / uLuces[i].w;
    c += uColores[i] * uLuces[i].z * (0.05 + 0.55 * c) * exp(-d * d * 1.6);
  }
  c *= 1.0 - 0.35 * smoothstep(0.35, 0.80, length(vUV - 0.5));
  sale = vec4(pow(clamp(c, 0.0, 1.0), vec3(1.0 / 2.2)), 1.0);
}`;

const PIEZAS_V = `
layout(location=0) in vec2 a;
layout(location=1) in vec4 aSitio;   // x, y, semiancho, semialto
layout(location=2) in vec4 aGiro;    // ángulo, opacidad, tipo, a
layout(location=3) in vec4 aMas;     // b, c, d, e
layout(location=4) in vec4 aColor;   // color y cuánto suma luz
uniform vec2 uTam;
out vec2 vP, vSitio;
flat out vec4 vGiro, vMas, vColor;
flat out vec2 vMedio;
void main() {
  float c = cos(aGiro.x), s = sin(aGiro.x);
  vec2 q = mat2(c, s, -s, c) * (a * aSitio.zw);
  vP = a; vSitio = aSitio.xy + q; vMedio = aSitio.zw;
  vGiro = aGiro; vMas = aMas; vColor = aColor;
  gl_Position = vec4(vSitio / uTam * vec2(2.0, -2.0) + vec2(-1.0, 1.0), 0.0, 1.0);
}`;

const PIEZAS_P = `
in vec2 vP, vSitio;
flat in vec4 vGiro, vMas, vColor;
flat in vec2 vMedio;
out vec4 sale;
uniform sampler2D uAgua, uTrozos;
uniform vec2 uTam;
uniform float uT;
uniform vec4 uLuces[${LUCES}];
uniform vec3 uColores[${LUCES}];
uniform vec3 uTintes[7];
${RUIDO}
vec4 casilla(float n, vec2 p) {      // p de -1 a 1 dentro de la casilla n
  if (abs(p.x) > 0.985 || abs(p.y) > 0.985) return vec4(0);
  vec2 q = (vec2(mod(n, 8.0), floor(n / 8.0)) + p * 0.5 + 0.5) / vec2(8.0, 7.0);
  return texture(uTrozos, q);
}
vec3 agua(vec2 p) { return pow(texture(uAgua, vec2(p.x / uTam.x, 1.0 - p.y / uTam.y)).rgb, vec3(2.2)); }
vec3 sale_a(vec3 c) { return pow(clamp(c, 0.0, 1.0), vec3(1.0 / 2.2)); }
float ventana(vec2 d, vec2 c, vec2 m, float b) {
  vec2 q = abs(d - c) - m;
  return smoothstep(b, -b, max(q.x, q.y));
}
vec3 luces(vec2 sitio, vec3 n) {
  vec3 s = vec3(0);
  for (int i = 0; i < ${LUCES}; i++) {
    vec2 d = uLuces[i].xy - sitio;
    float l = length(d) + 0.001;
    float cae = uLuces[i].z * exp(-pow(l / uLuces[i].w, 2.0) * 1.3);
    s += uColores[i] * cae * (0.25 + 1.9 * pow(max(0.0, dot(n.xy, d / l)), 3.0));
  }
  return s;
}

vec4 bola() {
  float c = cos(vGiro.x), s = sin(vGiro.x);
  vec2 p = mat2(c, s, -s, c) * vP;   // sin el giro del aplastamiento: la luz siempre viene de arriba
  float r = length(vP), pix = fwidth(r);
  if (r > 1.0) return vec4(0);
  float z = sqrt(max(0.0, 1.0 - r * r));
  vec3 n = vec3(p, z);
  float rotura = vMas.x, brillo = vMas.w;
  vec3 tinte = uTintes[int(vGiro.w)];
  bool vacia = vGiro.w > 5.5;
  // Cristal macizo: el agua se ve del revés
  vec3 fondo = agua(vSitio - p * vMedio.x * (2.1 + 1.3 * r * r));
  float foco = smoothstep(-0.55, 1.0, p.y + 0.28 * p.x);
  float borde = 1.0 - z;
  vec3 col = mix(fondo, vec3(dot(fondo, vec3(0.333))), 0.75) * tinte * 1.9 + fondo * 0.06;
  col += tinte * (0.10 + 0.50 * smoothstep(-0.9, 0.9, p.y)) + (tinte * 0.75 + 0.06) * pow(foco, 2.6) * (0.35 + 0.95 * r * r);
  col *= 1.0 - 0.62 * smoothstep(0.55, 1.0, r) * smoothstep(0.75, -0.6, p.y);
  float alfa = 1.0;
  if (vacia) { col = fondo * 1.12 + vec3(0.03, 0.09, 0.12) * foco; alfa = 0.35; col += brillo * vec3(0.45, 0.8, 0.9); alfa += brillo * 0.5; }

  if (rotura <= 0.0 && !vacia) {     // lo que lleva dentro, aumentado por el cristal
    float g = vMas.z, cg = cos(g), sg = sin(g);
    vec2 q = mat2(cg, sg, -sg, cg) * p * (1.36 - 0.10 * z);
    vec4 sombra = casilla(vGiro.w, q + vec2(-0.04, -0.16));
    col *= 1.0 - 0.42 * sombra.a;
    vec4 t = casilla(vGiro.w, q);
    vec3 tc = t.a > 0.0 ? pow(t.rgb / t.a, vec3(2.2)) : vec3(0);
    col = mix(col, tc * (1.0 + brillo * 0.8) + tinte * 0.03, t.a);
  }
  if (!vacia) col += tinte * brillo * (0.35 + 0.6 * z);
  col += luces(vSitio, n) * (0.25 + 0.75 * tinte);

  // Reflejos: dos ventanas, cielo en el canto y una irisación muy fina
  float f = 0.035 + 0.965 * pow(1.0 - z, 4.2);
  vec3 cielo = mix(vec3(0.02, 0.14, 0.26), vec3(0.75, 0.97, 1.0), smoothstep(0.45, -0.95, p.y));
  float brisa = 1.0;
  if (rotura > 0.0) { col *= 0.5; alfa = 0.42; brisa = 1.5; }
  col = mix(col, cielo, f * 0.62);
  vec3 iris = 0.5 + 0.5 * cos(6.283 * (r * 1.7 + ruido(p * 1.6 + uT * 0.15) * 0.8 + vec2(p.y, p.x).x * 0.35 + vec3(0.0, 0.33, 0.66)));
  float fino = smoothstep(0.62, 0.98, r) * (vacia ? 0.55 : 0.16) * brisa;
  col += iris * fino * 0.55;
  vec2 d = p / (0.62 + 0.38 * z);
  float v1 = ventana(vec2(d.x * 0.94 + d.y * 0.22, d.y - d.x * 0.24), vec2(-0.50, -0.56), vec2(0.20, 0.145), 0.035);
  float v2 = ventana(vec2(d.x * 0.9 + d.y * 0.3, d.y - d.x * 0.3), vec2(0.62, 0.36), vec2(0.11, 0.07), 0.06);
  float reflejo = v1 * 0.62 + v2 * 0.24 + 0.9 * smoothstep(0.075, 0.02, length(p - vec2(0.36, -0.50)));
  col += reflejo;
  alfa = max(alfa, clamp(reflejo + f * 0.8 + fino, 0.0, 1.0));

  // La rotura: un agujero que crece desde un punto y deja un cordón brillante
  if (rotura > 0.0) {
    vec2 o = vec2(cos(vMas.y), sin(vMas.y)) * 0.82;
    float dist = length(p - o) + 0.16 * (ruido(p * 5.0 + vMas.y * 7.0) - 0.5) + 0.07 * (ruido(p * 13.0) - 0.5);
    float corte = dist - rotura * 2.05;
    float queda = smoothstep(-0.02, 0.03, corte);
    float cordon = smoothstep(0.13, 0.0, corte) * queda;
    col = mix(col, vec3(0.9, 1.0, 1.0), cordon * 0.85);
    alfa = max(alfa, cordon) * queda;
  }
  alfa *= smoothstep(1.0, 1.0 - 2.2 * pix, r);
  return vec4(sale_a(col) * alfa, alfa);
}

vec4 gota() {                        // agua suelta: una lente pequeña
  float r = length(vP);
  if (r > 1.0) return vec4(0);
  float c = cos(vGiro.x), s = sin(vGiro.x);
  vec2 p = mat2(c, s, -s, c) * vP;
  float z = sqrt(1.0 - r * r);
  vec3 col = agua(vSitio - p * vMedio.y * 5.0) * 1.35 * mix(vec3(1.0), vColor.rgb * 1.6, 0.55);
  col += vColor.rgb * 0.30 * smoothstep(-0.2, 1.0, p.y) + 0.10;
  col += luces(vSitio, vec3(p, z)) * 0.8;
  col = mix(col, mix(vec3(0.02, 0.18, 0.32), vec3(0.9, 1.0, 1.0), smoothstep(0.5, -0.9, p.y)), 0.75 * pow(1.0 - z, 2.0));
  col += 1.1 * smoothstep(0.30, 0.10, length(p - vec2(-0.32, -0.38)));
  float a = smoothstep(1.0, 1.0 - 2.5 * fwidth(r), r);
  return vec4(sale_a(col) * a, a);
}

void main() {
  int tipo = int(vGiro.z + 0.5);
  float r = length(vP), op = vGiro.y;
  vec4 c = vec4(0);
  if (tipo == 1) c = bola();
  else if (tipo == 2) c = gota();
  else if (tipo == 0) {              // hoja, pétalo, esquirla: imagen con la luz del momento
    c = casilla(vGiro.w, vP);
    vec3 l = luces(vSitio, vec3(0, 0, 1));
    c.rgb = min(c.rgb * (vColor.rgb + l * 1.3), vec3(c.a));
  } else if (tipo == 3) {            // resplandor
    float k = max(0.0, 1.0 - r);
    k = k * k * (0.55 + 0.45 * k);
    c = vec4(mix(vColor.rgb, vec3(1.0, 0.98, 0.9), 0.6 * smoothstep(0.45, 1.0, k)) * k, k * vMas.x);   // b: cuánto tapa lo de detrás
  } else if (tipo == 4) {            // rayos de sol
    float a = atan(vP.y, vP.x);
    float k = pow(0.5 + 0.5 * cos(a * 12.0), 9.0) + 0.55 * pow(0.5 + 0.5 * cos(a * 12.0 + 3.1416), 26.0);
    k *= smoothstep(1.0, 0.25, r) * smoothstep(0.05, 0.3, r) + 0.0;
    k *= 0.75 + 0.25 * ruido(vec2(a * 6.0, r * 3.0 - uT * 2.0));
    c = vec4(vColor.rgb * k, k * 0.8);
  } else if (tipo == 5) {            // copo: escarcha de seis brazos que crece hasta vGiro.w
    float crece = vGiro.w;
    float a = atan(vP.y, vP.x) + 0.12 * (ruido(vP * 4.0 + vMas.x) - 0.5);
    float g = 1.0472, m = abs(mod(a + g * 0.5, g) - g * 0.5);
    vec2 q = r * vec2(cos(m), sin(m));
    float k = smoothstep(0.030, 0.006, q.y) * step(q.x, 0.95);
    for (int i = 1; i < 6; i++) {
      float x = float(i) * 0.155;
      vec2 b = q - vec2(x, 0.0);
      float l = dot(b, vec2(0.5, 0.866)), w = abs(dot(b, vec2(-0.866, 0.5)));
      k = max(k, smoothstep(0.024, 0.005, w) * step(0.0, l) * step(l, 0.30 * (1.0 - x * 0.75)));
    }
    k *= smoothstep(crece, crece - 0.14, r);
    k = max(k, 0.18 * smoothstep(crece, crece * 0.55, r) * ruido(vP * 22.0));
    c = vec4(vColor.rgb * k, k * 0.45);
  } else if (tipo == 6) {            // chispa con cuatro puntas
    vec2 q = abs(vP);
    float k = 0.030 / (q.x * q.y * 26.0 + 0.030) * smoothstep(1.0, 0.0, r) + 1.2 * smoothstep(0.24, 0.0, r);
    k *= smoothstep(1.0, 0.55, r);
    c = vec4(mix(vColor.rgb, vec3(1), min(1.0, k * 0.5)) * min(k, 1.0), min(k, 1.0) * vMas.x);
  } else if (tipo == 7) {            // aro fino de espuma
    float ancho = vGiro.w, d = abs(r - (1.0 - ancho));
    float k = smoothstep(ancho, 0.0, d) * (0.65 + 0.35 * ruido(vec2(atan(vP.y, vP.x) * 7.0, 1.0)));
    c = vec4(vColor.rgb * k, k * 0.3);
  } else {                           // punto liso de la mira
    float k = smoothstep(1.0, 1.0 - 2.5 * fwidth(r), r);
    c = vec4(vColor.rgb * k, k);
  }
  sale = c * op;
}`;

// Las ondas de choque doblan la imagen, como el agua al pasar un golpe.
const FINAL = `
in vec2 vUV;
out vec4 sale;
uniform sampler2D uEscena;
uniform vec2 uTam;
uniform vec4 uOndas[${ONDAS}];       // x, y, radio, fuerza
void main() {
  vec2 p = vec2(vUV.x, 1.0 - vUV.y) * uTam, q = p;
  float luz = 0.0;
  for (int i = 0; i < ${ONDAS}; i++) {
    if (uOndas[i].w <= 0.0) continue;
    vec2 d = p - uOndas[i].xy;
    float l = length(d) + 0.001, x = (l - uOndas[i].z) / 13.0;
    float k = exp(-x * x) * uOndas[i].w;
    q -= d / l * k * sin(x * 2.2) * 5.0;
    luz += k * 0.10 * x * exp(-x * x * 0.4);
  }
  vec2 uv = vec2(q.x / uTam.x, 1.0 - q.y / uTam.y);
  vec2 abre = (q - p) / uTam * vec2(0.22, -0.22);
  sale = vec4(texture(uEscena, uv + abre).r, texture(uEscena, uv).g, texture(uEscena, uv - abre).b, 1.0);
  sale.rgb += luz;
}`;

// Lista de piezas: la misma para los dos pintores.
export function crearLista() {
  const datos = new Float32Array(MAXIMO * POR_PIEZA);
  let n = 0;
  return {
    datos,
    get cuantas() { return n; },
    vaciar() { n = 0; },
    // o: { w, h, giro, alfa, a, b, c, d, e, color }
    pon(tipo, x, y, w, o = {}) {
      if (n >= MAXIMO) return;
      const i = n++ * POR_PIEZA, k = o.color || BLANCO;
      datos[i] = x; datos[i + 1] = y; datos[i + 2] = w; datos[i + 3] = o.h ?? w;
      datos[i + 4] = o.giro || 0; datos[i + 5] = o.alfa ?? 1; datos[i + 6] = tipo; datos[i + 7] = o.a || 0;
      datos[i + 8] = o.b || 0; datos[i + 9] = o.c || 0; datos[i + 10] = o.d || 0; datos[i + 11] = o.e || 0;
      datos[i + 12] = k[0]; datos[i + 13] = k[1]; datos[i + 14] = k[2];
    },
  };
}
const BLANCO = [1, 1, 1];

export function crearPintorGL(lienzo, ancho, alto) {
  const gl = lienzo.getContext('webgl2', { alpha: false, antialias: false, depth: false });
  if (!gl) return null;
  let P;
  try {
    P = { fondo: programa(gl, PLENO, FONDO), piezas: programa(gl, PIEZAS_V, PIEZAS_P), final: programa(gl, PLENO, FINAL) };
  } catch (e) { console.warn('Burbuja: el sombreador del juego no compila', e.message); return null; }

  const esquinas = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, esquinas);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const conjunto = (instancias) => {
    const v = gl.createVertexArray();
    gl.bindVertexArray(v);
    gl.bindBuffer(gl.ARRAY_BUFFER, esquinas);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    if (instancias) {
      gl.bindBuffer(gl.ARRAY_BUFFER, instancias);
      for (let i = 0; i < 4; i++) {
        gl.enableVertexAttribArray(i + 1);
        gl.vertexAttribPointer(i + 1, 4, gl.FLOAT, false, POR_PIEZA * 4, i * 16);
        gl.vertexAttribDivisor(i + 1, 1);
      }
    }
    return v;
  };
  const memoria = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, memoria);
  gl.bufferData(gl.ARRAY_BUFFER, MAXIMO * POR_PIEZA * 4, gl.DYNAMIC_DRAW);
  const pleno = conjunto(null), piezas = conjunto(memoria);

  const foto = textura(gl, 'img/fondo-juego.webp', { color: [8, 80, 140, 255], mapas: false });
  const trozos = textura(gl, 'img/juego.webp', { premultiplicar: true });
  const lamina = () => ({ marco: gl.createFramebuffer(), t: gl.createTexture() });
  const agua = lamina(), escena = lamina();
  const dimensionar = (l, w, h) => {
    l.w = w; l.h = h;
    gl.bindTexture(gl.TEXTURE_2D, l.t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.bindFramebuffer(gl.FRAMEBUFFER, l.marco);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, l.t, 0);
  };
  const a = (l) => { gl.bindFramebuffer(gl.FRAMEBUFFER, l ? l.marco : null); gl.viewport(0, 0, l ? l.w : lienzo.width, l ? l.h : lienzo.height); };
  const tintes = new Float32Array(TINTES.flat());

  return {
    listo: () => trozos.lista,
    medir(w, h) {
      lienzo.width = w; lienzo.height = h;
      dimensionar(agua, Math.round(w / 2), Math.round(h / 2));
      dimensionar(escena, w, h);
    },
    pintar(lista, t, luces, ondas) {
      if (gl.isContextLost() || !escena.w) return;
      const vl = new Float32Array(LUCES * 4), vc = new Float32Array(LUCES * 3), vo = new Float32Array(ONDAS * 4);
      for (let i = 0; i < LUCES; i++) vl[i * 4 + 3] = 1;
      luces.slice(-LUCES).forEach((l, i) => { vl.set([l.x, l.y, l.fuerza, l.alcance], i * 4); vc.set(l.color, i * 3); });
      ondas.slice(-ONDAS).forEach((o, i) => vo.set([o.x, o.y, o.radio, o.fuerza], i * 4));

      gl.disable(gl.BLEND);
      gl.bindVertexArray(pleno);
      a(agua);
      gl.useProgram(P.fondo.p);
      gl.uniform2f(P.fondo.u.uTam, ancho, alto);
      gl.uniform1f(P.fondo.u.uT, t % 3000);
      gl.uniform4fv(P.fondo.u.uLuces, vl);
      gl.uniform3fv(P.fondo.u.uColores, vc);
      usar(gl, 0, foto, P.fondo.u.uFoto);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      a(escena);
      gl.useProgram(P.final.p);
      const o = P.final.u;
      gl.uniform2f(o.uTam, ancho, alto);
      gl.uniform4fv(o.uOndas, new Float32Array(ONDAS * 4));
      usar(gl, 0, agua.t, o.uEscena);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      const { p, u } = P.piezas;
      gl.useProgram(p);
      gl.uniform2f(u.uTam, ancho, alto);
      gl.uniform1f(u.uT, t % 3000);
      gl.uniform4fv(u.uLuces, vl);
      gl.uniform3fv(u.uColores, vc);
      gl.uniform3fv(u.uTintes, tintes);
      usar(gl, 0, agua.t, u.uAgua);
      usar(gl, 1, trozos, u.uTrozos);
      gl.bindVertexArray(piezas);
      gl.bindBuffer(gl.ARRAY_BUFFER, memoria);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, lista.datos, 0, lista.cuantas * POR_PIEZA);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, lista.cuantas);

      gl.disable(gl.BLEND);
      gl.bindVertexArray(pleno);
      a(null);
      gl.useProgram(P.final.p);
      gl.uniform4fv(o.uOndas, vo);
      usar(gl, 0, escena.t, o.uEscena);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
    soltar() { gl.getExtension('WEBGL_lose_context')?.loseContext(); },
  };
}

// Sin WebGL 2: las mismas piezas con imágenes, sin luces ni ondas.
export function crearPintor2D(lienzo, ancho) {
  const c = lienzo.getContext('2d');
  const imagen = (n) => Object.assign(new Image(), { src: `img/${n}.webp` });
  const bolas = ['azul', 'verde', 'naranja', 'rosa', 'morada', 'blanca'].map((n) => imagen(`bola-${n}`)).concat(imagen('pompa'));
  const trozos = imagen('juego'), foto = imagen('fondo-juego');
  const lista = (im) => im.complete && im.naturalWidth;
  return {
    listo: () => Promise.resolve(),
    medir(w, h) { lienzo.width = w; lienzo.height = h; },
    pintar({ datos, cuantas }) {
      const k = lienzo.width / ancho;
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.globalAlpha = 1;
      if (lista(foto)) c.drawImage(foto, 0, 0, lienzo.width, lienzo.height);
      for (let n = 0; n < cuantas; n++) {
        const d = datos.subarray(n * POR_PIEZA, (n + 1) * POR_PIEZA);
        const [x, y, w, h, giro, alfa, tipo, a, b] = d;
        c.setTransform(k * Math.cos(giro), k * Math.sin(giro), -k * Math.sin(giro), k * Math.cos(giro), x * k, y * k);
        c.globalAlpha = Math.max(0, Math.min(1, alfa));
        if (tipo === TIPO.bola) {
          c.globalAlpha *= 1 - b;
          c.rotate(-giro);
          if (lista(bolas[a])) c.drawImage(bolas[a], -w, -h, w * 2, h * 2);
        } else if (tipo === TIPO.trozo) {
          const s = trozos.naturalWidth / 8;
          if (lista(trozos)) c.drawImage(trozos, (a % 8) * s, Math.floor(a / 8) * s, s, s, -w, -h, w * 2, h * 2);
        } else if (tipo === TIPO.gota || tipo === TIPO.punto) {
          c.fillStyle = tipo === TIPO.gota ? '#bfe9ff' : '#fff';
          c.beginPath(); c.ellipse(0, 0, w, h, 0, 0, Math.PI * 2); c.fill();
        } else if (tipo === TIPO.chispa) {
          c.fillStyle = `rgb(${d[12] * 255},${d[13] * 255},${d[14] * 255})`;
          c.beginPath(); c.arc(0, 0, w * 0.22, 0, Math.PI * 2); c.fill();
        }
      }
    },
    soltar() {},
  };
}
