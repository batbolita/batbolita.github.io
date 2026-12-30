// Recreativos Burbuja: pasear por la sala, elegir máquina y jugar.

import { JUEGOS } from './juegos.js';
import { crearMaquina, instrucciones } from './maquina.js';
import { crearMandos } from './mandos.js';
import { crearSala, PASO } from './sala.js';
import { crearSalaSimple } from './sala-simple.js';
import { despertarSonido, sonar } from './sonido.js';
import { cargar, estado, guardar, mejor } from './guardado.js';
import { AN, AL, limita } from './pantalla.js';

const $ = (s) => document.querySelector(s), cuerpo = document.body;
const calma = matchMedia('(prefers-reduced-motion: reduce)').matches;
const pasillo = $('#pasillo'), ficha = $('#ficha'), puesto = $('#puesto'), cristal = $('#cristal'), lista = $('#lista');
let lienzo = $('#sala');
cargar();

// ---------- La sala ----------
const miles = (n) => n.toLocaleString('es-ES');
JUEGOS.forEach((j, i) => {
  const li = document.createElement('li'), b = document.createElement('button');
  b.type = 'button'; b.dataset.i = i; li.append(b); pasillo.firstElementChild.append(li);
});
const maquinas = [...pasillo.querySelectorAll('button')];
let sala;
try { if (/[?&]simple/.test(location.search)) throw new Error('pedida sin WebGL'); sala = crearSala(lienzo, JUEGOS, { calma }); } catch (e) {
  console.warn('Sala sencilla:', e.message);
  const otro = lienzo.cloneNode(); lienzo.replaceWith(otro); lienzo = otro;
  sala = crearSalaSimple(lienzo, JUEGOS, { calma, botones: maquinas });
}
lienzo.addEventListener('webglcontextlost', () => location.reload());

const mandos = crearMandos();
const v = { w: 0, h: 0, dpr: 1, ppm: 280, camX: 0, centro: 1.1, sel: 0, dentro: 0, activa: 0, rect: { x: 0, y: 0, w: 1, h: 1 }, maquina: null, mando: null, tactil: false, t: 0 };
v.tactil = mandos.tactil;
let maquina = null, viaje = 0, topeDpr = 2;

function mide() {
  v.w = innerWidth; v.h = innerHeight; v.dpr = Math.min(devicePixelRatio || 1, topeDpr);
  const vertical = v.h > v.w, alto = vertical ? 3.75 : 3.45;
  v.ppm = v.h / alto; v.centro = vertical ? 1.12 : 1.16;
  const raiz = document.documentElement.style;
  raiz.setProperty('--paso', `${PASO * v.ppm}px`); raiz.setProperty('--alto', `${1.95 * v.ppm}px`); raiz.setProperty('--pie', `${v.h / 2 - v.centro * v.ppm}px`);
  if (maquina) colocaPantalla();
}

function colocaPantalla() {
  const j = maquina.juego, vertical = v.h >= v.w, arriba = v.h < 480 ? 8 : 58;
  let abajo = v.h < 480 ? 8 : Math.min(230, v.h * 0.21), lados = 0;
  if (mandos.tactil) {
    const pad = ['cruz', 'nave', 'lados'].includes(j.mando);
    if (vertical) abajo = j.mando === 'lados' && !j.botones ? 104 : pad ? 176 : j.mando === 'apunta' && j.botones[1] ? 118 : 24; else { abajo = 8; lados = pad ? 190 : 100; }
  }
  const h = Math.floor(Math.min(v.h - arriba - abajo, ((v.w - lados * 2) * AL) / AN)), w = Math.floor((h * AN) / AL), hueco = v.h - arriba - abajo - h;
  v.rect = { x: Math.round((v.w - w) / 2), y: Math.round(arriba + Math.min(hueco / 2, vertical ? hueco * 0.4 : hueco / 2)), w, h };
  Object.assign(cristal.style, { left: `${v.rect.x}px`, top: `${v.rect.y}px`, width: `${w}px`, height: `${h}px` });
  puesto.style.setProperty('--sube', vertical && mandos.tactil ? `${Math.max(0, (v.h - v.rect.y - h - 168) / 2)}px` : '0px');
}

