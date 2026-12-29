// Peces en 3D. La malla se dobla en el sombreador al nadar y la luz le llega
// desde la superficie: sol, red de luz, cielo filtrado y rebote de la arena.

import { programa, textura, usar, RUIDO } from './gl.js';

const VERTICES = `
layout(location=0) in vec3 aP;
layout(location=1) in vec3 aN;
layout(location=2) in vec2 aUV;
layout(location=3) in vec4 aM;   // material, flexión, retraso, lado
uniform vec2 uRes, uPos;
uniform float uLargo, uFase, uFuerza, uGiro, uInclina, uCurva, uFondo;
out vec3 vP, vN;
out vec2 vUV, vPantalla;
flat out float vMat;
void main() {
  vec3 p = aP * 2.0, n = aN;      // guardada en ±2
  float mat = floor(aM.x + 0.5), flex = aM.y / 128.0, retraso = aM.z / 128.0, lado = aM.w - 1.0;
  float s = 0.5 - p.x;

  // Onda que recorre el cuerpo: casi nada en la cabeza, mucha en la cola
  float amp = uFuerza * (0.010 + 0.085 * s * s);
  float ang = uFase - s * 3.4;
  float dz = amp * sin(ang) + uCurva * (s - 0.25) * (s - 0.25) * sign(s - 0.25);
  float pend = uFuerza * 0.17 * s * sin(ang) - 3.4 * amp * cos(ang) + 2.0 * uCurva * abs(s - 0.25);
  if (mat == 1.0) {               // aletas: van con retraso y se pliegan
    dz += flex * flex * 0.17 * sin(ang - retraso * 2.0 - flex * 2.6) * (0.35 + 0.65 * uFuerza);
    dz += flex * 0.018 * sin(uFase * 0.7 + p.y * 26.0 + p.x * 17.0);
    p.y += flex * flex * 0.03 * sin(uFase * 0.5 + retraso * 7.0);
  } else if (mat == 3.0) {        // pectorales: reman
    float remo = sin(uFase * 0.62 + lado * 0.5);
    dz += lado * flex * flex * 0.07 * remo;
    p.x += flex * flex * 0.05 * remo;
    p.y += flex * flex * 0.045 * cos(uFase * 0.62);
  }
  p.z += dz;
  n.x += n.z * pend;

  float ci = cos(uInclina), si = sin(uInclina);
  p.xy = mat2(ci, si, -si, ci) * p.xy;
  n.xy = mat2(ci, si, -si, ci) * n.xy;
  float cg = cos(uGiro), sg = sin(uGiro);
  p.xz = mat2(cg, -sg, sg, cg) * p.xz;
  n.xz = mat2(cg, -sg, sg, cg) * n.xz;

  float persp = 1.0 / (1.0 - p.z * 0.28);
  vec2 q = uPos + vec2(p.x, -p.y) * uLargo * persp;
  vP = p; vN = n; vUV = aUV; vMat = mat; vPantalla = q;
  gl_Position = vec4(q / uRes * vec2(2.0, -2.0) + vec2(-1.0, 1.0), uFondo - p.z * 0.03, 1.0);
}`;

