// La isla: gris al principio, verde a medida que se riega.
// Lo que está quieto se guarda en un lienzo aparte y solo se repinta si cambia.

import { conAlfa } from './dibujos.js';

const TAU = Math.PI * 2;

// Lo que va apareciendo, según las gotas que han caído en la isla.
export const HITOS = [
  { gotas: 4, id: 'hierba', texto: 'La primera hierba' },
  { gotas: 14, id: 'prado', texto: 'Todo el prado' },
  { gotas: 24, id: 'flores', texto: 'Flores' },
  { gotas: 36, id: 'pez-farolillo', pez: 'farolillo', texto: 'Un pez farolillo' },
  { gotas: 50, id: 'arboles', texto: 'Los primeros árboles' },
  { gotas: 72, id: 'molino', texto: 'Un molino de viento' },
  { gotas: 98, id: 'pez-menta', pez: 'menta', texto: 'Un pez menta' },
  { gotas: 128, id: 'bosque', texto: 'Un bosque' },
  { gotas: 165, id: 'paneles', texto: 'Paneles solares' },
  { gotas: 205, id: 'pez-globo', pez: 'globo', texto: 'Un pez globo' },
  { gotas: 255, id: 'molinos', texto: 'Dos molinos más' },
  { gotas: 315, id: 'delfines', texto: 'Delfines' },
  { gotas: 385, id: 'pez-cometa', pez: 'cometa', texto: 'Un pez cometa' },
  { gotas: 465, id: 'globos', texto: 'Globos en el cielo' },
  { gotas: 560, id: 'arcoiris', texto: 'El arcoíris' },
];

export const gotasDe = (id) => HITOS.find((h) => h.id === id).gotas;

const suave = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const mezcla = (a, b, t) => {
  const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [p(a), p(b)];
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('');
};
// Azar repetible: la isla es siempre la misma.
const azar = (n) => {
  const s = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return s - Math.floor(s);
};

// Relieve. Coordenadas propias: x de -50 a 50, altura en las mismas unidades.
const borde = (x) => Math.sqrt(Math.max(0, 1 - (x / 50) ** 2));
const campana = (x, c, a) => Math.exp(-(((x - c) / a) ** 2));
const CAPAS = [
  { alto: (x) => (15.5 * campana(x, -15, 14) + 12 * campana(x, 17, 13)) * borde(x), desde: 9, hasta: 26, verdes: ['#c6f25a', '#4fc02c', '#1c8c38'] },
  { alto: (x) => (9.5 * campana(x, 3, 17) + 6 * campana(x, -33, 10) + 5 * campana(x, 36, 9)) * borde(x), desde: 4, hasta: 16, verdes: ['#d2f74f', '#5dcb22', '#18912c'] },
  { alto: (x) => (4.6 + 1.3 * Math.sin(x * 0.13 + 1)) * Math.sqrt(borde(x)) * borde(x), desde: 1, hasta: 8, verdes: ['#e0fb62', '#74d626', '#25a02c'] },
];
const GRISES = ['#c9c5ba', '#a29d92', '#77736c'];

const ARBOLES = [ // capa, x, tamaño, hito
  [0, -22, 3.6, 'arboles'], [0, -9, 3.2, 'arboles'], [1, -31, 3.5, 'arboles'], [1, 33, 3.6, 'arboles'],
  [0, -26.5, 3, 'bosque'], [0, -17.5, 3.1, 'bosque'], [0, 9, 3.1, 'bosque'], [0, 13.5, 3.4, 'bosque'], [0, 27, 3, 'bosque'],
  [1, -36.5, 3, 'bosque'], [1, 38, 2.8, 'bosque'], [1, 12, 3.6, 'bosque'], [2, -41, 2.6, 'bosque'], [2, 28, 3.1, 'bosque'],
];
const MOLINOS = [[-15, 16.5, 'molino'], [19, 14, 'molinos'], [2, 13, 'molinos']];
const PANELES = [[-14, 0], [-7, 0.2], [0, 0]];

