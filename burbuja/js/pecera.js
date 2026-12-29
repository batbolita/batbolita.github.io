// La vida del fondo: cómo nadan los peces, la comida, las burbujas y los delfines.
// Aquí solo se calculan posiciones; dibujar es cosa de escena.js.

import { ESPECIES, HITOS, gotasDe } from './mundo.js';
import { estado, guardar, comer, talla, tieneHambre, edad, HORAS_SACIADO } from './guardado.js';
import { calma } from './efectos.js';
import { sonar } from './sonido.js';

const toques = document.getElementById('vida');
const cartel = document.getElementById('cartel');

export const escena = { ancho: 1, alto: 1, horizonte: 1, nivel: 1, suelo: 1, s: 1, sol: { x: 0, y: 0 }, isla: { x: 0, base: 0, ancho: 1 }, marino: [0, 0, 1, 1] };
const raton = { x: -1, y: -1 };
const peces = [];
let comida = [];
let pompas = [];
let banco = [];
let ondas = [];
let saltos = [];
let saludo = null;
let proximoSalto = 3;
let alGanar = () => {};

// La isla que se ve va alcanzando poco a poco a la guardada.
export const vista = { gotas: 0, nacidos: {} };

export function iniciarPecera(ganar) {
  alGanar = ganar;
  vista.gotas = estado.regadas;
  sincronizar();
}

export function medirPecera(ancho, alto) {
  const e = escena;
  const antes = { ancho: e.ancho };
  const alta = alto > ancho;
  Object.assign(e, {
    ancho, alto,
    horizonte: Math.round(alto * (alta ? 0.365 : 0.385)),
    nivel: Math.round(alto * (alta ? 0.43 : 0.475)),
    suelo: alto * 0.90,
    s: Math.min(1.35, Math.max(0.66, Math.sqrt(ancho * alto) / 1000)),
  });
  e.sol = { x: ancho * (alta ? 0.74 : 0.70), y: -alto * 0.02 };
  const w = alta ? ancho * 1.06 : Math.min(ancho * 0.62, e.horizonte * 2.75);
  e.isla = { x: alta ? ancho * 0.5 : ancho * 0.40, base: e.horizonte + (e.nivel - e.horizonte) * 0.30, ancho: w };
  // El fondo marino cubre todo el ancho y se apoya abajo
  const h = Math.max((ancho * 1.03) / 2.56, alto * (alta ? 0.36 : 0.44));
  e.marino = [(ancho - h * 2.56) * 0.5, alto - h, h * 2.56, h];

  for (const p of peces) { // cada uno en su sitio relativo
    p.x *= ancho / antes.ancho;
    p.y = e.nivel + ((p.y - p.nivel) / (p.fondo - p.nivel || 1)) * (e.suelo - e.nivel);
    p.nivel = e.nivel; p.fondo = e.suelo;
    p.meta = null;
  }
  comida = [];
  banco = Array.from({ length: ancho > 700 ? 11 : 6 }, (_, i) => ({
    dx: (Math.sin(i * 12.9) * 0.5 + 0.5) * 330 * e.s, dy: Math.sin(i * 7.3) * 46 * e.s, r: 0.8 + 0.25 * Math.sin(i * 3.1), f: i * 1.7,
  }));
}

// Los peces en pantalla son los guardados; aquí se añaden los que falten.
export function sincronizar() {
  for (const datos of estado.peces) {
    if (peces.some((p) => p.datos.id === datos.id)) continue;
    const { ancho, nivel, suelo } = escena;
    const v = Math.random() < 0.5 ? -1 : 1;
    peces.push({
      datos, x: ancho * (0.15 + Math.random() * 0.5), y: nivel + (0.2 + Math.random() * 0.5) * (suelo - nivel),
      z: Math.random(), vz: 0, vx: v * 20, vy: 0, giro: v > 0 ? 0 : Math.PI, curva: 0, fase: Math.random() * 9, fuerza: 0.5,
      meta: null, espera: 0, prisa: 0, inclina: 0, nivel, fondo: suelo,
    });
  }
}

export const hayHambre = () => estado.peces.some(tieneHambre);

