// La vida del fondo: isla, delfines, algas, pompas y peces.

import { ESPECIES, dibujarPez, dibujarPompa } from './dibujos.js';
import { crearIsla, dibujarDelfin, HITOS, gotasDe } from './isla.js';
import { estado, guardar, comer, talla, tieneHambre, edad, HORAS_SACIADO } from './guardado.js';
import { calma } from './efectos.js';
import { sonar } from './sonido.js';

const TAU = Math.PI * 2;
const lienzo = document.getElementById('vida');
const c = lienzo.getContext('2d');
const isla = crearIsla();

export const escena = { ancho: 1, alto: 1, horizonte: 1, nivel: 1, suelo: 1, s: 1, sol: { x: 0, y: 0 }, isla: { x: 0, ancho: 1 } };
const raton = { x: -1, y: -1 };
let peces = [];
let comida = [];
let pompas = [];
let algas = [];
let banco = [];
let ondas = [];
let saltos = [];
let saludo = null;
let proximoSalto = 3;
let alGanar = () => {};

// La isla que se ve va alcanzando poco a poco a la guardada.
export const vista = { regadas: 0, nacidos: {} };

export function iniciarPecera(ganar) {
  alGanar = ganar;
  vista.regadas = estado.regadas;
  sincronizar();
}

export function medirPecera(ancho, alto, dpr) {
  const e = escena;
  const antes = { ancho: e.ancho, alto: e.alto };
  const alta = alto > ancho;
  Object.assign(e, {
    ancho, alto,
    horizonte: Math.round(alto * (alta ? 0.36 : 0.385)),
    nivel: Math.round(alto * (alta ? 0.41 : 0.455)),
    suelo: alto * 0.9,
    s: Math.min(1.25, Math.max(0.62, Math.sqrt(ancho * alto) / 1050)),
  });
  e.sol = { x: ancho * (alta ? 0.8 : 0.79), y: alto * 0.1 };
  e.isla = alta
    ? { x: ancho * 0.5, ancho: ancho * 0.94 }
    : { x: ancho * 0.385, ancho: Math.min(ancho * 0.56, e.horizonte * 2.9) };
  lienzo.width = ancho * dpr;
  lienzo.height = alto * dpr;
  c.setTransform(dpr, 0, 0, dpr, 0, 0);

  for (const p of peces) { // cada uno en su sitio relativo
    p.x *= ancho / antes.ancho;
    p.y = e.nivel + ((p.y - p.nivel) / (p.fondo - p.nivel || 1)) * (e.suelo - e.nivel);
    p.nivel = e.nivel; p.fondo = e.suelo;
    p.meta = null;
  }
  comida = [];
  plantar();
  banco = Array.from({ length: Math.round(9 + ancho / 160) }, (_, i) => ({
    dx: (Math.sin(i * 12.9) * 0.5 + 0.5) * 260 * e.s, dy: Math.sin(i * 7.3) * 34 * e.s, r: 0.75 + 0.4 * Math.sin(i * 3.1), f: i,
  }));
}

function plantar() {
  const { ancho, alto, s } = escena;
  algas = [];
  const mata = (x, n, h) => {
    for (let i = 0; i < n; i++) {
      algas.push({
        x: x + (i - n / 2) * 15 * s, h: h * s * (0.55 + 0.45 * Math.abs(Math.sin(i * 2.7 + x))),
        g: (9 + 4 * Math.sin(i * 5)) * s, f: i * 0.9 + x, y: alto + 6 - 12 * Math.abs(Math.sin(i * 3)) * s,
        k: i % 3,
      });
    }
  };
  mata(ancho * 0.03, ancho > 700 ? 8 : 4, 250);
  mata(ancho * 0.97, ancho > 700 ? 9 : 4, 300);
  if (ancho > 700) mata(ancho * 0.24, 5, 120);
}

// Los peces en pantalla son los guardados; aquí se añaden los que falten.
export function sincronizar() {
  for (const datos of estado.peces) {
    if (peces.some((p) => p.datos.id === datos.id)) continue;
    const { ancho, nivel, suelo } = escena;
    const y = nivel + (0.25 + Math.random() * 0.5) * (suelo - nivel);
    const v = Math.random() < 0.5 ? -1 : 1;
    peces.push({ datos, x: ancho * (0.15 + Math.random() * 0.5), y, vx: v * 20, vy: 0, giro: v, fase: Math.random() * 9, meta: null, espera: 0, prisa: 0, inclina: 0, nivel, fondo: suelo });
  }
}

