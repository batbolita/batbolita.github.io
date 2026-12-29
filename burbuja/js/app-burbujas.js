// Ventana «Burbujas»: lanza una pompa desde abajo; si junta tres o más iguales,
// revientan, y las que se quedan sueltas salen flotando.

import { registrar } from './ventanas.js';
import { estado, alCambiar, apuntarPartida } from './guardado.js';
import { dibujarOrbe, dibujarPompa } from './dibujos.js';
import { pompitas, calma } from './efectos.js';
import { ganarGotas } from './gotas.js';
import { sonar } from './sonido.js';

// Medidas del tablero, en unidades propias (se escalan al tamaño real).
const R = 20, COLS = 9, ANCHO = COLS * R * 2, PASO = R * Math.sqrt(3);
const FILAS = 11; // si una pompa se pega en la fila 11, se acaba
const LIMITE = R * 2 + (FILAS - 1) * PASO;
const ALTO = LIMITE + 88;
const BOCA = { x: ANCHO / 2, y: ALTO - 34 };
const VELOCIDAD = 820;
const FALLOS = 5; // fallos seguidos antes de que baje una fila
const PUNTOS_POR_GOTA = 200, TOPE_GOTAS = 15;

// Cada color lleva su dibujo, para no depender solo del color.
const COLORES = [
  { nombre: 'azul', c: ['#a6f4ff', '#2ea6ff', '#0a56d6'], dibujo: gotita },
  { nombre: 'verde', c: ['#e4ff8a', '#6ad82a', '#128a1e'], dibujo: hoja },
  { nombre: 'naranja', c: ['#ffe98a', '#ff9d1f', '#e0560a'], dibujo: sol },
  { nombre: 'rosa', c: ['#ffd3ea', '#ff5fa8', '#cc1469'], dibujo: flor },
  { nombre: 'morada', c: ['#ecd6ff', '#a06bff', '#5a24c4'], dibujo: luna },
  { nombre: 'blanca', c: ['#ffffff', '#c9dbe8', '#7795ad'], dibujo: rombo },
];

function gotita(c, r) { c.moveTo(0, -r * 1.15); c.bezierCurveTo(r * 0.2, -r * 0.6, r * 0.75, -r * 0.1, r * 0.75, r * 0.3); c.arc(0, r * 0.3, r * 0.75, 0, Math.PI); c.bezierCurveTo(-r * 0.75, -r * 0.1, -r * 0.2, -r * 0.6, 0, -r * 1.15); }
function hoja(c, r) { c.moveTo(-r * 0.85, r * 0.85); c.quadraticCurveTo(-r * 1.1, -r * 0.9, r * 0.95, -r * 0.95); c.quadraticCurveTo(r * 1.05, r * 1.05, -r * 0.85, r * 0.85); }
function sol(c, r) { for (let i = 0; i < 16; i++) { const a = (i * Math.PI) / 8, k = i % 2 ? r * 0.62 : r * 1.1; c.lineTo(Math.cos(a) * k, Math.sin(a) * k); } c.closePath(); }
function flor(c, r) { for (let i = 0; i < 5; i++) { const a = (i * Math.PI * 2) / 5 - Math.PI / 2; c.moveTo(Math.cos(a) * r * 0.55 + r * 0.45, Math.sin(a) * r * 0.55); c.arc(Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.55, r * 0.45, 0, Math.PI * 2); } }
function luna(c, r) { c.arc(0, 0, r, 0.6, Math.PI * 1.75); c.quadraticCurveTo(-r * 0.35, r * 0.05, Math.cos(0.6) * r, Math.sin(0.6) * r); }
function rombo(c, r) { c.moveTo(0, -r * 1.1); c.lineTo(r * 0.85, 0); c.lineTo(0, r * 1.1); c.lineTo(-r * 0.85, 0); c.closePath(); }

const sellos = COLORES.map(({ c: [claro, medio, oscuro], dibujo }) => {
  const l = document.createElement('canvas');
  l.width = l.height = 96;
  const c = l.getContext('2d');
  c.translate(48, 48);
  dibujarOrbe(c, 45, claro, medio, oscuro, (k, r) => {
    k.save();
    k.translate(0, r * 0.24);
    k.fillStyle = 'rgba(255,255,255,.94)';
    k.shadowColor = oscuro;
    k.shadowBlur = 5;
    k.beginPath();
    dibujo(k, r * 0.38);
    k.fill();
    k.restore();
  });
  return l;
});