export function echarComida(x = null) {
  const { ancho, nivel, s } = escena;
  const cx = x ?? ancho * (0.25 + Math.random() * 0.4);
  if (comida.length > 40) return;
  for (let i = 0; i < 7; i++) {
    comida.push({ x: cx + (Math.random() - 0.5) * 100 * s, y: nivel + 4, vy: 17 + Math.random() * 15, f: Math.random() * 9, k: i % 3, r: (4.5 + Math.random() * 3) * s });
  }
  ondas.push({ x: cx, t: 0 });
  sonar.comida();
}

toques.addEventListener('pointermove', (e) => { raton.x = e.clientX; raton.y = e.clientY; });
toques.addEventListener('pointerleave', () => { raton.x = raton.y = -1; });

// Devuelve lo que hay bajo el dedo: un pez, el agua o la isla.
export function tocar(x, y) {
  const pez = peces.find((p) => Math.hypot(p.x - x, (p.y - y) * 1.3) < Math.max(26, largo(p) * 0.5));
  if (pez) {
    saludo = { pez, t: 0 };
    pez.prisa = 1;
    pez.meta = null;
    sonar.bocado();
    return 'pez';
  }
  if (y > escena.nivel) { echarComida(x); return 'agua'; }
  const { isla: i } = escena;
  if (Math.abs(x - i.x) < i.ancho * 0.45 && y > i.base - i.ancho * 0.2) return 'isla';
  return 'cielo';
}

const largo = (p) => ESPECIES[p.datos.especie].largo * 1.5 * talla(p.datos) * escena.s * (0.80 + 0.28 * p.z);

// ---------- Movimiento ----------

function moverPez(p, dt, ritmo) {
  const { ancho, nivel, suelo, s } = escena;
  const L = largo(p);
  let presa = null;
  if (tieneHambre(p.datos)) {
    let mejor = Infinity;
    for (const k of comida) {
      const d = Math.hypot(k.x - p.x, k.y - p.y);
      if (d < mejor) { mejor = d; presa = k; }
    }
  }
  if (presa) {
    // La boca, no el centro, es la que tiene que llegar.
    p.meta = { x: presa.x - Math.sign(presa.x - p.x || 1) * L * 0.4, y: presa.y, z: 0.6 };
    if (Math.hypot(presa.x - p.x, presa.y - p.y) < L * 0.54) {
      comida.splice(comida.indexOf(presa), 1);
      soltarPompas(presa.x, presa.y, 2);
      sonar.bocado();
      if (comer(p.datos)) alGanar(2, p.x, p.y);
      guardar();
      p.meta = null;
    }
  } else if (!p.meta || Math.hypot(p.meta.x - p.x, p.meta.y - p.y) < 34) {
    p.espera -= dt;
    if (p.espera <= 0) {
      const curioso = raton.y > nivel + 40 && Math.random() < 0.3;
      const cerca = curioso
        ? { x: raton.x + (Math.random() - 0.5) * 160, y: raton.y + (Math.random() - 0.5) * 80 }
        : { x: ancho * (0.05 + 0.9 * Math.random()), y: nivel + 60 * s + Math.random() * (suelo - nivel - 100 * s) };
      p.meta = { ...cerca, z: Math.random() };
      p.espera = Math.random() * 1.8;
    }
  }
  p.prisa = Math.max(0, p.prisa - dt * 0.8);
  const v = (presa ? 175 : 40 + 190 * p.prisa) * s * ritmo;
  let dx = p.vx * 0.35, dy = 0;
  if (p.meta) {
    const d = Math.hypot(p.meta.x - p.x, p.meta.y - p.y) || 1;
    dx = ((p.meta.x - p.x) / d) * v;
    dy = ((p.meta.y - p.y) / d) * v * 0.7;
    p.vz += ((p.meta.z - p.z) * 0.35 - p.vz) * Math.min(1, dt);
  }
  const k = Math.min(1, dt * (presa ? 3.6 : 1.1));
  p.vx += (dx - p.vx) * k;
  p.vy += (dy - p.vy) * k;
  p.x += p.vx * dt;
  p.z = Math.min(1, Math.max(0, p.z + p.vz * dt * ritmo));
  p.y = Math.min(suelo, Math.max(nivel + L * 0.24 + 12, p.y + p.vy * dt));

  // Gira en 3D: pasa por mirar de frente y además se orienta hacia el fondo o hacia ti
  const derecha = Math.abs(p.vx) > 4 ? p.vx > 0 : Math.cos(p.giro) > 0;
  const sesgo = Math.max(-0.6, Math.min(0.6, p.vz * 5)) + 0.16;
  const rumbo = derecha ? sesgo : Math.PI - sesgo;
  const falta = rumbo - p.giro;
  p.giro += falta * Math.min(1, dt * 3.2);
  p.curva += (Math.max(-1, Math.min(1, falta * 1.1)) * 0.42 - p.curva) * Math.min(1, dt * 5);
  p.inclina += (Math.atan2(-p.vy, Math.abs(p.vx) + 22) * 0.55 - p.inclina) * Math.min(1, dt * 3);
  const rapidez = Math.hypot(p.vx, p.vy) / s;
  p.fuerza += (Math.min(1.25, 0.38 + rapidez * 0.0062 + Math.abs(falta) * 0.35) - p.fuerza) * Math.min(1, dt * 3);
  p.fase += dt * (2.6 + rapidez * 0.062) * (ritmo < 1 ? 0.5 : 1);
  if (Math.random() < dt * 0.10 * ritmo) soltarPompas(p.x + Math.cos(p.giro) * L * 0.46, p.y, 2);
}