export const hayHambre = () => estado.peces.some(tieneHambre);

export function echarComida(x = null) {
  const { ancho, nivel, s } = escena;
  const cx = x ?? ancho * (0.25 + Math.random() * 0.4);
  if (comida.length > 40) return;
  for (let i = 0; i < 6; i++) {
    comida.push({ x: cx + (Math.random() - 0.5) * 90 * s, y: nivel + 3, vy: 22 + Math.random() * 16, f: Math.random() * 9, k: i % 3, t: 0 });
  }
  ondas.push({ x: cx, t: 0 });
  sonar.comida();
}

lienzo.addEventListener('pointermove', (e) => { raton.x = e.clientX; raton.y = e.clientY; });
lienzo.addEventListener('pointerleave', () => { raton.x = raton.y = -1; });

// Devuelve lo que hay bajo el dedo: un pez, el agua o la isla.
export function tocar(x, y) {
  const pez = peces.find((p) => Math.hypot(p.x - x, (p.y - y) * 1.4) < Math.max(26, largo(p) * 0.45));
  if (pez) {
    saludo = { pez, t: 0 };
    pez.prisa = 1;
    pez.meta = null;
    sonar.bocado();
    return 'pez';
  }
  if (y > escena.nivel) { echarComida(x); return 'agua'; }
  const { isla: i, horizonte } = escena;
  if (Math.abs(x - i.x) < i.ancho * 0.48 && y > horizonte - i.ancho * 0.2) return 'isla';
  return 'cielo';
}

const largo = (p) => ESPECIES[p.datos.especie].largo * 1.22 * talla(p.datos) * escena.s;

// ---------- Movimiento ----------

function moverPez(p, dt, ritmo) {
  const { ancho, nivel, suelo, s } = escena;
  const L = largo(p);
  const hambre = tieneHambre(p.datos);
  let presa = null;
  if (hambre) {
    let mejor = Infinity;
    for (const k of comida) {
      const d = Math.hypot(k.x - p.x, k.y - p.y);
      if (d < mejor) { mejor = d; presa = k; }
    }
  }
  if (presa) {
    // La boca, no el centro, es la que tiene que llegar.
    p.meta = { x: presa.x - Math.sign(presa.x - p.x || 1) * L * 0.3, y: presa.y };
    if (Math.hypot(presa.x - p.x, presa.y - p.y) < L * 0.48) {
      comida.splice(comida.indexOf(presa), 1);
      soltarPompas(presa.x, presa.y, 2);
      sonar.bocado();
      const llena = comer(p.datos);
      if (llena) alGanar(2, p.x, p.y);
      guardar();
      p.meta = null;
    }
  } else if (!p.meta || Math.hypot(p.meta.x - p.x, p.meta.y - p.y) < 30) {
    p.espera -= dt;
    if (p.espera <= 0) {
      const curioso = raton.y > nivel + 40 && Math.random() < 0.3;
      p.meta = curioso
        ? { x: raton.x + (Math.random() - 0.5) * 160, y: raton.y + (Math.random() - 0.5) * 80 }
        : { x: ancho * (0.05 + 0.9 * Math.random()), y: nivel + 50 * s + Math.random() * (suelo - nivel - 80 * s) };
      p.espera = Math.random() * 1.6;
    }
  }
  p.prisa = Math.max(0, p.prisa - dt * 0.9);
  const v = (presa ? 175 : 46 + 170 * p.prisa) * s * ritmo;
  let dx = p.vx * 0.4, dy = 0;
  if (p.meta) {
    const d = Math.hypot(p.meta.x - p.x, p.meta.y - p.y) || 1;
    dx = ((p.meta.x - p.x) / d) * v;
    dy = ((p.meta.y - p.y) / d) * v * 0.75;
  }
  const k = Math.min(1, dt * (presa ? 4 : 1.3));
  p.vx += (dx - p.vx) * k;
  p.vy += (dy - p.vy) * k;
  p.x += p.vx * dt;
  p.y = Math.min(suelo, Math.max(nivel + 22 * s, p.y + p.vy * dt));
  const lado = Math.abs(p.vx) > 3 ? Math.sign(p.vx) : Math.sign(p.giro);
  p.giro += (lado - p.giro) * Math.min(1, dt * 5);
  p.inclina += (Math.atan2(p.vy, Math.abs(p.vx) + 18) * 0.6 - p.inclina) * Math.min(1, dt * 4);
  p.fase += dt * (3.2 + Math.hypot(p.vx, p.vy) * 0.075) * (ritmo < 1 ? 0.5 : 1);
  if (Math.random() < dt * 0.12 * ritmo) soltarPompas(p.x + Math.sign(p.giro) * L * 0.42, p.y, 2);
}

