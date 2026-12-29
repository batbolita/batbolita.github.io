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
  pieza.vigia = new ResizeObserver(() => { rocio(v); ajustar(id); });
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

export function pintarVentanas(t, dt) {
  for (const p of abiertas.values()) p.alCuadro?.(t, dt);
}

// ---------- Gotas de rocío en el marco ----------

function rocio(v) {
  const l = v.querySelector('.rocio');
  const w = v.offsetWidth, h = v.offsetHeight, d = Math.min(2, devicePixelRatio || 1);
  if (l.dataset.t === `${w}x${h}`) return;
  l.dataset.t = `${w}x${h}`;
  l.width = w * d;
  l.height = h * d;
  const c = l.getContext('2d');
  c.scale(d, d);
  const M = 15; // ancho del marco: las gotas no pisan el contenido
  const gota = (x, y, r) => {
    const forma = new Path2D();
    forma.ellipse(x, y, r, r * 1.08, 0, 0, Math.PI * 2);
    c.save();
    c.shadowColor = 'rgba(0,50,100,.5)';
    c.shadowBlur = r * 0.7;
    c.shadowOffsetY = r * 0.35 * d;
    const g = c.createLinearGradient(x, y - r, x, y + r);
    g.addColorStop(0, 'rgba(70,150,195,.62)');
    g.addColorStop(0.5, 'rgba(185,232,248,.55)');
    g.addColorStop(1, 'rgba(255,255,255,.98)');
    c.fillStyle = g;
    c.fill(forma);
    c.restore();
    c.fillStyle = 'rgba(255,255,255,.96)';
    c.beginPath();
    c.ellipse(x - r * 0.32, y - r * 0.4, r * 0.27, r * 0.19, -0.6, 0, Math.PI * 2);
    c.fill();
  };
  const azar = (n) => { const s = Math.sin(n * 91.7 + w) * 43758.5; return s - Math.floor(s); };
  for (let i = 0; i < 26; i++) {
    const r = 1.4 + 4.6 * azar(i) ** 2;
    const a = azar(i + 50) ** 1.7;
    if (i % 2) gota(w - 16 - a * w * 0.5, h - M / 2 + (azar(i + 9) - 0.5) * 3, r);
    else if (i % 4) gota(w - M / 2 + (azar(i + 9) - 0.5) * 3, h - 16 - a * h * 0.5, r);
    else gota(M / 2 + (azar(i + 9) - 0.5) * 3, h - 14 - a * h * 0.4, r * 0.8);
  }
}