// La partida sigue viva aunque se cierre la ventana.
let partida = null;

function nuevaPartida() {
  partida = {
    id: String(Date.now()), puntos: 0, nivel: 0, fallos: 0, gotas: 0, acabada: false,
    filas: [], par: 0, angulo: 0, tiro: null, sueltas: [], actual: 0, otra: 0, mensaje: '', anuncio: 0,
  };
  subirNivel();
}

function subirNivel() {
  const p = partida;
  p.nivel += 1;
  p.fallos = 0;
  p.filas = [];
  p.par = 0;
  p.colores = Math.min(COLORES.length, 3 + p.nivel);
  for (let f = 0; f < Math.min(7, 4 + Math.floor(p.nivel / 2)); f++) p.filas.push(filaNueva(f));
  p.actual = elegirColor();
  p.otra = elegirColor();
  p.mensaje = p.nivel > 1 ? `Nivel ${p.nivel}` : '';
  p.anuncio = 1.6;
}

const desplazada = (f) => (f + partida.par) % 2 === 1;
const huecos = (f) => (desplazada(f) ? COLS - 1 : COLS);
const centro = (f, k) => ({ x: R + k * R * 2 + (desplazada(f) ? R : 0), y: R + f * PASO });
const hay = (f, k) => partida.filas[f]?.[k] ?? -1;

function filaNueva(f) {
  // De dos en dos, para que siempre haya con qué empezar.
  let color = 0;
  return Array.from({ length: huecos(f) }, (_, i) => {
    if (i === 0 || Math.random() < 0.52) color = Math.floor(Math.random() * partida.colores);
    return color;
  });
}

function elegirColor() {
  const vivos = [...new Set(partida.filas.flat().filter((k) => k >= 0))];
  return vivos.length ? vivos[Math.floor(Math.random() * vivos.length)] : Math.floor(Math.random() * partida.colores);
}

function vecinas(f, k) {
  const d = desplazada(f) ? 0 : -1;
  return [[f, k - 1], [f, k + 1], [f - 1, k + d], [f - 1, k + d + 1], [f + 1, k + d], [f + 1, k + d + 1]]
    .filter(([a, b]) => hay(a, b) >= 0);
}

function grupo(inicio, vale) {
  const vistas = new Map(inicio.map((p) => [p.join(), p]));
  const cola = [...inicio];
  while (cola.length) {
    for (const v of vecinas(...cola.pop())) {
      if (vistas.has(v.join()) || !vale(...v)) continue;
      vistas.set(v.join(), v);
      cola.push(v);
    }
  }
  return [...vistas.values()];
}