export function crearIsla() {
  const lienzo = document.createElement('canvas');
  let clave = '';

  return {
    // (x, base) es el centro de la orilla; ancho, el de la isla; gotas, las regadas.
    // nacidos: { hito: segundos desde que apareció } para la animación de brotar.
    pintar(c, x, base, ancho, gotas, t, nacidos = {}, quieta = false) {
      const u = ancho / 100;
      const escala = Math.min(2, c.getTransform().a || 1);
      const brote = (id) => {
        if (gotas < gotasDe(id)) return 0;
        const s = nacidos[id];
        if (s === undefined || quieta) return 1;
        const k = Math.min(1, s / 0.9);
        return k === 1 ? 1 : 1 - Math.cos(k * 9) * Math.exp(-k * 5);
      };
      const brotando = Object.values(nacidos).some((s) => s < 1);
      const nueva = [ancho, escala, Math.min(560, Math.floor(gotas * 2)), brotando ? t : 0].join();
      const alto = 34;
      if (nueva !== clave) {
        clave = nueva;
        lienzo.width = Math.ceil(108 * u * escala);
        lienzo.height = Math.ceil(alto * u * escala);
        const k = lienzo.getContext('2d');
        k.setTransform(u * escala, 0, 0, u * escala, 54 * u * escala, (alto - 3) * u * escala);
        terreno(k, gotas, brote);
      }

      if (brote('arcoiris')) arcoiris(c, x, base, u, brote('arcoiris'));

      // Reflejo en el mar
      c.save();
      c.globalAlpha = 0.34;
      c.translate(x, base);
      c.scale(1, -0.42);
      c.drawImage(lienzo, -54 * u, -(alto - 3) * u, 108 * u, alto * u);
      c.restore();

      for (const [mx, h, id] of MOLINOS) {
        const b = brote(id);
        if (b) molino(c, x + mx * u, base - (CAPAS[0].alto(mx) - 0.6) * u, h * u * b, t * (0.9 + 0.13 * h / 10) + mx);
      }
      c.drawImage(lienzo, x - 54 * u, base - (alto - 3) * u, 108 * u, alto * u);

      bruma(c, x, base, u, 1 - suave(4, 60, gotas), t);
      if (brote('globos')) globos(c, x, base, u, t, brote('globos'));
    },
  };
}

function terreno(c, gotas, brote) {
  // Playa
  let g = c.createLinearGradient(0, -1.5, 0, 2);
  const arena = suave(0, 30, gotas);
  g.addColorStop(0, mezcla('#bdb8ac', '#fff3c4', arena));
  g.addColorStop(1, mezcla('#8d897f', '#e5c87c', arena));
  c.fillStyle = g;
  c.beginPath(); c.ellipse(0, 0, 50.5, 1.9, 0, 0, TAU); c.fill();

  CAPAS.forEach((capa, i) => {
    const v = suave(capa.desde, capa.hasta, gotas);
    const [luz, medio, sombra] = capa.verdes.map((k, j) => mezcla(GRISES[j], k, v));
    const p = new Path2D();
    p.moveTo(-50, 0);
    for (let x = -50; x <= 50; x++) p.lineTo(x, -capa.alto(x));
    p.lineTo(50, 0.4);
    p.quadraticCurveTo(0, 2.4, -50, 0.4);
    p.closePath();

    if (i < 2) arboles(c, i, gotas, brote, capa);

    const cima = [16, 10, 6][i];
    g = c.createLinearGradient(0, -cima, 0, 1);
    g.addColorStop(0, luz);
    g.addColorStop(0.45, medio);
    g.addColorStop(1, sombra);
    c.fillStyle = g;
    c.fill(p);

    c.save();
    c.clip(p);
    // Surcos curvos de prado bien segado
    for (let k = -7; k < 8; k++) {
      c.strokeStyle = k % 2 ? conAlfa(luz, 0.2 + 0.12 * v) : conAlfa(sombra, 0.12);
      c.lineWidth = 1.7;
      c.beginPath();
      c.moveTo(k * 7 + i * 3 - 6, 3);
      c.quadraticCurveTo(k * 5.4 + 4, -cima * 0.5, k * 4.2 + 14 - i * 4, -cima - 4);
      c.stroke();
    }
    // Sol en la ladera derecha, sombra en la izquierda
    for (const [sx, r, k] of [[[-9, 9, 26][i], 13, 'rgba(255,255,190,.55)'], [[-31, -20, -34][i], 16, 'rgba(0,60,70,.24)']]) {
      const s = c.createRadialGradient(sx, -capa.alto(sx) * 0.9, 0, sx, -capa.alto(sx) * 0.9, r);
      s.addColorStop(0, k);
      s.addColorStop(1, k.replace(/[\d.]+\)$/, '0)'));
      c.fillStyle = s;
      c.fillRect(-50, -20, 100, 24);
    }
    c.restore();

    // Filo de luz en la cresta
    c.strokeStyle = conAlfa(mezcla('#e2dfd6', '#f6ffb0', v), 0.85);
    c.lineWidth = 0.22;
    c.beginPath();
    for (let x = -48; x <= 48; x++) c.lineTo(x, -capa.alto(x));
    c.stroke();

    if (i === 1) paneles(c, brote('paneles'));
    if (i > 0) flores(c, i, capa, brote('flores'));
  });
  hierba(c, suave(2, 10, gotas));
  arboles(c, 2, gotas, brote, CAPAS[2]);
}

