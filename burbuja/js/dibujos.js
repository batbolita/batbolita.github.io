// Piezas de dibujo que se usan en varios sitios: peces, pompas, gotas e iconos.
// Todo está hecho con código; no hay imágenes de terceros.

const TAU = Math.PI * 2;

export const ESPECIES = {
  mandarino: {
    nombre: 'Mandarino', largo: 104, alto: 0.27, cola: 'velo',
    lomo: '#e8420c', cuerpo: '#ff8a1c', vientre: '#ffe08a', aleta: '#ff6a1f', dibujo: 'manchas', tinta: '#fff1cf',
  },
  celeste: {
    nombre: 'Celeste', largo: 78, alto: 0.17, cola: 'horquilla',
    lomo: '#0a49b8', cuerpo: '#18a8ff', vientre: '#d8fbff', aleta: '#4fc6ff', dibujo: 'linea', tinta: '#ff4f7b',
  },
  limon: {
    nombre: 'Limón', largo: 88, alto: 0.37, cola: 'abanico',
    lomo: '#f0a800', cuerpo: '#ffd91a', vientre: '#fffbc2', aleta: '#ffc400', dibujo: 'antifaz', tinta: '#1c5fae',
  },
  farolillo: {
    nombre: 'Farolillo', largo: 96, alto: 0.42, cola: 'abanico', velas: 1,
    lomo: '#7d8fd8', cuerpo: '#dfe8ff', vientre: '#ffffff', aleta: '#b9c8ff', dibujo: 'franjas', tinta: '#3b3f9c',
  },
  menta: {
    nombre: 'Menta', largo: 112, alto: 0.24, cola: 'horquilla',
    lomo: '#04855c', cuerpo: '#23d39a', vientre: '#dcffe9', aleta: '#5df0b4', dibujo: 'puntos', tinta: '#eafff4',
  },
  globo: {
    nombre: 'Globo', largo: 92, alto: 0.44, cola: 'corta',
    lomo: '#0c8f9c', cuerpo: '#44d7d2', vientre: '#ffffff', aleta: '#8ff3e6', dibujo: 'puntos', tinta: '#0a6d86',
  },
  cometa: {
    nombre: 'Cometa', largo: 132, alto: 0.2, cola: 'velo',
    lomo: '#d02a6d', cuerpo: '#ff7fae', vientre: '#fff0f5', aleta: '#ff9cc4', dibujo: 'manchas', tinta: '#ffffff',
  },
};

// Media altura del cuerpo en cada punto, del morro (0) a la base de la cola (1).
function perfil(u) {
  return Math.pow(Math.sin(Math.PI * Math.pow(u, 0.66)), 0.72) * (1 - 0.1 * u) + 0.17 * u * u;
}