function soltarPompas(x, y, n) {
  for (let i = 0; i < n && pompas.length < 70; i++) {
    pompas.push({ x: x + (Math.random() - 0.5) * 8, y: y - i * 7, r: (2.5 + Math.random() * 5) * escena.s, f: Math.random() * 9 });
  }
}

// ---------- Pintar ----------

export function pintarPecera(t, dt) {
  const e = escena;
  const ritmo = calma.matches ? 0.35 : 1;
  c.clearRect(0, 0, e.ancho, e.alto);

  avanzarIsla(dt);
  destellos();
  colinas();
  isla.pintar(c, e.isla.x, e.horizonte + 1, e.isla.ancho, vista.regadas, calma.matches ? t * 0.25 : t, vista.nacidos, calma.matches);
  delfines(dt);

  // Bajo el agua, de lejos a cerca
  bancoLejano(t * ritmo);
  for (const a of algas) alga(a, t * ritmo);
  if (Math.random() < dt * 1.1 * ritmo) soltarPompas(Math.random() * e.ancho, e.alto + 8, 1 + Math.random() * 3);

  for (const k of comida) {
    k.t += dt;
    k.y += k.vy * dt;
    k.x += Math.sin(t * 2 + k.f) * 9 * dt;
    c.save();
    c.translate(k.x, k.y);
    c.rotate(k.f + t);
    c.globalAlpha = Math.min(1, (e.alto * 0.95 - k.y) / 40 + 0.05);
    c.fillStyle = ['#ff9d2e', '#ffd84a', '#ff6b57'][k.k];
    c.beginPath(); c.ellipse(0, 0, 5 * e.s, 3 * e.s, 0, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,255,255,.6)';
    c.beginPath(); c.ellipse(-1, -1, 2 * e.s, 1 * e.s, 0, 0, TAU); c.fill();
    c.restore();
  }
  comida = comida.filter((k) => k.y < e.alto * 0.95);
  c.globalAlpha = 1;

  for (const p of peces) {
    moverPez(p, dt, ritmo);
    c.save();
    c.translate(p.x, p.y);
    const ancho = Math.abs(p.giro) < 0.16 ? 0.16 * (Math.sign(p.giro) || 1) : p.giro;
    c.scale(ancho, 1);
    c.rotate(p.inclina);
    dibujarPez(c, p.datos.especie, largo(p), p.fase, calma.matches ? 0.5 : 1);
    c.restore();
  }

  for (const b of pompas) {
    b.y -= (26 + b.r * 5) * dt * ritmo;
    b.x += Math.sin(t * 2.4 + b.f) * 12 * dt * ritmo;
    dibujarPompa(c, b.x, b.y, b.r);
  }
  pompas = pompas.filter((b) => b.y > e.nivel + 4);

  ondas = ondas.filter((o) => (o.t += dt) < 1);
  for (const o of ondas) {
    c.strokeStyle = `rgba(255,255,255,${0.8 * (1 - o.t)})`;
    c.lineWidth = 2;
    c.beginPath(); c.ellipse(o.x, e.nivel, 12 + o.t * 90 * e.s, 2 + o.t * 7, 0, 0, TAU); c.stroke();
  }
  if (saludo) cartel(dt);
}

function avanzarIsla(dt) {
  for (const id in vista.nacidos) vista.nacidos[id] += dt;
  if (vista.regadas >= estado.regadas) { vista.regadas = estado.regadas; return; }
  const antes = vista.regadas;
  const falta = estado.regadas - vista.regadas;
  vista.regadas = Math.min(estado.regadas, vista.regadas + Math.max(3.5, falta * 0.9) * dt);
  for (const h of HITOS) {
    if (h.gotas > antes && h.gotas <= vista.regadas) {
      vista.nacidos[h.id] = 0;
      sonar.brote();
      document.dispatchEvent(new CustomEvent('burbuja:hito', { detail: h }));
    }
  }
}