registrar('burbujas', {
  titulo: 'Burbujas',
  ancho: 596,
  sitio: [0.5, 0.4],
  montar(cuerpo) {
    cuerpo.classList.add('juego');
    cuerpo.innerHTML = `
      <div class="tablero">
        <canvas tabindex="0" role="img" aria-label="Tablero de Burbujas. Flechas a los lados para apuntar, espacio para lanzar."></canvas>
        <div class="fin panel" hidden>
          <p class="puntazo"></p>
          <p class="detalle"></p>
          <button class="gel verde" type="button">Nueva partida</button>
        </div>
      </div>
      <div class="lateral">
        <dl>
          <div><dt>Puntos</dt><dd id="puntos">0</dd></div>
          <div><dt>Récord</dt><dd id="record">0</dd></div>
          <div><dt>Nivel</dt><dd id="nivel">1</dd></div>
        </dl>
        <p class="nota ayuda">Junta tres iguales o más y revientan. Apunta con el ratón o el dedo y suelta; con el teclado, flechas y espacio.</p>
        <div class="mejores panel"><h3>Tus mejores</h3><ol></ol></div>
        <button class="gel azul" type="button" id="empezar">Nueva partida</button>
      </div>
      <p class="solo-lector" role="status"></p>`;
    const caja = cuerpo.querySelector('.tablero');
    const lienzo = caja.querySelector('canvas');
    const c = lienzo.getContext('2d');
    const fin = cuerpo.querySelector('.fin');
    const voz = cuerpo.querySelector('[role=status]');
    const teclas = new Set();
    let escala = 1, fondo = null;

    if (!partida || partida.acabada) nuevaPartida();

    const cifra = (n) => n.toLocaleString('es-ES', { useGrouping: 'always' });
    const poner = () => {
      cuerpo.querySelector('#puntos').textContent = cifra(partida.puntos);
      cuerpo.querySelector('#record').textContent = cifra(estado.partidas[0]?.puntos || 0);
      cuerpo.querySelector('#nivel').textContent = partida.nivel;
      cuerpo.querySelector('.mejores ol').innerHTML = estado.partidas.length
        ? estado.partidas.map((p) => `<li${p.id === partida.id ? ' class="esta"' : ''}><b>${cifra(p.puntos)}</b> <span>${new Date(p.fecha).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })}</span></li>`).join('')
        : '<li class="vacio">Aquí saldrán tus récords.</li>';
      fin.hidden = !partida.acabada;
    };

    const empezar = () => { nuevaPartida(); poner(); lienzo.focus({ preventScroll: true }); };
    cuerpo.querySelector('#empezar').addEventListener('click', empezar);
    fin.querySelector('button').addEventListener('click', empezar);

    const medir = () => {
      const d = Math.min(2, devicePixelRatio || 1);
      const w = lienzo.clientWidth;
      if (!w || lienzo.width === Math.round(w * d)) return;
      lienzo.width = Math.round(w * d);
      lienzo.height = Math.round((w * d * ALTO) / ANCHO);
      escala = lienzo.width / ANCHO;
      fondo = null;
    };

    const enPantalla = (x, y) => {
      const r = lienzo.getBoundingClientRect();
      return [r.left + (x / ANCHO) * r.width, r.top + (y / ALTO) * r.height];
    };

    // ----- Reglas -----

    function lanzar() {
      const p = partida;
      if (p.tiro || p.acabada) return;
      p.tiro = { x: BOCA.x, y: BOCA.y, vx: Math.sin(p.angulo) * VELOCIDAD, vy: -Math.cos(p.angulo) * VELOCIDAD, color: p.actual };
      p.actual = p.otra;
      p.otra = elegirColor();
      sonar.lanzar();
    }

    function avanzarTiro(dt) {
      const t = partida.tiro;
      const pasos = Math.ceil((VELOCIDAD * dt) / 6);
      for (let i = 0; i < pasos; i++) {
        t.x += (t.vx * dt) / pasos;
        t.y += (t.vy * dt) / pasos;
        if (t.x < R) { t.x = 2 * R - t.x; t.vx = -t.vx; }
        if (t.x > ANCHO - R) { t.x = 2 * (ANCHO - R) - t.x; t.vx = -t.vx; }
        if (t.y <= R || toca(t.x, t.y)) { pegar(t); return; }
      }
    }

    function toca(x, y) {
      return partida.filas.some((fila, f) => fila.some((k, i) => {
        if (k < 0) return false;
        const q = centro(f, i);
        return Math.hypot(q.x - x, q.y - y) < R * 1.72;
      }));
    }

    function pegar(t) {
      const p = partida;
      p.tiro = null;
      // El hueco libre más cercano que toque algo (o el techo).
      let sitio = null, mejor = Infinity;
      for (let f = 0; f <= p.filas.length; f++) {
        for (let k = 0; k < huecos(f); k++) {
          if (hay(f, k) >= 0 || (f > 0 && !vecinas(f, k).length)) continue;
          const q = centro(f, k);
          const d = Math.hypot(q.x - t.x, q.y - t.y);
          if (d < mejor) { mejor = d; sitio = [f, k]; }
        }
      }
      const [f, k] = sitio;
      if (!p.filas[f]) p.filas[f] = Array(huecos(f)).fill(-1);
      p.filas[f][k] = t.color;

      const iguales = grupo([sitio], (a, b) => hay(a, b) === t.color);
      if (iguales.length >= 3) {
        iguales.forEach(([a, b], i) => {
          const q = centro(a, b);
          p.filas[a][b] = -1;
          pompitas(...enPantalla(q.x, q.y), 4, 8);
          sonar.reventar(i);
        });
        // Las que ya no cuelgan del techo salen flotando.
        const techo = p.filas[0].map((v, i) => [0, i]).filter(([a, b]) => hay(a, b) >= 0);
        const sujetas = new Set(grupo(techo, () => true).map(String));
        let libres = 0;
        p.filas.forEach((fila, a) => fila.forEach((v, b) => {
          if (v < 0 || sujetas.has(String([a, b]))) return;
          const q = centro(a, b);
          p.sueltas.push({ x: q.x, y: q.y, color: v, t: 0, dx: (Math.random() - 0.5) * 60 });
          fila[b] = -1;
          libres += 1;
        }));
        sumar(iguales.length * 10 + (iguales.length - 3) * 10 + libres * 25);
        voz.textContent = `Revientan ${iguales.length + libres}. ${p.puntos} puntos.`;
      } else {
        sonar.pegar();
        p.fallos += 1;
        if (p.fallos >= FALLOS) {
          p.fallos = 0;
          p.par ^= 1;
          p.filas.unshift([]);
          p.filas[0] = filaNueva(0);
          voz.textContent = 'Baja una fila.';
        }
      }
      while (p.filas.length && p.filas.at(-1).every((v) => v < 0)) p.filas.pop();
      if (!p.filas.length) {
        sumar(300);
        subirNivel();
        sonar.brote();
        poner();
      } else if (p.filas.length >= FILAS) {
        acabar();
      }
      // El color que espera puede haberse agotado.
      const vivos = new Set(p.filas.flat());
      if (!vivos.has(p.actual)) p.actual = elegirColor();
      if (!vivos.has(p.otra)) p.otra = elegirColor();
    }

    function sumar(n) {
      const p = partida;
      p.puntos += n;
      const toca = Math.min(TOPE_GOTAS, Math.floor(p.puntos / PUNTOS_POR_GOTA));
      if (toca > p.gotas) {
        const [x, y] = enPantalla(BOCA.x, BOCA.y - 60);
        ganarGotas(toca - p.gotas, x, y);
        p.gotas = toca;
      }
      apuntarPartida(p.id, p.puntos);
      poner();
    }

    function acabar() {
      const p = partida;
      p.acabada = true;
      sonar.fin();
      const record = p.puntos > 0 && estado.partidas[0]?.id === p.id;
      fin.querySelector('.puntazo').textContent = `${cifra(p.puntos)} puntos`;
      const gotas = p.gotas === 0 ? 'Esta vez sin gotas.' : p.gotas === 1 ? 'Has ganado 1 gota.' : `Has ganado ${p.gotas} gotas.`;
      fin.querySelector('.detalle').textContent = `${record ? 'Es tu mejor partida. ' : 'Las pompas han llegado abajo. '}${gotas}`;
      poner();
      if (cuerpo.contains(document.activeElement)) fin.querySelector('button').focus({ preventScroll: true });
    }

    // ----- Mandos -----

    const apuntar = (e) => {
      const r = lienzo.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * ANCHO - BOCA.x;
      const y = BOCA.y - ((e.clientY - r.top) / r.height) * ALTO;
      partida.angulo = Math.max(-1.35, Math.min(1.35, Math.atan2(x, Math.max(6, y))));
    };
    lienzo.addEventListener('pointermove', apuntar);
    lienzo.addEventListener('pointerdown', (e) => { lienzo.setPointerCapture(e.pointerId); apuntar(e); });
    lienzo.addEventListener('pointerup', (e) => { if (e.button === 0) { apuntar(e); lanzar(); } });
    lienzo.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { teclas.add(e.key); e.preventDefault(); }
      if ((e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowUp') && !e.repeat) { e.preventDefault(); lanzar(); }
    });
    lienzo.addEventListener('keyup', (e) => teclas.delete(e.key));
    lienzo.addEventListener('blur', () => teclas.clear());

    // ----- Dibujo -----

    const bola = (color, x, y, r = R) => c.drawImage(sellos[color], x - r, y - r, r * 2, r * 2);

    function guia() {
      let x = BOCA.x, y = BOCA.y, vx = Math.sin(partida.angulo) * 5;
      const vy = -Math.cos(partida.angulo) * 5;
      for (let i = 0; i < 260; i++) {
        x += vx; y += vy;
        if (x < R || x > ANCHO - R) { vx = -vx; x += vx; }
        if (y < R || toca(x, y)) break;
        if (i > 5 && i % 4 === 0) {
          c.globalAlpha = Math.max(0.25, 0.95 - i / 150);
          c.beginPath(); c.arc(x, y, 2.6, 0, Math.PI * 2); c.fill();
        }
      }
      c.globalAlpha = 1;
    }

    let vivo = true;
    alCambiar(() => { if (vivo) poner(); });
    poner();

    return {
      alMedir: medir,
      alCerrar() { vivo = false; },
      alCuadro(t, dt) {
        const p = partida;
        if (teclas.has('ArrowLeft')) p.angulo = Math.max(-1.35, p.angulo - dt * 1.5);
        if (teclas.has('ArrowRight')) p.angulo = Math.min(1.35, p.angulo + dt * 1.5);
        if (p.tiro) avanzarTiro(dt);

        c.setTransform(1, 0, 0, 1, 0, 0);
        fondo ??= pintarFondo(lienzo.width, lienzo.height);
        c.drawImage(fondo, 0, 0);
        c.setTransform(escala, 0, 0, escala, 0, 0);

        c.fillStyle = '#fff';
        if (!p.acabada) guia();
        p.filas.forEach((fila, f) => fila.forEach((v, k) => {
          if (v < 0) return;
          const q = centro(f, k);
          bola(v, q.x, q.y);
        }));
        p.sueltas = p.sueltas.filter((s) => {
          s.t += dt;
          if (s.t > 0.75) { pompitas(...enPantalla(s.x, s.y), 3, 6); return false; }
          s.x += s.dx * dt;
          s.y -= (calma.matches ? 10 : 90) * s.t * dt;
          c.globalAlpha = 0.9;
          bola(s.color, s.x, s.y, R * (1 + s.t * 0.2));
          c.globalAlpha = 1;
          return true;
        });
        if (p.tiro) bola(p.tiro.color, p.tiro.x, p.tiro.y);

        // Lanzador: la pompa lista, la siguiente y los fallos que quedan.
        dibujarPompa(c, BOCA.x, BOCA.y, R * 1.42);
        if (!p.acabada) bola(p.actual, BOCA.x, BOCA.y);
        bola(p.otra, BOCA.x - 74, BOCA.y + 8, R * 0.66);
        for (let i = 0; i < FALLOS; i++) {
          c.fillStyle = i < FALLOS - p.fallos ? '#eaffff' : 'rgba(234,255,255,.25)';
          c.beginPath(); c.arc(BOCA.x + 58 + i * 15, BOCA.y + 8, 4.6, 0, Math.PI * 2); c.fill();
        }
        if (p.anuncio > 0 && p.mensaje) {
          p.anuncio -= dt;
          c.globalAlpha = Math.min(1, p.anuncio * 2);
          c.font = '800 44px Burbuja, sans-serif';
          c.textAlign = 'center';
          c.lineWidth = 8;
          c.lineJoin = 'round';
          c.strokeStyle = '#06468a';
          c.strokeText(p.mensaje, ANCHO / 2, ALTO * 0.62);
          c.fillStyle = '#fff';
          c.fillText(p.mensaje, ANCHO / 2, ALTO * 0.62);
          c.globalAlpha = 1;
        }
      },
    };
  },
});