function soltarPompas(x, y, n, r = 1) {
  for (let i = 0; i < n && pompas.length < 60; i++) {
    pompas.push({ x: x + (Math.random() - 0.5) * 8, y: y - i * 9, r: (2 + 5.5 * Math.random() ** 2) * escena.s * r, f: Math.random() * 9 });
  }
}

// Avanza todo un cuadro y devuelve lo que hay que pintar.
export function avanzarPecera(t, dt) {
  const e = escena;
  const ritmo = calma.matches ? 0.35 : 1;
  avanzarIsla(dt);

  for (const p of peces) moverPez(p, dt, ritmo);
  for (const k of comida) {
    k.y += k.vy * dt;
    k.x += Math.sin(t * 1.7 + k.f) * 13 * dt;
  }
  comida = comida.filter((k) => k.y < e.alto * 0.95);

  if (Math.random() < dt * 0.5 * ritmo) soltarPompas(e.ancho * [0.07, 0.36, 0.82, 0.93][Math.floor(Math.random() * 4)], e.alto - 20, 2 + Math.random() * 5, 1.25);
  for (const b of pompas) {
    b.y -= (30 + b.r * 7) * dt * ritmo;
    b.x += Math.sin(t * 3 + b.f) * (6 + b.r) * dt * ritmo;
    b.r += b.r * 0.05 * dt;              // al subir hay menos presión y crecen
    b.aplasta = 0.90 + 0.08 * Math.sin(t * 6 + b.f);
  }
  pompas = pompas.filter((b) => b.y > e.nivel + b.r + 2);
  for (const o of ondas) o.t += dt;
  ondas = ondas.filter((o) => o.t < 3);
  saltar(dt);
  rotular(dt);

  const agua = e.suelo - e.nivel;
  const cuerpo = (p) => ({
    especie: p.datos.especie, x: p.x, y: p.y, largo: largo(p), fase: p.fase, fuerza: p.fuerza * (calma.matches ? 0.6 : 1),
    giro: p.giro, inclina: p.inclina, curva: p.curva, niebla: 0.02 + 0.20 * (1 - p.z), hondo: Math.min(1, Math.max(0, (p.y - e.nivel) / agua)), z: p.z,
  });
  return {
    gotas: vista.gotas,
    nacidos: vista.nacidos,
    ondas,
    pompas,
    delfines: saltos,
    peces: [...lejanos(t * ritmo), ...peces.map(cuerpo).sort((a, b) => a.z - b.z)],
    escamas: comida.map((k) => ({ x: k.x, y: k.y, k: k.k, r: k.r, a: k.f + Math.sin(t * 1.3 + k.f), canto: 0.35 + 0.65 * Math.abs(Math.cos(t * 1.9 + k.f)), alfa: Math.min(1, (e.alto * 0.95 - k.y) / 40) })),
    globos: brote('globos'),
    arco: brote('arcoiris'),
  };
}