function hierba(c, v) {
  if (!v) return;
  c.lineWidth = 0.16;
  c.lineCap = 'round';
  for (let i = 0; i < 260 * v; i++) {
    const x = -46 + 92 * azar(i);
    const y = -CAPAS[2].alto(x) * (0.25 + 0.75 * azar(i + 500));
    c.strokeStyle = i % 3 ? 'rgba(236,255,130,.75)' : 'rgba(20,130,40,.6)';
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(x + 0.1, y - 0.6, x + 0.5 * (azar(i + 90) - 0.3), y - 0.7 - 0.6 * azar(i + 9));
    c.stroke();
  }
}

function flores(c, i, capa, b) {
  if (!b) return;
  const tonos = ['#ffffff', '#ffe23d', '#ff7eb6', '#ffffff', '#8fd8ff'];
  for (let n = 0; n < 60; n++) {
    const x = -45 + 90 * azar(n + i * 200);
    const y = -capa.alto(x) * (0.15 + 0.8 * azar(n + 70 + i * 200));
    const r = (0.2 + 0.18 * azar(n + 40)) * b * (i === 2 ? 1.35 : 0.9);
    c.fillStyle = tonos[n % tonos.length];
    for (let k = 0; k < 5; k++) {
      c.beginPath();
      c.arc(x + Math.cos(k * TAU / 5) * r * 0.75, y + Math.sin(k * TAU / 5) * r * 0.6, r * 0.55, 0, TAU);
      c.fill();
    }
    c.fillStyle = '#ffb400';
    c.beginPath(); c.arc(x, y, r * 0.42, 0, TAU); c.fill();
  }
}

function arboles(c, capa, gotas, brote, relieve) {
  for (const [k, x, tam, id] of ARBOLES) {
    if (k !== capa) continue;
    const b = brote(id);
    const y = -relieve.alto(x) + 0.5;
    if (b) arbol(c, x, y, tam * b, x);
    else if (id === 'arboles') tocon(c, x, y, tam * 0.62);
  }
}

function arbol(c, x, y, s, semilla) {
  c.save();
  c.translate(x, y);
  c.scale(s / 3, s / 3);
  let g = c.createLinearGradient(-0.4, 0, 0.5, 0);
  g.addColorStop(0, '#6d4424');
  g.addColorStop(1, '#c08a4e');
  c.fillStyle = g;
  c.beginPath();
  c.moveTo(-0.45, 0.2); c.quadraticCurveTo(-0.2, -1.4, -0.25, -3); c.lineTo(0.3, -3); c.quadraticCurveTo(0.25, -1.4, 0.55, 0.2);
  c.fill();
  const tono = azar(semilla + 3) > 0.5 ? ['#dcff6a', '#58c81e', '#0f7a2a'] : ['#b9ff8e', '#2fb648', '#066a3c'];
  for (const [bx, by, r] of [[-1.25, -3.2, 1.5], [1.35, -3.3, 1.45], [0, -4.6, 1.85], [0.1, -3, 1.4]]) {
    g = c.createRadialGradient(bx + r * 0.35, by - r * 0.5, r * 0.05, bx, by, r);
    g.addColorStop(0, tono[0]);
    g.addColorStop(0.5, tono[1]);
    g.addColorStop(1, tono[2]);
    c.fillStyle = g;
    c.beginPath(); c.arc(bx, by, r, 0, TAU); c.fill();
  }
  c.fillStyle = 'rgba(255,255,255,.55)';
  c.beginPath(); c.ellipse(0.45, -5.6, 0.8, 0.38, 0.35, 0, TAU); c.fill();
  c.restore();
}

function tocon(c, x, y, s) {
  c.strokeStyle = '#6b665e';
  c.lineCap = 'round';
  const rama = (x0, y0, a, l, g) => {
    const x1 = x0 + Math.cos(a) * l, y1 = y0 + Math.sin(a) * l;
    c.lineWidth = g;
    c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
    if (g > 0.13) { rama(x1, y1, a - 0.5, l * 0.6, g * 0.6); rama(x1, y1, a + 0.45, l * 0.55, g * 0.6); }
  };
  rama(x, y, -Math.PI / 2 + 0.08, s, 0.42);
}