function pintarFondo(w, h) {
  const l = document.createElement('canvas');
  l.width = w;
  l.height = h;
  const c = l.getContext('2d');
  const g = c.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#0f86d2');
  g.addColorStop(0.55, '#0a57ad');
  g.addColorStop(1, '#06317c');
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  for (let i = 0; i < 5; i++) { // rayos de luz
    const x = w * (0.1 + i * 0.22), a = w * (0.05 + 0.03 * (i % 3));
    const r = c.createLinearGradient(0, 0, 0, h * 0.9);
    r.addColorStop(0, 'rgba(170,255,250,.2)');
    r.addColorStop(1, 'rgba(170,255,250,0)');
    c.fillStyle = r;
    c.beginPath(); c.moveTo(x, 0); c.lineTo(x + a, 0); c.lineTo(x + a * 1.6 - w * 0.16, h); c.lineTo(x - a - w * 0.16, h); c.fill();
  }
  // Raya a la que no deben llegar
  const y = ((LIMITE - R * 0.2) / ALTO) * h;
  c.strokeStyle = 'rgba(255,255,255,.45)';
  c.lineWidth = Math.max(1, w / 260);
  c.setLineDash([w / 60, w / 50]);
  c.beginPath(); c.moveTo(w * 0.02, y); c.lineTo(w * 0.98, y); c.stroke();
  return l;
}