// Dibuja un pez centrado en (0,0) mirando a la derecha. L es su largo en píxeles.
export function dibujarPez(c, especie, L, fase, aleteo = 1) {
  const e = ESPECIES[especie];
  const H = L * e.alto;
  const N = 14;
  const eje = (u) => Math.sin(fase - u * 2.6) * u * u * L * 0.05 * aleteo;
  const px = (u) => L * (0.42 - 0.8 * u);
  const arriba = (u) => eje(u) - H * perfil(u);
  const abajo = (u) => eje(u) + H * perfil(u) * 0.94;
  const vaiven = Math.sin(fase - 2.8) * aleteo;

  c.save();
  c.lineJoin = 'round';
  c.lineCap = 'round';

  cola(c, e, L, H, px(1), eje(1), vaiven);
  dorsales(c, e, L, H, px, arriba, abajo, vaiven);

  // Cuerpo
  const cuerpo = new Path2D();
  cuerpo.moveTo(px(0), eje(0));
  for (let i = 1; i <= N; i++) cuerpo.lineTo(px(i / N), arriba(i / N));
  for (let i = N; i >= 1; i--) cuerpo.lineTo(px(i / N), abajo(i / N));
  cuerpo.closePath();

  const g = c.createLinearGradient(0, -H, 0, H);
  g.addColorStop(0, e.lomo);
  g.addColorStop(0.42, e.cuerpo);
  g.addColorStop(0.78, e.vientre);
  g.addColorStop(1, e.cuerpo);
  c.fillStyle = g;
  c.fill(cuerpo);
  c.lineWidth = Math.max(1, L * 0.018);
  c.strokeStyle = g;
  c.stroke(cuerpo);

  c.save();
  c.clip(cuerpo);
  dibujoPiel(c, e, L, H, px, eje);

  // Luz del agua por debajo y brillo de caramelo por arriba.
  const luz = c.createRadialGradient(L * 0.05, H * 1.15, 0, L * 0.05, H * 1.15, L * 0.45);
  luz.addColorStop(0, 'rgba(190,255,250,.75)');
  luz.addColorStop(1, 'rgba(190,255,250,0)');
  c.fillStyle = luz;
  c.fillRect(-L, -H * 1.2, L * 2, H * 2.6);

  const brillo = c.createLinearGradient(0, -H, 0, -H * 0.05);
  brillo.addColorStop(0, 'rgba(255,255,255,.85)');
  brillo.addColorStop(1, 'rgba(255,255,255,.08)');
  c.fillStyle = brillo;
  c.beginPath();
  c.ellipse(L * 0.06, -H * 0.53, L * 0.27, H * 0.3, 0.04, 0, TAU);
  c.fill();
  c.restore();

  // Agalla y aleta del costado
  c.strokeStyle = 'rgba(0,30,70,.22)';
  c.lineWidth = Math.max(0.7, L * 0.012);
  c.beginPath();
  c.arc(L * 0.1, H * 0.06, H * 0.5, -0.95, 0.95);
  c.stroke();
  c.save();
  c.translate(L * 0.07, H * 0.3 + eje(0.4));
  c.rotate(0.55 + Math.sin(fase * 0.8) * 0.35 * aleteo);
  c.fillStyle = velo(c, -L * 0.2, 0, e.aleta, 0.95, 0.45);
  c.beginPath();
  c.moveTo(0, -H * 0.09);
  c.quadraticCurveTo(-L * 0.12, -H * 0.36, -L * 0.2, -H * 0.02);
  c.quadraticCurveTo(-L * 0.14, H * 0.32, 0, H * 0.12);
  c.fill();
  c.restore();

  ojo(c, L * 0.255, -H * 0.16, Math.min(L * 0.066, H * 0.3));

  // Boca
  c.strokeStyle = 'rgba(90,20,20,.5)';
  c.lineWidth = Math.max(0.8, L * 0.014);
  c.beginPath();
  c.arc(L * 0.375, H * 0.09, L * 0.034, 0.3, 1.9);
  c.stroke();
  c.restore();
}

function ojo(c, x, y, r) {
  c.fillStyle = '#fff';
  c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
  c.strokeStyle = 'rgba(0,30,70,.25)';
  c.lineWidth = r * 0.14;
  c.stroke();
  c.fillStyle = '#0b1f3d';
  c.beginPath(); c.arc(x + r * 0.16, y, r * 0.68, 0, TAU); c.fill();
  c.fillStyle = '#fff';
  c.beginPath(); c.arc(x + r * 0.36, y - r * 0.28, r * 0.25, 0, TAU); c.fill();
  c.beginPath(); c.arc(x - r * 0.06, y + r * 0.28, r * 0.12, 0, TAU); c.fill();
}

// Degradado que se vuelve transparente, para aletas.
function velo(c, x1, x0, color, dentro, fuera) {
  const g = c.createLinearGradient(x0, 0, x1, 0);
  g.addColorStop(0, conAlfa(color, dentro));
  g.addColorStop(1, conAlfa(color, fuera));
  return g;
}

export function conAlfa(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
}