// Reflejos del sol en la lente, en línea desde el sol hacia el centro.
function destellos() {
  const { sol, ancho, nivel, s } = escena;
  c.save();
  c.beginPath(); c.rect(0, 0, ancho, nivel); c.clip();
  for (const [k, r, tono] of [[0.24, 13, '190,255,230'], [0.42, 34, '160,225,255'], [0.55, 9, '255,250,190'], [0.78, 56, '170,255,215']]) {
    const x = sol.x + (ancho * 0.36 - sol.x) * k, y = sol.y + (nivel * 0.8 - sol.y) * k, R = r * s;
    const g = c.createRadialGradient(x, y, R * 0.3, x, y, R);
    g.addColorStop(0, `rgba(${tono},.10)`);
    g.addColorStop(0.9, `rgba(${tono},.28)`);
    g.addColorStop(1, `rgba(${tono},0)`);
    c.fillStyle = g;
    c.fillRect(x - R, y - R, R * 2, R * 2);
  }
  c.restore();
}

// Lomas lejanas, siempre verdes, a los dos lados del horizonte.
function colinas() {
  const { ancho, horizonte: y, isla: i } = escena;
  const u = Math.min(ancho, 1500) / 100;
  for (const [x, w, h, a, b] of [[ancho * 1.0, 44, 8.5, '#a5e6b0', '#5cc4a4'], [ancho * 0.84, 30, 4.6, '#9de37e', '#43b46a'], [0, 32, 6.4, '#a8e6a4', '#55bd8e'], [ancho * 0.72, 17, 2.2, '#b4ee8a', '#5cc276']]) {
    if (Math.abs(x - i.x) < i.ancho * 0.3) continue;
    const g = c.createLinearGradient(0, y - h * u, 0, y);
    g.addColorStop(0, a);
    g.addColorStop(1, b);
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(x - w * u * 0.5, y);
    c.bezierCurveTo(x - w * u * 0.26, y - h * u * 0.2, x - w * u * 0.2, y - h * u, x, y - h * u);
    c.bezierCurveTo(x + w * u * 0.2, y - h * u, x + w * u * 0.26, y - h * u * 0.2, x + w * u * 0.5, y);
    c.fill();
  }
}

function delfines(dt) {
  if (estado.regadas < gotasDe('delfines')) return;
  const e = escena;
  proximoSalto -= dt;
  if (proximoSalto <= 0) {
    proximoSalto = calma.matches ? 14 : 5 + Math.random() * 5;
    const x = e.isla.x + (Math.random() - 0.5) * e.isla.ancho * 0.8;
    for (let i = 0; i < 2; i++) saltos.push({ x: x - i * 46 * e.s, t: -i * 0.22 });
  }
  const y = (e.horizonte + e.nivel) / 2;
  const L = 74 * e.s;
  c.save();
  c.beginPath(); c.rect(0, 0, e.ancho, y); c.clip();
  for (const s of saltos) {
    s.t += dt / (calma.matches ? 2.6 : 1.35);
    if (s.t < 0) continue;
    dibujarDelfin(c, s.x + s.t * 150 * e.s, y + 24 * e.s - Math.sin(s.t * Math.PI) * 92 * e.s, L, s.t);
  }
  c.restore();
  for (const s of saltos) { // salpicaduras al salir y al entrar
    const k = s.t < 0.3 ? s.t / 0.3 : (s.t - 0.72) / 0.28;
    if (s.t < 0 || k < 0) continue;
    c.fillStyle = `rgba(255,255,255,${0.85 * (1 - k)})`;
    const x = s.x + (s.t < 0.3 ? 0.12 : 0.88) * 150 * e.s;
    for (let i = -3; i <= 3; i++) {
      c.beginPath(); c.arc(x + i * 6 * e.s * (1 + k), y - Math.sin(k * Math.PI) * (17 - Math.abs(i) * 4) * e.s, 2.4 * e.s, 0, TAU); c.fill();
    }
  }
  saltos = saltos.filter((s) => s.t < 1);
}

