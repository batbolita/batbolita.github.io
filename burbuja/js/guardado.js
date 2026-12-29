// Lo que se recuerda entre visitas. Vive en localStorage; si falla, la web
// funciona igual, solo que al recargar se empieza de cero.

import { HITOS } from './mundo.js';

const CLAVE = 'burbuja:v1';
export const HORAS_SACIADO = 3;
export const BOCADOS = 3; // escamas que se come un pez para quedar lleno

const INICIALES = [
  { id: 'mandarino', especie: 'mandarino', nombre: 'Clementina' },
  { id: 'celeste', especie: 'celeste', nombre: 'Rayo' },
  { id: 'limon', especie: 'limon', nombre: 'Limoncello' },
];
const NOMBRES = { farolillo: 'Verbena', menta: 'Poleo', globo: 'Hipo', cometa: 'Estela' };

const pezNuevo = (d) => ({ ...d, nacido: Date.now(), dias: 0, ultimoDia: '', bocados: 0, comio: 0 });
const inicial = () => ({
  gotas: 0,        // recogidas, sin regar todavía
  regadas: 0,      // las que ya han caído en la isla; nunca bajan
  visita: '',      // último día que se abrió
  sonido: true,
  peces: INICIALES.map(pezNuevo),
  partidas: [],    // las cinco mejores: { id, puntos, fecha }
  ventanas: {},    // dónde se dejó cada ventana
});

export const estado = inicial();

// #isla-300 enseña la isla con esas gotas, sin tocar lo guardado.
const prueba = /^#isla-(\d{1,4})$/.exec(location.hash);
export const enPrueba = Boolean(prueba);

const numero = (v, max = 1e7) => (Number.isFinite(v) && v >= 0 ? Math.min(v, max) : 0);
const texto = (v, max = 40) => (typeof v === 'string' ? v.slice(0, max) : '');

function aplicar(d) {
  if (!d || typeof d !== 'object') return;
  estado.gotas = Math.floor(numero(d.gotas));
  estado.regadas = Math.floor(numero(d.regadas));
  estado.visita = texto(d.visita);
  estado.sonido = d.sonido !== false;
  if (Array.isArray(d.peces)) {
    const conocidos = [...INICIALES.map((p) => p.id), ...Object.keys(NOMBRES)];
    for (const p of d.peces) {
      if (!p || !conocidos.includes(p.id)) continue;
      const limpio = {
        id: p.id, especie: p.id, nombre: texto(p.nombre, 16),
        nacido: numero(p.nacido, Date.now()), dias: Math.floor(numero(p.dias)),
        ultimoDia: texto(p.ultimoDia), bocados: numero(p.bocados, BOCADOS), comio: numero(p.comio, Date.now()),
      };
      const ya = estado.peces.find((x) => x.id === p.id);
      if (ya) Object.assign(ya, limpio); // el mismo objeto: la pecera lo está usando
      else estado.peces.push(limpio);
    }
  }
  if (Array.isArray(d.partidas)) {
    estado.partidas = d.partidas
      .filter((p) => p && Number.isFinite(p.puntos))
      .map((p) => ({ id: texto(p.id), puntos: numero(p.puntos), fecha: numero(p.fecha) }))
      .sort((a, b) => b.puntos - a.puntos).slice(0, 5);
  }
  if (d.ventanas && typeof d.ventanas === 'object') {
    for (const [id, v] of Object.entries(d.ventanas)) {
      if (v && Number.isFinite(v.x) && Number.isFinite(v.y)) estado.ventanas[id] = { x: v.x, y: v.y };
    }
  }
}

export function cargar() {
  if (enPrueba) {
    estado.regadas = Number(prueba[1]);
    estado.gotas = 40;
  } else {
    try { aplicar(JSON.parse(localStorage.getItem(CLAVE))); } catch { /* se empieza de cero */ }
  }
  desbloquearPeces();
  // Otra pestaña ha guardado algo: se recoge para no pisarlo.
  addEventListener('storage', (e) => {
    if (e.key !== CLAVE || !e.newValue || enPrueba) return;
    try { aplicar(JSON.parse(e.newValue)); avisarCambio(); } catch { /* nada */ }
  });
}

export function guardar() {
  if (!enPrueba) {
    try { localStorage.setItem(CLAVE, JSON.stringify(estado)); } catch { /* sin guardado */ }
  }
  avisarCambio();
}

const avisarCambio = () => document.dispatchEvent(new Event('burbuja:cambio'));
export const alCambiar = (f) => document.addEventListener('burbuja:cambio', f);

// ---------- Reglas del mundo ----------

export const hoy = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

// Devuelve true si es la primera vez que se abre en el día de hoy (y no es el estreno).
export function fichar() {
  const dia = hoy();
  if (estado.visita === dia) return false;
  const vuelve = estado.visita !== '';
  estado.visita = dia;
  guardar();
  return vuelve;
}

export function regar() {
  const n = estado.gotas;
  estado.regadas += n;
  estado.gotas = 0;
  desbloquearPeces();
  guardar();
  return n;
}

function desbloquearPeces() {
  for (const h of HITOS) {
    if (h.pez && estado.regadas >= h.gotas && !estado.peces.some((p) => p.id === h.pez)) {
      estado.peces.push(pezNuevo({ id: h.pez, especie: h.pez, nombre: NOMBRES[h.pez] }));
    }
  }
}

export const siguienteHito = () => HITOS.find((h) => h.gotas > estado.regadas) || null;

export const tieneHambre = (p) => Date.now() - p.comio > HORAS_SACIADO * 3600e3;

// Un bocado. Devuelve true cuando el pez queda lleno.
export function comer(p) {
  p.bocados += 1;
  if (p.bocados < BOCADOS) return false;
  p.bocados = 0;
  p.comio = Date.now();
  if (p.ultimoDia !== hoy()) { // se crece una vez por día real
    p.ultimoDia = hoy();
    p.dias += 1;
  }
  return true;
}

export const crecido = (p) => 1 - Math.exp(-p.dias / 7); // de 0 (alevín) a 1
export const talla = (p) => 0.62 + 0.5 * crecido(p);
export const edad = (p) => (p.dias < 3 ? 'Alevín' : p.dias < 8 ? 'Joven' : p.dias < 16 ? 'Adulto' : 'Veterano');

// La partida se apunta desde el primer punto, por si se cierra a medias.
export function apuntarPartida(id, puntos) {
  const lista = estado.partidas.filter((p) => p.id !== id);
  if (puntos > 0) lista.push({ id, puntos, fecha: Date.now() });
  estado.partidas = lista.sort((a, b) => b.puntos - a.puntos).slice(0, 5);
  guardar();
}
