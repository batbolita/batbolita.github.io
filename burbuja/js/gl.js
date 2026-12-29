// Utilidades mínimas de WebGL 2 y trozos de sombreador compartidos.

export function programa(gl, vertices, pixeles) {
  const p = gl.createProgram();
  for (const [tipo, texto] of [[gl.VERTEX_SHADER, vertices], [gl.FRAGMENT_SHADER, pixeles]]) {
    const s = gl.createShader(tipo);
    gl.shaderSource(s, `#version 300 es\nprecision highp float;\n${texto}`);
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

// Empieza siendo un píxel del color dado y se cambia por la imagen al llegar.
export function textura(gl, url, { color = [0, 0, 0, 0], repetir = false, mapas = true, premultiplicar = false } = {}) {
  const t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(color));
  t.lista = !url ? Promise.resolve(t) : new Promise((bien) => {
    const im = new Image();
    im.onload = () => {
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, premultiplicar);
      gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      const borde = repetir ? gl.REPEAT : gl.CLAMP_TO_EDGE;
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, borde);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, borde);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mapas ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
      if (mapas) {
        gl.generateMipmap(gl.TEXTURE_2D);
        const nitidez = gl.getExtension('EXT_texture_filter_anisotropic');
        if (nitidez) gl.texParameterf(gl.TEXTURE_2D, nitidez.TEXTURE_MAX_ANISOTROPY_EXT, 4);
      }
      t.ancho = im.naturalWidth;
      t.alto = im.naturalHeight;
      bien(t);
    };
    im.onerror = () => { console.warn('Burbuja: no se ha podido cargar', url); bien(null); };
    im.src = url;
  });
  return t;
}

export function usar(gl, unidad, tex, sitio) {
  gl.activeTexture(gl.TEXTURE0 + unidad);
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.uniform1i(sitio, unidad);
}

export const RUIDO = `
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
// Red de luz que dibuja la superficie del agua sobre lo que hay debajo.
float red(vec2 p, float t) {
  vec2 q = p + 0.35 * vec2(ruido(p * 1.3 + t * 0.3), ruido(p * 1.3 - t * 0.25 + 9.0));
  float a = abs(ruido(q + vec2(t * 0.22, 0.0)) - ruido(q * 1.12 + vec2(5.2, -t * 0.26)));
  float b = abs(ruido(q * 1.7 - vec2(0.0, t * 0.3)) - ruido(q * 1.55 + vec2(t * 0.24, 7.1)));
  return pow(1.0 - a, 9.0) * 0.75 + pow(1.0 - b, 11.0) * 0.45;
}
// Curva de película: evita que los blancos se quemen de golpe.
vec3 pelicula(vec3 x) {
  return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
}`;