function cola(c, e, L, H, x, y, vaiven) {
  c.save();
  c.translate(x + L * 0.02, y);
  c.rotate(vaiven * 0.14);
  c.scale(0.86 + 0.14 * vaiven, 1);
  const formas = {
    velo: { l: 0.46, a: 0.36, h: 0.5 },
    horquilla: { l: 0.25, a: 0.21, h: 0.45 },
    abanico: { l: 0.25, a: 0.2, h: 0.92 },
    corta: { l: 0.17, a: 0.14, h: 0.95 },
  };
  const f = formas[e.cola];
  const l = L * f.l, a = L * f.a, b = H * 0.16, ola = vaiven * a * 0.22;
  c.fillStyle = velo(c, -l, 0, e.aleta, 0.98, e.cola === 'velo' ? 0.3 : 0.6);
  const p = new Path2D();
  p.moveTo(0, -b);
  p.bezierCurveTo(-l * 0.3, -b * 1.2, -l * 0.55, -a * 1.1, -l, -a + ola);
  p.bezierCurveTo(-l * 0.92, -a * 0.45, -l * (f.h + 0.04), -a * 0.2, -l * f.h, ola * 0.5);
  p.bezierCurveTo(-l * (f.h + 0.04), a * 0.2, -l * 0.92, a * 0.45, -l, a + ola);
  p.bezierCurveTo(-l * 0.55, a * 1.1, -l * 0.3, b * 1.2, 0, b);
  c.fill(p);
  c.clip(p);
  // Radios de la aleta
  c.strokeStyle = 'rgba(255,255,255,.42)';
  c.lineWidth = Math.max(0.6, L * 0.009);
  for (let i = -3; i <= 3; i++) {
    c.beginPath();
    c.moveTo(0, i * b * 0.25);
    c.quadraticCurveTo(-l * 0.5, i * a * 0.2, -l * 1.05, i * a * 0.36 + ola);
    c.stroke();
  }
  c.restore();
}

function dorsales(c, e, L, H, px, arriba, abajo, vaiven) {
  const alza = e.velas ? H * 1.05 : e.cola === 'velo' ? H * 0.85 : H * 0.5;
  const aleta = (u0, u1, punta, alto, borde, signo) => {
    const g = c.createLinearGradient(0, borde(0.45), 0, borde(0.45) + signo * alto);
    g.addColorStop(0, conAlfa(e.aleta, 0.98));
    g.addColorStop(1, conAlfa(e.aleta, 0.35));
    c.fillStyle = g;
    const p = new Path2D();
    p.moveTo(px(u0), borde(u0) - signo * H * 0.12);
    p.quadraticCurveTo(px((u0 + punta) / 2), borde(u0) + signo * alto * 0.95, px(punta) + vaiven * L * 0.012, borde(0.5) + signo * alto);
    p.quadraticCurveTo(px(punta - 0.08), borde(u1) + signo * alto * 0.25, px(u1), borde(u1) - signo * H * 0.06);
    p.closePath();
    c.fill(p);
    c.save();
    c.clip(p);
    c.strokeStyle = 'rgba(255,255,255,.35)';
    c.lineWidth = Math.max(0.6, L * 0.008);
    for (let i = 1; i < 6; i++) {
      const u = u0 + (u1 - u0) * (i / 6);
      c.beginPath();
      c.moveTo(px(u), borde(u));
      c.lineTo(px(u + (punta - u0) * 0.42), borde(0.5) + signo * alto);
      c.stroke();
    }
    c.restore();
  };
  aleta(0.24, 0.86, e.velas ? 1.02 : 0.86, alza, arriba, -1);
  aleta(0.56, 0.92, e.velas ? 1.05 : 0.98, alza * 0.72, abajo, 1);
  if (e.velas) { // hilos largos bajo el vientre
    c.strokeStyle = conAlfa(e.aleta, 0.85);
    c.lineWidth = L * 0.02;
    c.beginPath();
    c.moveTo(px(0.34), abajo(0.34) - 2);
    c.quadraticCurveTo(px(0.45), H * 1.7, px(0.72) + vaiven * L * 0.03, H * 2.1);
    c.stroke();
  }
}

