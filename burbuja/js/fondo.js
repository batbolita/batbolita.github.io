// El decorado: cielo, mar y agua. Es un único sombreador (WebGL) que se dibuja
// a menos resolución que la pantalla. Si no hay WebGL, se pinta un degradado.

const VERTICES = `
attribute vec2 a;
void main() { gl_Position = vec4(a, 0.0, 1.0); }`;

const PIXELES = `
precision highp float;
uniform vec2 uRes;        // tamaño del lienzo en píxeles
uniform float uT;         // tiempo en segundos
uniform float uHorizonte; // altura del horizonte, de 0 (arriba) a 1
uniform float uNivel;     // altura de la superficie del agua
uniform float uGris;      // 1 = isla gris con bruma, 0 = aire limpio
uniform vec2 uSol;        // posición del sol, en alturas de pantalla
uniform float uIsla;      // centro de la isla, en alturas de pantalla

float azar(vec2 p) {
  p = fract(p * vec2(127.13, 311.71));
  p += dot(p, p + 34.45);
  return fract(p.x * p.y);
}
float ruido(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(azar(i), azar(i + vec2(1, 0)), f.x),
             mix(azar(i + vec2(0, 1)), azar(i + vec2(1, 1)), f.x), f.y);
}
// Una forma grande y, encima, bolas cada vez más pequeñas: queda como algodón.
float nubes(vec2 p) {
  float s = 0.62 * ruido(p * 0.9) + 0.22 * ruido(p * 2.1 + 4.0), a = 0.17;
  p *= 2.6;
  for (int i = 0; i < 4; i++) {
    float b = 1.0 - abs(2.0 * ruido(p) - 1.0);
    s += a * (1.0 - b * b);
    p = mat2(1.6, 1.2, -1.2, 1.6) * p + 3.7;
    a *= 0.52;
  }
  return s;
}
// Red de luz: líneas finas donde dos ruidos que se mueven valen lo mismo.
float red(vec2 p, float t) {
  vec2 q = p + 0.35 * vec2(ruido(p * 1.3 + t * 0.3), ruido(p * 1.3 - t * 0.25 + 9.0));
  float a = abs(ruido(q + vec2(t * 0.22, 0.0)) - ruido(q * 1.12 + vec2(5.2, -t * 0.26)));
  float b = abs(ruido(q * 1.7 - vec2(0.0, t * 0.3)) - ruido(q * 1.55 + vec2(t * 0.24, 7.1)));
  return pow(1.0 - a, 9.0) * 0.75 + pow(1.0 - b, 11.0) * 0.45;
}
float ola(float x, float t) {
  return 0.0050 * sin(x * 6.0 + t * 0.9) + 0.0032 * sin(x * 13.0 - t * 1.3)
       + 0.0014 * sin(x * 29.0 + t * 2.0);
}

vec3 cielo(vec2 q, float y) {
  float h = clamp(y / uHorizonte, 0.0, 1.0);
  vec3 c = mix(vec3(0.03, 0.31, 0.76), vec3(0.13, 0.58, 0.95), smoothstep(0.0, 0.55, h));
  c = mix(c, vec3(0.74, 0.95, 1.0), smoothstep(0.35, 1.0, h));

  // Cintas de luz, como una aurora de día.
  for (int i = 0; i < 3; i++) {
    float f = float(i);
    float centro = uHorizonte * (0.34 + 0.13 * f)
      + 0.055 * sin(q.x * (1.7 + f * 0.5) + uT * (0.10 + 0.03 * f) + f * 2.1)
      + 0.020 * sin(q.x * 4.3 - uT * 0.13 + f);
    float d = y - centro;
    float cinta = d < 0.0 ? exp(d * 26.0) : exp(-d * 190.0);
    vec3 tono = i == 0 ? vec3(0.55, 1.0, 0.86) : (i == 1 ? vec3(0.75, 0.95, 1.0) : vec3(0.62, 1.0, 0.62));
    c += tono * cinta * (0.20 - 0.03 * f) * (0.55 + 0.45 * sin(q.x * 2.2 + uT * 0.17 + f * 1.7));
  }

  // Nubes de algodón, iluminadas desde el sol.
  vec2 p = vec2(q.x * 3.1 + uT * 0.010, y * 6.2);
  float corte = 0.70 - 0.13 * smoothstep(0.25, 0.95, h);
  float n = nubes(p);
  float d = smoothstep(corte, corte + 0.105, n);
  if (d > 0.001) {
    float luz = clamp((n - nubes(p + vec2(0.13, -0.24))) * 2.6 + 0.66, 0.0, 1.0);
    vec3 nube = mix(vec3(0.60, 0.80, 0.97), vec3(1.0), luz);
    c = mix(c, nube, d * 0.92);
  }

  // Sol con halo.
  float s = distance(q, uSol);
  c += vec3(1.0, 0.98, 0.86) * (0.0016 / (s * s + 0.0011));
  c += vec3(0.9, 0.97, 1.0) * 0.24 * exp(-s * 3.6);

  // Bruma gris alrededor de la isla sin limpiar.
  float bruma = uGris * smoothstep(0.35, 1.0, h) * exp(-pow((q.x - uIsla) * 1.5, 2.0));
  c = mix(c, vec3(0.70, 0.71, 0.70), bruma * 0.62);
  return c;
}

vec3 mar(vec2 q, float y) {
  float d = clamp((y - uHorizonte) / max(uNivel - uHorizonte, 0.001), 0.0, 1.0);
  vec3 c = mix(vec3(0.55, 0.90, 0.98), vec3(0.05, 0.56, 0.85), pow(d, 0.7));
  float r = ruido(vec2(q.x * 26.0 / (0.25 + d), 9.0 / (0.12 + d) + uT * 0.8));
  c += 0.10 * (r - 0.5);
  float brillo = smoothstep(0.72, 0.95, ruido(vec2(q.x * 60.0 / (0.35 + d), 14.0 / (0.1 + d) - uT * 1.1)));
  c += vec3(1.0) * brillo * (0.14 + 0.75 * exp(-pow((q.x - uSol.x) * 3.2, 2.0)));
  return c;
}

vec3 agua(vec2 q, float y, float nivel) {
  float e = clamp((y - nivel) / (1.0 - nivel), 0.0, 1.0);
  vec3 c = mix(vec3(0.20, 0.86, 0.93), vec3(0.03, 0.55, 0.86), smoothstep(0.0, 0.42, e));
  c = mix(c, vec3(0.01, 0.24, 0.60), smoothstep(0.30, 1.0, e));
  float lado = exp(-pow((q.x - uSol.x) * 0.95, 2.0));
  c += vec3(0.05, 0.22, 0.20) * lado * (1.0 - e);

  // La superficie vista desde abajo, en perspectiva.
  float techo = red(vec2((q.x - uSol.x) * 1.3 / (0.10 + e), 0.75 / (0.07 + e)), uT);
  c += vec3(0.75, 1.0, 0.96) * techo * 0.62 * exp(-e * 11.0);

  // Rayos que entran desde el sol.
  float a = atan(q.x - uSol.x, y - uSol.y + 0.30);
  float rayo = ruido(vec2(a * 15.0, uT * 0.13)) * ruido(vec2(a * 34.0 + 4.0, uT * 0.19));
  c += vec3(0.62, 1.0, 0.95) * smoothstep(0.16, 0.75, rayo) * (0.62 * exp(-e * 1.7)) * (0.35 + 0.65 * lado);

  // Fondo de arena con la red de luz encima.
  float duna = 0.875 + 0.018 * sin(q.x * 3.1 + 0.6) + 0.007 * sin(q.x * 8.0);
  float f = y - duna;
  if (f > -0.03) {
    float z = clamp(f / (1.0 - duna), 0.0, 1.0);
    vec3 arena = mix(vec3(0.20, 0.66, 0.80), vec3(0.83, 0.90, 0.74), pow(z, 0.75));
    arena += 0.05 * (ruido(vec2(q.x * 30.0, z * 26.0 + sin(q.x * 9.0) * 1.5)) - 0.5);
    float luz = red(vec2(q.x * 5.0 / (0.55 + z * 0.55), 3.6 / (0.45 + z * 0.7)), uT * 0.9);
    arena += vec3(0.90, 1.0, 0.86) * luz * (0.16 + 0.34 * z);
    c = mix(c, arena, smoothstep(-0.03, 0.02, f));
  }
  return c;
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  float y = p.y / uRes.y;
  vec2 q = p / uRes.y;
  float nivel = uNivel + ola(q.x, uT);
  float px = 1.5 / uRes.y;

  vec3 c = y < uHorizonte ? cielo(q, y) : mar(q, y);
  c = mix(c, agua(q, y, nivel), smoothstep(nivel - px, nivel + px, y));

  // Menisco: el filo brillante donde el agua toca el cristal.
  float m = y - nivel;
  c += vec3(1.0) * 0.85 * exp(-abs(m) * 520.0);
  c += vec3(0.55, 1.0, 0.95) * 0.30 * exp(-max(m, 0.0) * 60.0) * step(0.0, m);
  c = mix(c, vec3(0.02, 0.36, 0.62), 0.45 * exp(-pow((m - 0.0085) * 260.0, 2.0)));

  // Un velo suave en las esquinas y ruido mínimo para que no haya bandas.
  vec2 v = p / uRes - 0.5;
  c *= 1.0 - 0.32 * smoothstep(0.35, 0.95, length(v * vec2(1.05, 1.15)));
  c += (azar(p + fract(uT)) - 0.5) / 200.0;
  gl_FragColor = vec4(c, 1.0);
}`;