const PIXELES = `
in vec3 vP, vN;
in vec2 vUV, vPantalla;
flat in float vMat;
uniform sampler2D uPiel, uDatos;
uniform vec2 uRes, uSol;
uniform vec3 uIris, uAgua;
uniform float uT, uNiebla, uHondo, uAleta;
out vec4 sale;
${RUIDO}
vec3 entorno(vec3 d) {           // lo que un pez refleja: ventana de luz arriba, azul al lado, arena abajo
  vec3 c = mix(vec3(0.03, 0.22, 0.36), vec3(0.10, 0.46, 0.62), smoothstep(-0.5, 0.35, d.y));
  c = mix(c, vec3(1.00, 1.35, 1.35), smoothstep(0.42, 0.95, d.y));
  return mix(c, vec3(0.30, 0.42, 0.38), smoothstep(-0.35, -0.9, d.y));
}
float brillo(vec3 n, vec3 l, float a) {
  vec3 h = normalize(l + vec3(0, 0, 1));
  float nh = max(dot(n, h), 0.0), d = nh * nh * (a * a - 1.0) + 1.0;
  return a * a / (3.1416 * d * d) * max(dot(n, l), 0.0);
}
vec3 abultar(vec3 n, float fuerza) {
  vec3 dx = dFdx(vP), dy = dFdy(vP);
  float h = texture(uDatos, vec2(vUV.x, vUV.y * 2.0)).r;
  float hx = texture(uDatos, vec2(vUV.x, vUV.y * 2.0) + dFdx(vec2(vUV.x, vUV.y * 2.0))).r - h;
  float hy = texture(uDatos, vec2(vUV.x, vUV.y * 2.0) + dFdy(vec2(vUV.x, vUV.y * 2.0))).r - h;
  vec3 r1 = cross(dy, n), r2 = cross(n, dx);
  float det = dot(dx, r1);
  vec3 g = sign(det) * (hx * r1 + hy * r2) * fuerza;
  return normalize(abs(det) * n - g);
}
void main() {
  vec3 n = normalize(vN);
  vec3 l = normalize(vec3((uSol.x - vPantalla.x) / uRes.y * 0.7, 1.0, 0.55));
  vec3 sol = vec3(1.95, 1.86, 1.62) * mix(1.0, 0.45, uHondo);
  vec3 cielo = vec3(0.70, 0.88, 0.92), medio = vec3(0.36, 0.46, 0.52), suelo = vec3(0.34, 0.37, 0.32);
  vec2 k = vPantalla / uRes.y;
  float caustica = red(vec2(k.x * 7.0 + vP.z * 1.4, k.y * 2.6 - vP.z * 2.0), uT) * mix(1.6, 0.7, uHondo);
  vec3 c;
  float alfa = 1.0;

  if (vMat == 2.0) {             // ojo
    vec2 q = vUV * 2.0 - 1.0;
    float r = length(q), a = atan(q.y, q.x);
    float fibras = 0.72 + 0.5 * ruido(vec2(a * 9.0, r * 3.0)) * ruido(vec2(a * 23.0, 2.0));
    vec3 iris = uIris * fibras * mix(1.25, 0.55, smoothstep(0.42, 0.80, r));
    iris = mix(iris, uIris * 1.5, 0.6 * exp(-pow((r - 0.44) * 18.0, 2.0)));
    c = mix(vec3(0.006, 0.008, 0.012), iris, smoothstep(0.385, 0.415, r));
    c = mix(c, vec3(0.03, 0.03, 0.035), smoothstep(0.74, 0.86, r));
    c *= (mix(medio, cielo, n.y * 0.5 + 0.5) + sol * 0.45 * max(dot(n, l), 0.0));
    float f = 0.03 + 0.6 * pow(1.0 - max(n.z, 0.0), 4.0);
    c += entorno(reflect(vec3(0, 0, -1), n)) * f + sol * brillo(n, l, 0.10) * 0.10;
  } else if (vMat == 0.0) {      // cuerpo
    vec4 piel = texture(uPiel, vUV);
    vec3 d = texture(uDatos, vec2(vUV.x, vUV.y * 2.0)).rgb;
    if (vUV.x > 0.985 - 0.045 * sin(vUV.y * 6.335) * (0.7 + 0.3 * abs(sin(vUV.y * 95.0)))) discard;
    vec3 base = pow(piel.rgb, vec3(2.2));
    vec3 lisa = n;
    // Con el pez pequeño cada escama ocupa menos de un píxel: el relieve se suaviza para que no haga ruido
    float paso = length(vec2(dFdx(vUV.x), dFdy(vUV.x)));
    n = abultar(n, 0.030 * mix(1.0, 0.16, smoothstep(0.0011, 0.0042, paso)));
    float nl = dot(n, l);
    float abajo = 0.45 + 0.55 * smoothstep(-0.9, 0.3, lisa.y);
    vec3 luz = mix(mix(suelo, medio, smoothstep(-1.0, 0.0, n.y)), cielo, smoothstep(0.0, 1.0, n.y)) * abajo;
    luz += sol * max(0.0, (nl + 0.25) / 1.25) * (0.42 + caustica);
    c = base * luz;
    c += base * vec3(1.0, 0.5, 0.35) * 0.12 * pow(1.0 - abs(lisa.z), 2.0);         // algo de luz atraviesa el borde
    float plata = d.g, f = pow(1.0 - max(n.z, 0.0), 5.0);
    vec3 r = reflect(vec3(0, 0, -1), n);
    vec3 iris = 0.5 + 0.5 * cos(6.283 * (dot(n, vec3(0.3, 0.9, 0.3)) * 1.1 + vec3(0.0, 0.33, 0.62)));
    vec3 f0 = mix(vec3(0.045), mix(base, vec3(0.75), 0.35) * mix(vec3(1.0), 0.65 + 0.7 * iris, 0.35), plata * 0.42);
    c = mix(c, c * 0.8, plata * 0.5);
    c += entorno(r) * (f0 + (1.0 - f0) * f * 0.55) * mix(0.45, 0.85, plata);
    c += sol * f0 * brillo(n, l, mix(0.42, 0.30, plata)) * (0.5 + caustica) * 1.1;
    c += sol * 0.035 * brillo(lisa, l, 0.16);                                     // mucosa: brillo fino y continuo
    c *= d.b;
  } else {                       // aletas: la luz las atraviesa
    vec4 piel = texture(uPiel, vUV);
    if (piel.a < 0.01) discard;
    vec3 base = pow(piel.rgb, vec3(1.9));
    if (n.z < 0.0) n = -n;
    float nl = abs(dot(n, l));
    c = base * (mix(medio, cielo, 0.6) * 1.05 + sol * (0.30 + 0.45 * nl) * (0.45 + caustica));
    c += entorno(reflect(vec3(0, 0, -1), n)) * 0.05 + sol * brillo(n, l, 0.30) * 0.03;
    alfa = clamp(piel.a * uAleta, 0.0, 1.0);
  }
  c = mix(vec3(dot(c, vec3(0.2126, 0.7152, 0.0722))), c, 1.18);
  c = mix(max(c, 0.0), uAgua, uNiebla);
  sale = vec4(pow(pelicula(c * 0.98), vec3(1.0 / 2.2)) * alfa, alfa);
}`;