function paneles(c, b) {
  if (!b) return;
  for (const [x, dy] of PANELES) {
    const y = -CAPAS[1].alto(x) * 0.62 + dy;
    c.save();
    c.translate(x, y);
    c.scale(b, b);
    c.strokeStyle = '#eef6fa';
    c.lineWidth = 0.28;
    c.beginPath(); c.moveTo(1, 0); c.lineTo(1, 1.5); c.moveTo(4.4, 0); c.lineTo(4.4, 1.5); c.stroke();
    const p = new Path2D('M0 .5 L5 .5 L6.1 -2.5 L1.1 -2.5 Z');
    const g = c.createLinearGradient(0, 0.5, 4, -3);
    g.addColorStop(0, '#0a2f86');
    g.addColorStop(0.55, '#1f7de0');
    g.addColorStop(0.6, '#8fe0ff');
    g.addColorStop(1, '#2b8cec');
    c.fillStyle = g;
    c.fill(p);
    c.lineWidth = 0.08;
    c.strokeStyle = 'rgba(220,245,255,.8)';
    c.beginPath();
    for (let i = 1; i < 5; i++) { c.moveTo(i, 0.5); c.lineTo(i + 1.1, -2.5); }
    c.moveTo(0.37, -0.5); c.lineTo(5.37, -0.5);
    c.moveTo(0.73, -1.5); c.lineTo(5.73, -1.5);
    c.stroke();
    c.lineWidth = 0.2;
    c.strokeStyle = '#f4fbff';
    c.stroke(p);
    c.restore();
  }
}

function molino(c, x, y, h, giro) {
  const g = c.createLinearGradient(x - h * 0.03, 0, x + h * 0.03, 0);
  g.addColorStop(0, '#b9d3e2');
  g.addColorStop(0.55, '#ffffff');
  g.addColorStop(1, '#dcebf3');
  c.fillStyle = g;
  c.beginPath();
  c.moveTo(x - h * 0.026, y); c.lineTo(x - h * 0.012, y - h); c.lineTo(x + h * 0.012, y - h); c.lineTo(x + h * 0.026, y);
  c.fill();
  c.save();
  c.translate(x, y - h);
  c.rotate(giro);
  for (let i = 0; i < 3; i++) {
    c.rotate(TAU / 3);
    c.fillStyle = '#fbfeff';
    c.strokeStyle = 'rgba(70,120,160,.35)';
    c.lineWidth = Math.max(0.4, h * 0.004);
    c.beginPath();
    c.moveTo(0, -h * 0.012);
    c.quadraticCurveTo(h * 0.14, -h * 0.052, h * 0.52, 0);
    c.quadraticCurveTo(h * 0.15, h * 0.014, 0, h * 0.012);
    c.fill();
    c.stroke();
  }
  c.fillStyle = '#e6f2f8';
  c.beginPath(); c.arc(0, 0, h * 0.026, 0, TAU); c.fill();
  c.restore();
}

function bruma(c, x, base, u, fuerza, t) {
  if (fuerza <= 0.01) return;
  for (let i = 0; i < 7; i++) {
    const bx = x + (-38 + i * 12.5 + 3 * Math.sin(t * 0.12 + i * 1.7)) * u;
    const by = base - (9 + 7 * azar(i + 3) + Math.sin(t * 0.2 + i)) * u;
    const r = (9 + 5 * azar(i + 8)) * u;
    const g = c.createRadialGradient(bx, by, 0, bx, by, r);
    g.addColorStop(0, `rgba(158,156,150,${0.42 * fuerza})`);
    g.addColorStop(1, 'rgba(158,156,150,0)');
    c.fillStyle = g;
    c.fillRect(bx - r, by - r, r * 2, r * 2);
  }
}