function elige(i) {
  v.sel = i; const j = JUEGOS[i], m = mejor(j.id);
  ficha.style.setProperty('--a', j.mueble.a);
  ficha.querySelector('h2').textContent = j.nombre;
  ficha.querySelector('p').textContent = m ? `${j.lema}. Tu récord: ${miles(m)}` : `${j.lema}.`;
  $('#jugar').setAttribute('aria-label', `Jugar a ${j.nombre}`);
  $('#antes').disabled = i === 0; $('#despues').disabled = i === JUEGOS.length - 1;
  maquinas.forEach((b, k) => { b.tabIndex = k === i ? 0 : -1; });
}
const nombra = () => maquinas.forEach((b, i) => { const j = JUEGOS[i], m = mejor(j.id); b.setAttribute('aria-label', `${j.nombre}. ${j.lema}.${m ? ` Récord: ${miles(m)}.` : ''}`); });
const ve = (i, suave = true) => { i = limita(i, 0, JUEGOS.length - 1); pasillo.scrollTo({ left: i * PASO * v.ppm, behavior: suave && !calma ? 'smooth' : 'instant' }); return i; };

function camina() {
  v.camX = pasillo.scrollLeft / v.ppm;
  const i = limita(Math.round(v.camX / PASO), 0, JUEGOS.length - 1);
  if (i !== v.sel) elige(i);
}
pasillo.addEventListener('scroll', camina, { passive: true });
let rueda = 0, tRueda = 0, meta = 0;
pasillo.addEventListener('wheel', (e) => { // la rueda vertical también pasea
  if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
  e.preventDefault(); if (e.timeStamp - tRueda > 300) { rueda = 0; meta = v.sel; } tRueda = e.timeStamp; rueda += e.deltaY;
  if (Math.abs(rueda) > 50) { meta = ve(meta + Math.sign(rueda)); rueda = 0; }
}, { passive: false });
pasillo.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) entra(Number(b.dataset.i)); });
pasillo.addEventListener('focusin', (e) => { if (e.target.dataset?.i && e.target.matches(':focus-visible')) ve(Number(e.target.dataset.i)); });
$('#antes').onclick = () => { despertarSonido(); sonar.paso(); ve(v.sel - 1); };
$('#despues').onclick = () => { despertarSonido(); sonar.paso(); ve(v.sel + 1); };
$('#jugar').onclick = () => entra(v.sel);

// ---------- Entrar y salir de una máquina ----------
let desde = 0, hasta = 0;
function entra(i) {
  if (maquina) return;
  if (navigator.userActivation?.hasBeenActive !== false) { despertarSonido(); sonar.moneda(); }
  const j = JUEGOS[i]; ve(i, false); elige(i); v.camX = i * PASO;
  maquina = crearMaquina(j, { calma }); maquina.tactil = mandos.tactil; v.maquina = maquina; v.activa = i; mandos.limpia();
  estado.ultimo = j.id; guardar();
  cuerpo.dataset.modo = 'juego'; cuerpo.dataset.mando = j.mando; cuerpo.toggleAttribute('data-tactil', mandos.tactil);
  puesto.hidden = false; puesto.style.setProperty('--a', j.mueble.a); $('#salir').hidden = $('#pausa').hidden = false; $('#todas').hidden = true;
  for (const [k, l] of [['a', 0], ['b', 1]]) { const b = $(`#botones [data-b=${k}]`); b.hidden = !j.botones?.[l] || (['desliza', 'toque', 'cursor'].includes(j.mando)) || (k === 'a' && (j.mando === 'apunta' || j.id === 'salida')); b.querySelector('span').textContent = j.botones?.[l] || ''; }
  cristal.setAttribute('aria-label', `${j.nombre}. ${instrucciones(j, mandos.tactil).join(' ')} Flechas para moverte, espacio para el botón principal, X para el segundo, P para la pausa y Escape para salir.`);
  colocaPantalla(); viaje = 1; desde = v.dentro; hasta = 1; cristal.focus({ preventScroll: true });
  try { if (location.hash.slice(1) !== j.id) location.hash = j.id; } catch { /* marco sin dirección propia */ }
}
function sal() {
  if (!maquina) return;
  maquina.salir(); maquina = null; v.maquina = null; mandos.limpia(); sonar.menu();
  cuerpo.dataset.modo = 'sala'; puesto.hidden = true; $('#salir').hidden = $('#pausa').hidden = true; $('#todas').hidden = false;
  viaje = 1; desde = v.dentro; hasta = 0; nombra(); elige(v.activa); ve(v.activa, false);
  maquinas[v.activa].focus({ preventScroll: true });
  try { if (location.hash) history.replaceState(null, '', location.pathname + location.search); } catch { /* igual */ }
}
addEventListener('hashchange', () => { const i = JUEGOS.findIndex((j) => j.id === location.hash.slice(1)); if (i < 0) sal(); else if (maquina?.juego.id !== JUEGOS[i].id) { sal(); entra(i); } });
$('#salir').onclick = sal;
$('#pausa').onclick = () => { maquina?.pausa(); cristal.focus({ preventScroll: true }); };
const enPausa = () => { if (maquina?.modo === 'juego') maquina.pausa(); mandos.limpia(); };
addEventListener('blur', enPausa);
document.addEventListener('visibilitychange', () => { if (document.hidden) enPausa(); });

