// Ventanas de cristal: se abren, se mueven, se apilan y se cierran.
// En pantallas pequeñas ocupan todo.

import { estado, guardar } from './guardado.js';
import { deshacerEnPompas } from './efectos.js';
import { sonar } from './sonido.js';

const zona = document.getElementById('ventanas');
const catalogo = {};
const abiertas = new Map();
let capa = 10;
export const pequena = matchMedia('(max-width: 700px), (max-height: 520px)');

// montar(cuerpo) rellena la ventana y puede devolver { alCerrar, alCuadro, alMedir }.
export function registrar(id, { titulo, ancho, sitio, montar }) {
  catalogo[id] = { titulo, ancho, sitio, montar };
}

export const estaAbierta = (id) => abiertas.has(id);

export function abrir(id, { enfocar = true, sonido = true } = {}) {
  if (abiertas.has(id)) { alFrente(id, enfocar); return; }
  const ficha = catalogo[id];
  const v = document.createElement('section');
  v.className = 'ventana';
  v.id = `ventana-${id}`;
  v.tabIndex = -1;
  v.setAttribute('role', 'dialog');
  v.setAttribute('aria-label', ficha.titulo);
  v.style.setProperty('--ancho', `${ficha.ancho}px`);
  v.innerHTML = `
    <div class="brillo" aria-hidden="true"></div>
    <div class="barra" tabindex="0" role="group" aria-label="${ficha.titulo}. Muévela con las flechas">
      <h2>${ficha.titulo}</h2>
      <button class="cerrar" type="button" aria-label="Cerrar ${ficha.titulo}">
        <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5.5 5.5l9 9m0-9l-9 9"/></svg>
      </button>
    </div>
    <div class="cuerpo"></div>
    <canvas class="rocio" aria-hidden="true"></canvas>`;
  zona.append(v);
  const pieza = { v, ficha, ...(ficha.montar(v.querySelector('.cuerpo')) || {}) };
  abiertas.set(id, pieza);
  colocar(id);
  moverConRaton(id, v.querySelector('.barra'));
  v.querySelector('.cerrar').addEventListener('click', () => cerrar(id));
  v.addEventListener('pointerdown', () => alFrente(id, false), true);
  v.addEventListener('focusin', () => alFrente(id, false));
  v.addEventListener('keydown', (e) => { if (e.key === 'Escape') cerrar(id); });
  pieza.vigia = new ResizeObserver(() => { v.gotas = null; ajustar(id); });
  pieza.vigia.observe(v);
  alFrente(id, enfocar);
  if (sonido) sonar.abrir();
}

export function cerrar(id) {
  const p = abiertas.get(id);
  if (!p) return;
  abiertas.delete(id);
  p.alCerrar?.();
  p.vigia.disconnect();
  const tenia = p.v.contains(document.activeElement);
  deshacerEnPompas(p.v.getBoundingClientRect());
  p.v.remove();
  sonar.cerrar();
  marcarActiva();
  if (tenia) document.querySelector(`[data-abre="${id}"]`)?.focus();
}

function alFrente(id, enfocar) {
  const { v } = abiertas.get(id);
  if (Number(v.style.zIndex) !== capa) v.style.zIndex = ++capa;
  marcarActiva();
  if (enfocar) v.focus({ preventScroll: true });
}

function marcarActiva() {
  for (const { v } of abiertas.values()) v.classList.toggle('activa', Number(v.style.zIndex) === capa);
}

// ---------- Posición ----------

function colocar(id) {
  const { v, ficha } = abiertas.get(id);
  const guardada = estado.ventanas[id];
  const [fx, fy] = ficha.sitio; // sitio de estreno, de 0 a 1 en el hueco libre
  poner(id, guardada ? guardada.x : (innerWidth - v.offsetWidth) * fx, guardada ? guardada.y : (innerHeight - v.offsetHeight) * fy);
}

function poner(id, x, y) {
  const { v } = abiertas.get(id);
  const w = v.offsetWidth;
  // Siempre queda barra a mano para volver a cogerla.
  x = Math.min(innerWidth - 120, Math.max(120 - w, x));
  y = Math.min(innerHeight - 56, Math.max(6, y));
  v.style.left = `${Math.round(x)}px`;
  v.style.top = `${Math.round(y)}px`;
}

function ajustar(id) {
  const { v, alMedir } = abiertas.get(id) || {};
  if (!v) return;
  if (!pequena.matches) poner(id, parseFloat(v.style.left), parseFloat(v.style.top));
  alMedir?.();
}

export const ajustarTodas = () => { for (const id of abiertas.keys()) ajustar(id); };

function recordar(id) {
  const { v } = abiertas.get(id);
  estado.ventanas[id] = { x: parseFloat(v.style.left), y: parseFloat(v.style.top) };
  guardar();
}