const IRIS = {
  mandarino: [0.75, 0.42, 0.10], celeste: [0.18, 0.62, 0.80], limon: [0.16, 0.11, 0.08], farolillo: [0.72, 0.20, 0.06],
  menta: [0.30, 0.62, 0.58], globo: [0.55, 0.50, 0.16], cometa: [0.55, 0.40, 0.22],
};

export function crearPeces3d(gl) {
  const { p, u } = programa(gl, VERTICES, PIXELES);
  const modelos = {};

  function cargar(especie) {
    if (modelos[especie]) return modelos[especie];
    const m = modelos[especie] = { listo: false };
    const piel = textura(gl, `peces/${especie}-piel.webp`);
    const datos = textura(gl, `peces/${especie}-datos.webp`);
    const malla = fetch(`peces/${especie}.bin`).then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); });
    m.promesa = Promise.all([malla, piel.lista, datos.lista]).then(([b, x, y]) => {
      if (!x || !y) return;
      const [n, opacos, total] = new Uint32Array(b, 0, 3);
      m.vao = gl.createVertexArray();
      gl.bindVertexArray(m.vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Uint8Array(b, 12, n * 20), gl.STATIC_DRAW);
      for (let i = 0; i < 4; i++) gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(0, 3, gl.SHORT, true, 20, 0);
      gl.vertexAttribPointer(1, 3, gl.BYTE, true, 20, 8);
      gl.vertexAttribPointer(2, 2, gl.UNSIGNED_SHORT, true, 20, 12);
      gl.vertexAttribPointer(3, 4, gl.UNSIGNED_BYTE, false, 20, 16);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(b, 12 + n * 20, total), gl.STATIC_DRAW);
      gl.bindVertexArray(null);
      Object.assign(m, { piel, datos, opacos, total, listo: true });
    }).catch((e) => console.warn('Burbuja: falta el pez', especie, e));
    return m;
  }

  return {
    cargar,
    // peces: [{ especie, x, y, largo, fase, fuerza, giro, inclina, curva, niebla, hondo }], de lejos a cerca
    pintar(peces, { ancho, alto, sol, t, agua = [0.02, 0.30, 0.50] }) {
      gl.useProgram(p);
      gl.uniform2f(u.uRes, ancho, alto);
      gl.uniform2f(u.uSol, sol.x, sol.y);
      gl.uniform1f(u.uT, t);
      gl.uniform3fv(u.uAgua, agua);
      gl.enable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      peces.forEach((z, i) => {
        const m = cargar(z.especie);
        if (!m.listo) return;
        gl.uniform2f(u.uPos, z.x, z.y);
        gl.uniform1f(u.uLargo, z.largo);
        gl.uniform1f(u.uFase, z.fase);
        gl.uniform1f(u.uFuerza, z.fuerza);
        gl.uniform1f(u.uGiro, z.giro);
        gl.uniform1f(u.uInclina, z.inclina);
        gl.uniform1f(u.uCurva, z.curva || 0);
        gl.uniform1f(u.uNiebla, z.niebla || 0);
        gl.uniform1f(u.uHondo, z.hondo || 0);
        gl.uniform1f(u.uFondo, 0.9 - (i % 24) * 0.075);
        gl.uniform1f(u.uAleta, 1.3);
        gl.uniform3fv(u.uIris, IRIS[z.especie]);
        usar(gl, 0, m.piel, u.uPiel);
        usar(gl, 1, m.datos, u.uDatos);
        gl.bindVertexArray(m.vao);
        gl.depthMask(true);
        gl.drawElements(gl.TRIANGLES, m.opacos, gl.UNSIGNED_SHORT, 0);
        gl.depthMask(false);
        gl.drawElements(gl.TRIANGLES, m.total - m.opacos, gl.UNSIGNED_SHORT, m.opacos * 2);
      });
      gl.depthMask(true);
      gl.bindVertexArray(null);
      gl.disable(gl.DEPTH_TEST);
    },
  };
}