function globos(c, x, base, u, t, b) {
  const lista = [[-34, 31, 3.6, ['#ff5d5d', '#fff']], [33, 35, 4.4, ['#18b3ff', '#fff36b']], [8, 40, 2.9, ['#5fd42c', '#fff']]];
  lista.forEach(([gx, gy, r, [a, k]], i) => {
    const cx = x + (gx + 2.4 * Math.sin(t * 0.1 + i * 2)) * u;
    const cy = base - (gy + 1.1 * Math.sin(t * 0.33 + i * 1.3)) * u;
    const R = r * u * b;
    c.save();
    c.translate(cx, cy);
    c.strokeStyle = 'rgba(90,70,50,.7)';
    c.lineWidth = Math.max(0.5, R * 0.03);
    c.beginPath(); c.moveTo(-R * 0.5, R * 0.85); c.lineTo(-R * 0.17, R * 1.6); c.moveTo(R * 0.5, R * 0.85); c.lineTo(R * 0.17, R * 1.6); c.stroke();
    c.fillStyle = '#b87a3c';
    c.beginPath(); c.roundRect(-R * 0.2, R * 1.55, R * 0.4, R * 0.32, R * 0.07); c.fill();
    const p = new Path2D();
    p.arc(0, 0, R, Math.PI * 0.86, Math.PI * 0.14);
    p.quadraticCurveTo(R * 0.72, R * 0.85, R * 0.22, R * 1.24);
    p.lineTo(-R * 0.22, R * 1.24);
    p.quadraticCurveTo(-R * 0.72, R * 0.85, -R * 0.9, R * 0.42);
    c.fillStyle = a;
    c.fill(p);
    c.clip(p);
    c.fillStyle = k;
    for (const s of [0.24, 0.8]) {
      c.beginPath(); c.ellipse(0, 0, R * s, R * 1.5, 0, 0, TAU);
      c.ellipse(0, 0, R * s * 0.55, R * 1.5, 0, 0, TAU);
      c.fill('evenodd');
    }
    const g = c.createRadialGradient(R * 0.35, -R * 0.45, 0, 0, 0, R * 1.35);
    g.addColorStop(0, 'rgba(255,255,255,.9)');
    g.addColorStop(0.35, 'rgba(255,255,255,.1)');
    g.addColorStop(1, 'rgba(0,30,90,.4)');
    c.fillStyle = g;
    c.fillRect(-R, -R, R * 2, R * 2.4);
    c.restore();
  });
}

function arcoiris(c, x, base, u, b) {
  const R = 58 * u, ancho = 7 * u;
  const cy = base + 6 * u;
  const g = c.createRadialGradient(x, cy, R - ancho, x, cy, R);
  ['130,90,255', '40,150,255', '60,220,140', '255,235,80', '255,150,60', '255,80,110'].forEach((k, i, l) => {
    g.addColorStop((i + 0.5) / l.length, `rgba(${k},${0.42 * Math.min(1, b)})`);
  });
  g.addColorStop(0, 'rgba(130,90,255,0)');
  g.addColorStop(1, 'rgba(255,80,110,0)');
  c.save();
  c.beginPath(); c.rect(x - R * 1.1, cy - R * 1.1, R * 2.2, base - (cy - R * 1.1)); c.clip();
  c.strokeStyle = g;
  c.lineWidth = ancho;
  c.beginPath(); c.arc(x, cy, R - ancho / 2, Math.PI, TAU); c.stroke();
  c.restore();
}

// Delfín en pleno salto. a: avance del salto, de 0 a 1.
export function dibujarDelfin(c, x, y, L, a) {
  c.save();
  c.translate(x, y);
  c.rotate(-0.95 + a * 1.9);
  const g = c.createLinearGradient(0, -L * 0.14, 0, L * 0.14);
  g.addColorStop(0, '#2f6fa8');
  g.addColorStop(0.45, '#6fb4e2');
  g.addColorStop(0.7, '#f4fcff');
  c.fillStyle = g;
  c.beginPath();
  c.moveTo(L * 0.56, L * 0.05);
  c.quadraticCurveTo(L * 0.44, -L * 0.02, L * 0.38, -L * 0.07);
  c.quadraticCurveTo(L * 0.16, -L * 0.19, -L * 0.02, -L * 0.13);
  c.lineTo(-L * 0.12, -L * 0.27);
  c.quadraticCurveTo(-L * 0.15, -L * 0.14, -L * 0.18, -L * 0.1);
  c.quadraticCurveTo(-L * 0.36, -L * 0.02, -L * 0.46, L * 0.06);
  c.lineTo(-L * 0.62, L * 0.02);
  c.quadraticCurveTo(-L * 0.54, L * 0.1, -L * 0.56, L * 0.22);
  c.quadraticCurveTo(-L * 0.46, L * 0.17, -L * 0.4, L * 0.11);
  c.quadraticCurveTo(-L * 0.1, L * 0.15, L * 0.12, L * 0.11);
  c.lineTo(L * 0.05, L * 0.25);
  c.quadraticCurveTo(L * 0.2, L * 0.18, L * 0.24, L * 0.1);
  c.quadraticCurveTo(L * 0.42, L * 0.1, L * 0.56, L * 0.05);
  c.fill();
  c.fillStyle = '#0b2a48';
  c.beginPath(); c.arc(L * 0.34, 0, L * 0.017, 0, TAU); c.fill();
  c.restore();
}