function dibujoPiel(c, e, L, H, px, eje) {
  c.fillStyle = e.tinta;
  const franja = (u, ancho, alfa) => {
    c.globalAlpha = alfa;
    c.beginPath();
    c.moveTo(px(u) + ancho, -H * 1.1);
    c.quadraticCurveTo(px(u) + ancho * 0.4 - L * 0.03, eje(u), px(u) + ancho, H * 1.1);
    c.lineTo(px(u) - ancho, H * 1.1);
    c.quadraticCurveTo(px(u) - ancho * 1.6 - L * 0.03, eje(u), px(u) - ancho, -H * 1.1);
    c.fill();
    c.globalAlpha = 1;
  };
  if (e.dibujo === 'franjas') {
    franja(0.2, L * 0.022, 0.75);
    franja(0.48, L * 0.038, 0.75);
    franja(0.78, L * 0.034, 0.75);
  } else if (e.dibujo === 'antifaz') {
    franja(0.2, L * 0.05, 0.8);
    franja(0.93, L * 0.03, 0.7);
  } else if (e.dibujo === 'linea') {
    c.globalAlpha = 0.92;
    c.beginPath();
    c.moveTo(px(0.3), H * 0.1);
    c.quadraticCurveTo(px(0.65), H * 0.42 + eje(0.65), px(1.05), eje(1) - H * 0.05);
    c.lineTo(px(1.05), eje(1) + H * 0.32);
    c.quadraticCurveTo(px(0.6), H * 1.05, px(0.3), H * 0.1);
    c.fill();
    c.fillStyle = '#c8ffff';
    c.beginPath();
    c.ellipse(px(0.52), -H * 0.08 + eje(0.5), L * 0.36, H * 0.12, 0, 0, TAU);
    c.fill();
    c.globalAlpha = 1;
  } else if (e.dibujo === 'manchas') {
    c.globalAlpha = 0.82;
    for (const [u, y, r] of [[0.5, -0.75, 0.13], [0.72, 0.1, 0.1], [0.36, 0.75, 0.1], [0.98, -0.1, 0.07]]) {
      c.beginPath();
      c.ellipse(px(u), y * H + eje(u), L * r, L * r * 0.72, 0.3, 0, TAU);
      c.fill();
    }
    c.globalAlpha = 1;
  } else if (e.dibujo === 'puntos') {
    c.globalAlpha = 0.6;
    for (let i = 0; i < 16; i++) {
      const u = 0.34 + (i % 6) * 0.115;
      const y = -0.72 + Math.floor(i / 6) * 0.3 + (i % 2) * 0.13;
      c.beginPath();
      c.arc(px(u), y * H + eje(u), L * (0.021 - 0.002 * (i % 3)), 0, TAU);
      c.fill();
    }
    c.globalAlpha = 1;
  }
}

// ---------- Pompas y gotas ----------

const sello = (lado, pintar) => {
  let hecho = null;
  return () => {
    if (!hecho) {
      hecho = document.createElement('canvas');
      hecho.width = hecho.height = lado;
      pintar(hecho.getContext('2d'), lado);
    }
    return hecho;
  };
};