// ---------- Mandos ----------
addEventListener('keydown', (e) => {
  if (lista.open) return;
  if (!maquina) {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); despertarSonido(); sonar.paso(); const i = ve((performance.now() - tRueda < 400 ? meta : v.sel) + (e.key === 'ArrowRight' ? 1 : -1)); meta = i; tRueda = performance.now(); if (pasillo.contains(document.activeElement)) { elige(i); maquinas[i].focus({ preventScroll: true }); } }
    if (e.key === 'Home') ve(0); if (e.key === 'End') ve(JUEGOS.length - 1);
    return;
  }
  if (e.target.closest?.('button') && (e.code === 'Space' || e.code === 'Enter')) return;
  if (e.key === 'Escape') { if (maquina.modo === 'juego') maquina.pausa(); else sal(); return; }
  if (e.code === 'KeyP' && maquina.modo !== 'letras') { maquina.pausa(); return; }
  if (mandos.tecla(e, true, maquina.modo === 'letras')) { e.preventDefault(); despertarSonido(); }
});
addEventListener('keyup', (e) => { mandos.tecla(e, false); });

const enJuego = (e) => { const r = v.rect; return [((e.clientX - r.x) / r.w) * AN, ((e.clientY - r.y) / r.h) * AL]; };
const modoGesto = () => ({ cruz: maquina.juego.mando === 'cruz' && maquina.modo === 'juego', gesto: maquina.juego.gesto });
let dedo = null;
puesto.addEventListener('pointerdown', (e) => {
  if (!maquina || dedo !== null || e.target.closest('[data-b], .pad')) return;
  const [x, y] = enJuego(e), dentro = x >= 0 && y >= 0 && x <= AN && y <= AL;
  if (!dentro && (maquina.modo !== 'juego' || !['toque', 'cruz', 'lados'].includes(maquina.juego.mando))) return;
  despertarSonido(); dedo = e.pointerId; try { puesto.setPointerCapture(dedo); } catch { /* nada */ }
  mandos.puntero('baja', x, y, e, modoGesto()); if (e.button === 2) dedo = null;
});
puesto.addEventListener('pointermove', (e) => { if (!maquina || (dedo !== null && e.pointerId !== dedo) || (dedo === null && e.pointerType !== 'mouse')) return; mandos.puntero('mueve', ...enJuego(e), e, modoGesto()); });
for (const n of ['pointerup', 'pointercancel']) puesto.addEventListener(n, (e) => { if (e.pointerId !== dedo) return; dedo = null; if (maquina) mandos.puntero('sube', ...enJuego(e), e, modoGesto()); });
puesto.addEventListener('contextmenu', (e) => e.preventDefault());
// Botones de pantalla
for (const b of puesto.querySelectorAll('button[data-b]')) {
  const k = b.dataset.b; let mio = null;
  b.addEventListener('pointerdown', (e) => { if (mio !== null) return; e.preventDefault(); mio = e.pointerId; b.setPointerCapture(mio); b.classList.add('on'); despertarSonido(); mandos.pulsa(k); });
  for (const n of ['pointerup', 'pointercancel']) b.addEventListener(n, (e) => { if (e.pointerId !== mio) return; mio = null; b.classList.remove('on'); mandos.suelta(k); });
}
{ // La cruceta: el pulgar puede resbalar de una dirección a otra
  const pad = $('.pad'); let mio = null, on = [];
  const lee = (e) => {
    const r = pad.getBoundingClientRect(), x = e.clientX - r.x - r.width / 2, y = e.clientY - r.y - r.height / 2; let d = [];
    if (Math.hypot(x, y) > 14) { const ocho = maquina?.juego.mando === 'nave'; if (!ocho) d = [Math.abs(x) > Math.abs(y) ? (x < 0 ? 'izq' : 'der') : (y < 0 ? 'arr' : 'aba')]; else { if (Math.abs(x) > Math.abs(y) * 0.41) d.push(x < 0 ? 'izq' : 'der'); if (Math.abs(y) > Math.abs(x) * 0.41) d.push(y < 0 ? 'arr' : 'aba'); } }
    pone(d);
  };
  const pone = (d) => { on.filter((k) => !d.includes(k)).forEach((k) => mandos.suelta(k)); d.filter((k) => !on.includes(k)).forEach((k) => mandos.pulsa(k)); on = d; pad.querySelectorAll('i').forEach((i) => i.classList.toggle('on', d.includes(i.dataset.b))); };
  pad.addEventListener('pointerdown', (e) => { if (mio !== null) return; mio = e.pointerId; pad.setPointerCapture(mio); despertarSonido(); lee(e); });
  pad.addEventListener('pointermove', (e) => { if (e.pointerId === mio) lee(e); });
  for (const n of ['pointerup', 'pointercancel']) pad.addEventListener(n, (e) => { if (e.pointerId === mio) { mio = null; pone([]); } });
}