function brote(id) {
  if (vista.gotas < gotasDe(id)) return 0;
  const s = vista.nacidos[id];
  return s === undefined ? 1 : Math.min(1, s / 1.6);
}

function avanzarIsla(dt) {
  for (const id in vista.nacidos) vista.nacidos[id] += dt;
  if (vista.gotas >= estado.regadas) { vista.gotas = estado.regadas; return; }
  const antes = vista.gotas;
  const falta = estado.regadas - vista.gotas;
  vista.gotas = Math.min(estado.regadas, vista.gotas + Math.max(3.2, falta * 0.8) * dt);
  for (const h of HITOS) {
    if (h.gotas > antes && h.gotas <= vista.gotas) {
      vista.nacidos[h.id] = 0;
      sonar.brote();
      document.dispatchEvent(new CustomEvent('burbuja:hito', { detail: h }));
    }
  }
}

// Un banco pequeño que cruza al fondo, casi perdido en el azul.
function lejanos(t) {
  const { ancho, alto, nivel, s } = escena;
  const x0 = ((t * 15) % (ancho + 900)) - 450;
  const y0 = nivel + (alto - nivel) * 0.34 + Math.sin(t * 0.17) * 26;
  return banco.map((b) => ({
    especie: 'celeste', x: x0 + b.dx, y: y0 + b.dy + Math.sin(t * 0.7 + b.f) * 8, largo: 27 * s * b.r, fase: t * 7 + b.f, fuerza: 0.8,
    giro: 0.25 + 0.2 * Math.sin(t * 0.4 + b.f), inclina: 0.1 * Math.cos(t * 0.7 + b.f), niebla: 0.66, hondo: 0.3, z: -1,
  }));
}

function saltar(dt) {
  if (estado.regadas < gotasDe('delfines')) return;
  const e = escena;
  proximoSalto -= dt;
  if (proximoSalto <= 0) {
    proximoSalto = calma.matches ? 16 : 6 + Math.random() * 6;
    const x = e.isla.x + (Math.random() - 0.6) * e.isla.ancho * 0.7;
    for (let i = 0; i < 2; i++) saltos.push({ x0: x - i * 58 * e.s, t: -i * 0.24 });
  }
  const linea = e.horizonte + (e.nivel - e.horizonte) * 0.66;
  for (const d of saltos) {
    d.t += dt / (calma.matches ? 2.8 : 1.5);
    d.linea = linea;
    d.largo = 104 * e.s;
    d.x = d.x0 + d.t * 190 * e.s;
    d.y = linea + 30 * e.s - Math.sin(d.t * Math.PI) * 88 * e.s;
    d.angulo = -0.95 + d.t * 1.9;
  }
  saltos = saltos.filter((d) => d.t < 1);
}

function rotular(dt) {
  if (!saludo) return;
  saludo.t += dt;
  const { pez } = saludo;
  if (saludo.t > 2.8) { saludo = null; cartel.classList.remove('visible'); return; }
  if (saludo.t <= dt * 1.5 || !cartel.classList.contains('visible') || cartel.dataset.pez !== pez.datos.id) {
    const d = pez.datos;
    cartel.dataset.pez = d.id;
    cartel.querySelector('b').textContent = d.nombre;
    cartel.querySelector('span').textContent = `${edad(d)}. ${tieneHambre(d) ? 'Tiene hambre' : 'Está lleno'}`;
    cartel.classList.add('visible');
  }
  const medio = cartel.offsetWidth / 2 + 8;
  const x = Math.min(escena.ancho - medio, Math.max(medio, pez.x));
  cartel.style.transform = `translate(${x}px, ${Math.max(70, pez.y - largo(pez) * 0.36)}px) translate(-50%, -100%)`;
}

// Para el aviso de "todos llenos": cuánto falta para el siguiente que tenga hambre.
export function proximaComida() {
  const falta = Math.min(...estado.peces.map((p) => p.comio + HORAS_SACIADO * 3600e3 - Date.now()));
  const min = Math.max(1, Math.ceil(falta / 60e3));
  return min < 60 ? `${min} min` : `${Math.floor(min / 60)} h${min % 60 ? ` y ${min % 60} min` : ''}`;
}