export function crearFondo(lienzo) {
  const gl = lienzo.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
  const u = {};
  const preparar = () => {
    const programa = gl && compilar(gl);
    if (!programa) return false;
    for (const n of ['uRes', 'uT', 'uHorizonte', 'uNivel', 'uGris', 'uSol', 'uIsla']) {
      u[n] = gl.getUniformLocation(programa, n);
    }
    return true;
  };
  if (!preparar()) return fondoSencillo(lienzo, gl);

  let perdido = false;
  lienzo.addEventListener('webglcontextlost', (e) => { e.preventDefault(); perdido = true; });
  lienzo.addEventListener('webglcontextrestored', () => {
    perdido = !preparar();
    gl.viewport(0, 0, lienzo.width, lienzo.height);
  });

  return {
    medir(ancho, alto, escala) {
      lienzo.width = Math.max(1, Math.round(ancho * escala));
      lienzo.height = Math.max(1, Math.round(alto * escala));
      gl.viewport(0, 0, lienzo.width, lienzo.height);
    },
    pintar(t, escena, gris) {
      if (perdido) return;
      gl.uniform2f(u.uRes, lienzo.width, lienzo.height);
      gl.uniform1f(u.uT, t % 3600);
      gl.uniform1f(u.uHorizonte, escena.horizonte / escena.alto);
      gl.uniform1f(u.uNivel, escena.nivel / escena.alto);
      gl.uniform1f(u.uGris, gris);
      gl.uniform2f(u.uSol, escena.sol.x / escena.alto, escena.sol.y / escena.alto);
      gl.uniform1f(u.uIsla, escena.isla.x / escena.alto);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}

function compilar(gl) {
  const programa = gl.createProgram();
  for (const [tipo, texto] of [[gl.VERTEX_SHADER, VERTICES], [gl.FRAGMENT_SHADER, PIXELES]]) {
    const s = gl.createShader(tipo);
    gl.shaderSource(s, texto);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      console.warn('Burbuja: el sombreador no compila', gl.getShaderInfoLog(s));
      return null;
    }
    gl.attachShader(programa, s);
  }
  gl.linkProgram(programa);
  if (!gl.getProgramParameter(programa, gl.LINK_STATUS)) return null;
  gl.useProgram(programa);
  // Un triángulo que tapa toda la pantalla.
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(programa, 'a');
  gl.enableVertexAttribArray(a);
  gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  return programa;
}

// Sin WebGL: cielo, agua y arena con degradados. Se pinta solo al cambiar de tamaño.
function fondoSencillo(lienzo, gl) {
  if (gl) { // este lienzo ya es de WebGL: hace falta otro limpio
    const otro = lienzo.cloneNode();
    lienzo.replaceWith(otro);
    lienzo = otro;
  }
  const c = lienzo.getContext('2d');
  let pendiente = true;
  return {
    medir(ancho, alto) {
      lienzo.width = ancho;
      lienzo.height = alto;
      pendiente = true;
    },
    pintar(t, e) {
      if (!pendiente) return;
      pendiente = false;
      const banda = (y0, y1, colores) => {
        const g = c.createLinearGradient(0, y0, 0, y1);
        colores.forEach((k, i) => g.addColorStop(i / (colores.length - 1), k));
        c.fillStyle = g;
        c.fillRect(0, y0, lienzo.width, y1 - y0 + 1);
      };
      banda(0, e.horizonte, ['#0a55c2', '#2b98f0', '#c4f2ff']);
      banda(e.horizonte, e.nivel, ['#a5e8fa', '#1391d8']);
      banda(e.nivel, e.alto, ['#38dbed', '#0c8edb', '#053f9a', '#0a5aa5']);
      c.fillStyle = '#fff';
      c.fillRect(0, e.nivel - 1, lienzo.width, 2);
    },
  };
}