// ---------- Botones de arriba ----------
const pintaSonido = () => { $('#sonido').setAttribute('aria-pressed', String(!estado.sonido)); $('#sonido').setAttribute('aria-label', estado.sonido ? 'Silenciar' : 'Activar el sonido'); };
$('#sonido').onclick = () => { estado.sonido = !estado.sonido; guardar(); pintaSonido(); despertarSonido(); sonar.menu(); if (maquina) cristal.focus({ preventScroll: true }); };
pintaSonido();
$('#todas').onclick = () => {
  const ul = lista.querySelector('ul'); ul.replaceChildren(...JUEGOS.map((j, i) => {
    const li = document.createElement('li'), b = document.createElement('button'), c = document.createElement('canvas'), s = document.createElement('span'), n = document.createElement('b');
    c.width = j.emblema.width; c.height = j.emblema.height; c.getContext('2d').drawImage(j.emblema, 0, 0); s.textContent = j.nombre; n.textContent = mejor(j.id) ? miles(mejor(j.id)) : '';
    b.type = 'button'; b.append(c, s, n); b.onclick = () => { lista.close(); entra(i); }; li.append(b); return li;
  }));
  lista.showModal();
};
lista.addEventListener('click', (e) => { if (e.target === lista) lista.close(); });

// ---------- Bucle ----------
let antes = 0, lentos = 0, vistos = 0, modoPrevio = '';
function cuadro(ahora) {
  requestAnimationFrame(cuadro);
  const real = Math.min(0.1, (ahora - antes) / 1000 || 0.016); antes = ahora; v.t += real;
  if (viaje) { const f = calma ? 1 : Math.min(1, 1 - viaje + real / 0.95); viaje = 1 - f; const s = f * f * f * (f * (f * 6 - 15) + 10); v.dentro = desde + (hasta - desde) * s; if (f >= 1) { viaje = 0; v.dentro = hasta; } }
  if (maquina) {
    const m = mandos.lee(), n = Math.max(1, Math.ceil(real * 60 - 0.35)); v.mando = { x: m.x, y: m.y, a: m.a || m.raton.abajo, b: m.b };
    for (let i = 0; i < n; i++) maquina.avanzar(real / n, i ? mandos.sostiene(m) : m);
    maquina.pintar(calma && maquina.modo !== 'juego' ? 2 : v.t);
    if (maquina.modo !== modoPrevio) { modoPrevio = maquina.modo; $('#pausa').textContent = modoPrevio === 'pausa' ? 'Seguir' : 'Pausa'; $('#pausa').disabled = !['juego', 'pausa'].includes(modoPrevio); if (modoPrevio === 'tabla') $('#avisos').textContent = `Fin de la partida. ${miles(maquina.puntos)} puntos.`; if (modoPrevio === 'letras') $('#avisos').textContent = 'Entras en la lista. Escribe tres letras.'; }
  }
  sala.pintar(v);
  // Si el equipo no llega, se baja la nitidez poco a poco
  if (!document.hidden && real < 0.09) { vistos += 1; if (real > 0.024) lentos += 1; if (vistos > 90) { if (lentos > 45 && v.dpr > 1) { topeDpr = Math.max(1, v.dpr - 0.35); mide(); } vistos = lentos = 0; } }
}

addEventListener('resize', () => { const i = maquina ? v.activa : v.sel; mide(); ve(i, false); camina(); });
nombra(); mide();
const pedido = JUEGOS.findIndex((j) => j.id === location.hash.slice(1)), ultimo = JUEGOS.findIndex((j) => j.id === estado.ultimo);
elige(0); ve(ultimo < 0 ? (innerWidth > 900 ? 2 : 1) : ultimo, false); camina();
if (pedido >= 0) entra(pedido);
requestAnimationFrame(cuadro);
document.documentElement.dataset.lista = '1';
if (/[?&]prueba/.test(location.search)) window.sala = { v, mandos, get maquina() { return maquina; } };
