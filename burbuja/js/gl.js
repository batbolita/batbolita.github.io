// Lo mínimo de WebGL 2 y de matrices.

export function programa(gl, vertices, pixeles) {
  const p = gl.createProgram();
  for (const [tipo, texto] of [[gl.VERTEX_SHADER, vertices], [gl.FRAGMENT_SHADER, pixeles]]) {
    const s = gl.createShader(tipo);
    gl.shaderSource(s, `#version 300 es\nprecision highp float;\nprecision highp int;\n${texto}`);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    gl.attachShader(p, s);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const u = {};
  for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
    const nombre = gl.getActiveUniform(p, i).name.replace('[0]', '');
    u[nombre] = gl.getUniformLocation(p, nombre);
  }
  return { p, u };
}

export function textura(gl, lienzo, { pixel = false } = {}) {
  const t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, lienzo);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, pixel ? gl.NEAREST : gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  const n = gl.getExtension('EXT_texture_filter_anisotropic');
  if (n) gl.texParameterf(gl.TEXTURE_2D, n.TEXTURE_MAX_ANISOTROPY_EXT, 4);
  gl.generateMipmap(gl.TEXTURE_2D);
  return t;
}

export function usar(gl, unidad, tex, sitio) {
  gl.activeTexture(gl.TEXTURE0 + unidad);
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.uniform1i(sitio, unidad);
}

export const V = {
  suma: (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k],
  mezcla: (a, b, f) => a.map((v, i) => v + (b[i] - v) * f),
  cruz: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  norma: (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); },
};

// Cámara en `ojo`, mirando hacia `mira`; tan es la tangente de medio ángulo
// vertical y (sx, sy) desplaza la imagen sin girar la cámara.
export function camara(ojo, mira, arriba, tan, aspecto, sx = 0, sy = 0) {
  const z = V.norma(mira.map((v) => -v)), x = V.norma(V.cruz(arriba, z)), y = V.cruz(z, x), n = 0.05, f = 40;
  const d = (a) => -(a[0] * ojo[0] + a[1] * ojo[1] + a[2] * ojo[2]);
  const v = [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, d(x), d(y), d(z), 1];
  const p = [1 / (tan * aspecto), 0, 0, 0, 0, 1 / tan, 0, 0, -sx, -sy, (f + n) / (n - f), -1, 0, 0, (2 * f * n) / (n - f), 0];
  const r = new Float32Array(16);
  for (let c = 0; c < 4; c++) for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) r[c * 4 + i] += p[k * 4 + i] * v[c * 4 + k];
  return r;
}