const selloPompa = sello(160, (c, lado) => {
  const r = lado / 2 - 2;
  c.translate(lado / 2, lado / 2);
  let g = c.createRadialGradient(0, 0, r * 0.45, 0, 0, r);
  g.addColorStop(0, 'rgba(255,255,255,.02)');
  g.addColorStop(0.72, 'rgba(190,245,255,.16)');
  g.addColorStop(0.93, 'rgba(225,255,255,.62)');
  g.addColorStop(1, 'rgba(255,255,255,.95)');
  c.fillStyle = g;
  c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill();
  // Irisado
  c.lineCap = 'round';
  [['rgba(255,140,210,.5)', 0.4, 1.5], ['rgba(255,240,130,.5)', 1.3, 2.3], ['rgba(120,255,190,.5)', 2.1, 3.1]].forEach(([k, a, b]) => {
    c.strokeStyle = k;
    c.lineWidth = r * 0.1;
    c.beginPath(); c.arc(0, 0, r * 0.87, a, b); c.stroke();
  });
  // Reflejos
  c.save();
  c.rotate(-0.7);
  g = c.createLinearGradient(0, -r * 0.88, 0, -r * 0.4);
  g.addColorStop(0, 'rgba(255,255,255,.98)');
  g.addColorStop(1, 'rgba(255,255,255,.1)');
  c.fillStyle = g;
  c.beginPath(); c.ellipse(0, -r * 0.64, r * 0.42, r * 0.21, 0, 0, TAU); c.fill();
  c.restore();
  c.fillStyle = 'rgba(255,255,255,.85)';
  c.beginPath(); c.arc(r * 0.46, r * 0.5, r * 0.08, 0, TAU); c.fill();
});

export function dibujarPompa(c, x, y, r) {
  c.drawImage(selloPompa(), x - r, y - r, r * 2, r * 2);
}

const selloGota = sello(128, (c, lado) => {
  const r = lado * 0.31;
  c.translate(lado / 2, lado * 0.63);
  const p = new Path2D();
  p.moveTo(0, -r * 1.95);
  p.bezierCurveTo(r * 0.25, -r * 1.2, r, -r * 0.75, r, 0);
  p.arc(0, 0, r, 0, Math.PI);
  p.bezierCurveTo(-r, -r * 0.75, -r * 0.25, -r * 1.2, 0, -r * 1.95);
  const g = c.createLinearGradient(0, -r * 1.9, 0, r);
  g.addColorStop(0, '#d9fbff');
  g.addColorStop(0.45, '#2fbcff');
  g.addColorStop(0.75, '#0a6fe0');
  g.addColorStop(1, '#5fe9ff');
  c.fillStyle = g;
  c.fill(p);
  c.strokeStyle = 'rgba(255,255,255,.95)';
  c.lineWidth = r * 0.13;
  c.stroke(p);
  c.fillStyle = 'rgba(255,255,255,.9)';
  c.beginPath(); c.ellipse(-r * 0.42, -r * 0.3, r * 0.18, r * 0.42, 0.35, 0, TAU); c.fill();
});

export function dibujarGota(c, x, y, r) {
  c.drawImage(selloGota(), x - r * 1.6, y - r * 2, r * 3.2, r * 3.2);
}

// Bola de gel con brillo: base de los iconos y de las pompas del juego.
export function dibujarOrbe(c, r, claro, medio, oscuro, contenido) {
  c.save();
  const bola = new Path2D();
  bola.arc(0, 0, r, 0, TAU);
  let g = c.createLinearGradient(0, -r, 0, r);
  g.addColorStop(0, medio);
  g.addColorStop(0.5, oscuro);
  g.addColorStop(1, claro);
  c.fillStyle = g;
  c.fill(bola);
  c.save();
  c.clip(bola);
  g = c.createRadialGradient(0, r * 0.95, 0, 0, r * 0.95, r * 1.15);
  g.addColorStop(0, claro);
  g.addColorStop(1, conAlfa(claro, 0));
  c.fillStyle = g;
  c.fillRect(-r, -r, r * 2, r * 2);
  if (contenido) contenido(c, r);
  g = c.createLinearGradient(0, -r, 0, r * 0.05);
  g.addColorStop(0, 'rgba(255,255,255,.92)');
  g.addColorStop(1, 'rgba(255,255,255,.12)');
  c.fillStyle = g;
  c.beginPath(); c.ellipse(0, -r * 0.5, r * 0.78, r * 0.44, 0, 0, TAU); c.fill();
  c.restore();
  c.strokeStyle = 'rgba(255,255,255,.75)';
  c.lineWidth = r * 0.05;
  c.beginPath(); c.arc(0, 0, r * 0.96, 0, TAU); c.stroke();
  c.restore();
}