function moverConRaton(id, barra) {
  const { v } = abiertas.get(id);
  let agarre = null;
  barra.addEventListener('pointerdown', (e) => {
    if (pequena.matches || e.button !== 0 || e.target.closest('button')) return;
    agarre = { x: e.clientX - v.offsetLeft, y: e.clientY - v.offsetTop };
    barra.setPointerCapture(e.pointerId);
    v.classList.add('moviendo');
  });
  barra.addEventListener('pointermove', (e) => {
    if (agarre) poner(id, e.clientX - agarre.x, e.clientY - agarre.y);
  });
  const soltar = () => {
    if (!agarre) return;
    agarre = null;
    v.classList.remove('moviendo');
    recordar(id);
  };
  barra.addEventListener('pointerup', soltar);
  barra.addEventListener('pointercancel', soltar);
  barra.addEventListener('keydown', (e) => {
    const paso = { ArrowLeft: [-24, 0], ArrowRight: [24, 0], ArrowUp: [0, -24], ArrowDown: [0, 24] }[e.key];
    if (!paso || e.target !== barra || pequena.matches) return;
    e.preventDefault();
    poner(id, v.offsetLeft + paso[0], v.offsetTop + paso[1]);
    recordar(id);
  });
}

export function pintarVentanas(t, dt, v) {
  for (const p of abiertas.values()) p.alCuadro?.(t, dt, v);
}

// ---------- Gotas de agua en el marco ----------
// Son lentes: cada una enseña, del revés, el trozo de escena que tiene detrás.

const M = 16; // ancho del marco: las gotas no pisan el contenido
const foto = document.createElement('canvas');
const f = foto.getContext('2d', { alpha: false });

function repartir(v) {
  const w = v.offsetWidth, h = v.offsetHeight, d = Math.min(2, devicePixelRatio || 1);
  const l = v.querySelector('.rocio');
  l.width = w * d;
  l.height = h * d;
  l.getContext('2d').setTransform(d, 0, 0, d, 0, 0);
  const azar = (n) => { const s = Math.sin(n * 91.7 + w) * 43758.5; return s - Math.floor(s); };
  const gotas = [];
  for (let i = 0; i < 44; i++) {
    const r = 1.3 + 6 * azar(i) ** 2.4;
    const a = azar(i + 50) ** 1.6, b = (azar(i + 9) - 0.5) * (M - r);
    let x, y;
    if (i % 5 < 2) { x = w - 14 - a * w * 0.62; y = h - M / 2 + b; }
    else if (i % 5 < 4) { x = w - M / 2 + b; y = h - 14 - a * h * 0.6; }
    else { x = M / 2 + b; y = h - 14 - a * h * 0.5; }
    // Contorno algo irregular, y más pesada por abajo
    const borde = new Path2D();
    for (let k = 0; k < 24; k++) {
      const g = (k / 24) * Math.PI * 2;
      const q = r * (1 + 0.09 * Math.sin(g * 2 + i) + 0.05 * Math.sin(g * 3 + i * 2) + 0.08 * Math.max(0, Math.sin(g)));
      borde.lineTo(x + Math.cos(g) * q, y + Math.sin(g) * q);
    }
    borde.closePath();
    if (gotas.every((o) => Math.hypot(o.x - x, o.y - y) > (o.r + r) * 0.95)) gotas.push({ x, y, r, borde });
  }
  return gotas;
}

export function mojarVentanas(escena) {
  if (!abiertas.size) return;
  const an = 360, al = Math.round((an * innerHeight) / innerWidth);
  if (foto.width !== an || foto.height !== al) { foto.width = an; foto.height = al; }
  f.drawImage(escena, 0, 0, an, al);
  const e = an / innerWidth;
  for (const { v } of abiertas.values()) {
    const caja = v.getBoundingClientRect();
    v.gotas ||= repartir(v);
    const c = v.querySelector('.rocio').getContext('2d');
    c.clearRect(0, 0, caja.width + 2, caja.height + 2);
    for (const { x, y, r, borde } of v.gotas) {
      c.save();
      c.shadowColor = 'rgba(0,25,60,.55)';
      c.shadowBlur = r * 1.1;
      c.shadowOffsetY = r * 0.5;
      c.fillStyle = '#5fa9cf';
      c.fill(borde);
      c.restore();
      c.save();
      c.clip(borde);
      const campo = 40 + r * 9; // cuánta escena cabe en la gota
      const cx = Math.min(innerWidth - campo, Math.max(campo, caja.left + x)), cy = Math.min(innerHeight - campo, Math.max(campo, caja.top + y));
      c.translate(x, y);
      c.scale(-1, -1);
      c.drawImage(foto, (cx - campo) * e, (cy - campo) * e, campo * 2 * e, campo * 2 * e, -r * 1.2, -r * 1.2, r * 2.4, r * 2.4);
      c.scale(-1, -1);
      let g = c.createRadialGradient(0, r * 0.25, r * 0.35, 0, 0, r * 1.15);
      g.addColorStop(0, 'rgba(0,30,60,0)');
      g.addColorStop(1, 'rgba(0,30,60,.55)');
      c.fillStyle = g;
      c.fillRect(-r * 1.3, -r * 1.3, r * 2.6, r * 2.6);
      g = c.createLinearGradient(0, r * 0.2, 0, r * 1.05);
      g.addColorStop(0, 'rgba(255,255,255,0)');
      g.addColorStop(1, 'rgba(255,255,255,.75)');
      c.fillStyle = g;
      c.beginPath(); c.ellipse(0, r * 0.55, r * 0.72, r * 0.42, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = 'rgba(255,255,255,.95)';
      c.beginPath(); c.ellipse(-r * 0.3, -r * 0.45, r * 0.24, r * 0.15, -0.5, 0, Math.PI * 2); c.fill();
      c.restore();
    }
  }
}