function bancoLejano(t) {
  const { ancho, alto, nivel, s } = escena;
  const recorrido = ancho + 700;
  const x0 = ((t * 17) % recorrido) - 350;
  const y0 = nivel + (alto - nivel) * 0.36 + Math.sin(t * 0.2) * 24;
  c.fillStyle = 'rgba(8,74,150,.34)';
  for (const b of banco) {
    const x = x0 + b.dx, y = y0 + b.dy + Math.sin(t * 0.8 + b.f) * 7;
    const l = 15 * s * b.r, m = Math.sin(t * 6 + b.f) * l * 0.12;
    c.beginPath();
    c.moveTo(x + l, y);
    c.quadraticCurveTo(x + l * 0.2, y - l * 0.52, x - l * 0.7, y);
    c.lineTo(x - l * 1.2, y - l * 0.38 + m);
    c.lineTo(x - l * 1.2, y + l * 0.38 + m);
    c.lineTo(x - l * 0.7, y);
    c.quadraticCurveTo(x + l * 0.2, y + l * 0.52, x + l, y);
    c.fill();
  }
}

const VERDES_ALGA = [['#0b7a55', '#7df06a'], ['#0a6b6b', '#4fe3b0'], ['#2c8a2c', '#d2f95c']];
function alga(a, t) {
  const [abajo, arriba] = VERDES_ALGA[a.k];
  const g = c.createLinearGradient(0, a.y, 0, a.y - a.h);
  g.addColorStop(0, abajo);
  g.addColorStop(1, arriba);
  c.fillStyle = g;
  const v = (k) => Math.sin(t * 0.8 + a.f + k * 2.2) * a.h * 0.13 * k;
  const pasos = 7;
  c.beginPath();
  c.moveTo(a.x - a.g / 2, a.y);
  for (let i = 1; i <= pasos; i++) c.lineTo(a.x + v(i / pasos) - (a.g / 2) * (1 - (i / pasos) ** 2) - Math.sin(i * 1.6) * a.g * 0.14, a.y - (a.h * i) / pasos);
  for (let i = pasos - 1; i >= 0; i--) c.lineTo(a.x + v(i / pasos) + (a.g / 2) * (1 - (i / pasos) ** 2) - Math.sin(i * 1.6) * a.g * 0.14, a.y - (a.h * i) / pasos);
  c.fill();
  c.strokeStyle = 'rgba(255,255,255,.4)';
  c.lineWidth = Math.max(1, a.g * 0.12);
  c.beginPath();
  for (let i = 0; i < pasos; i++) c.lineTo(a.x + v(i / pasos) - a.g * 0.14, a.y - (a.h * i) / pasos);
  c.stroke();
}

function cartel(dt) {
  saludo.t += dt;
  if (saludo.t > 2.8) { saludo = null; return; }
  const { pez } = saludo;
  const d = pez.datos;
  const l1 = d.nombre || ESPECIES[d.especie].nombre;
  const l2 = `${edad(d)}. ${tieneHambre(d) ? 'Tiene hambre' : 'Está lleno'}`;
  c.save();
  c.globalAlpha = Math.min(1, saludo.t * 6, (2.8 - saludo.t) * 4);
  c.font = '800 16px Burbuja, sans-serif';
  let w = c.measureText(l1).width;
  c.font = '500 14px Burbuja, sans-serif';
  w = Math.max(w, c.measureText(l2).width) + 32;
  const x = Math.min(escena.ancho - w - 8, Math.max(8, pez.x - w / 2));
  const y = Math.max(8, pez.y - largo(pez) * 0.42 - 62);
  c.shadowColor = 'rgba(0,40,90,.4)';
  c.shadowBlur = 14;
  c.shadowOffsetY = 4;
  c.fillStyle = 'rgba(238,251,255,.93)';
  c.beginPath(); c.roundRect(x, y, w, 50, 16); c.fill();
  c.shadowColor = 'transparent';
  c.strokeStyle = '#fff';
  c.lineWidth = 1.5;
  c.stroke();
  c.fillStyle = '#04325c';
  c.textAlign = 'center';
  c.font = '800 16px Burbuja, sans-serif';
  c.fillText(l1, x + w / 2, y + 21);
  c.font = '500 14px Burbuja, sans-serif';
  c.fillText(l2, x + w / 2, y + 39);
  c.restore();
}

// Para el aviso de "todos llenos": cuánto falta para el siguiente que tenga hambre.
export function proximaComida() {
  const falta = Math.min(...estado.peces.map((p) => p.comio + HORAS_SACIADO * 3600e3 - Date.now()));
  const min = Math.max(1, Math.ceil(falta / 60e3));
  return min < 60 ? `${min} min` : `${Math.floor(min / 60)} h${min % 60 ? ` y ${min % 60} min` : ''}`;
}
