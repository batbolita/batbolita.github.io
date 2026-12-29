// Ventana «Burbujas»: lanza una bola desde abajo; si junta tres o más iguales,
// revientan, y las que se quedan sin sujeción caen y estallan en el fondo.
// Aquí están las reglas y los mandos. Las explosiones, en juego-explosiones.js;
// cómo se pinta todo, en juego-pintor.js.

import { registrar } from './ventanas.js';
import { estado, alCambiar, apuntarPartida } from './guardado.js';
import { calma } from './efectos.js';
import { ganarGotas } from './gotas.js';
import { sonar } from './sonido.js';
import { TIPO, TINTES, crearLista, crearPintorGL, crearPintor2D } from './juego-pintor.js';
import { crearExplosiones } from './juego-explosiones.js';

// Medidas del tablero, en unidades propias (se escalan al tamaño real).
const R = 20, COLS = 9, ANCHO = COLS * R * 2, PASO = R * Math.sqrt(3);
const FILAS = 11; // si una pompa se pega en la fila 11, se acaba
const LIMITE = R * 2 + (FILAS - 1) * PASO;
const ALTO = LIMITE + 88;
const BOCA = { x: ANCHO / 2, y: ALTO - 34 };
const ESPERA = { x: BOCA.x - 74, y: BOCA.y + 8, r: R * 0.66 }; // la bola siguiente
const VELOCIDAD = 820;
const FALLOS = 5; // fallos seguidos antes de que baje una fila
const PUNTOS_POR_GOTA = 200, TOPE_GOTAS = 15;

// Los seis colores, por orden: agua, hoja, sol, flor, luna y hielo. Cada uno se
// distingue también por lo que lleva dentro, para no depender solo del color.
const COLORES = 6;

// La partida sigue viva aunque se cierre la ventana.
let partida = null;

function nuevaPartida() {
  partida = {
    id: String(Date.now()), puntos: 0, nivel: 0, fallos: 0, gotas: 0, acabada: false,
    filas: [], par: 0, angulo: 0, tiro: null, sueltas: [], actual: 0, otra: 0, telon: false,
  };
  subirNivel();
}

function subirNivel() {
  const p = partida;
  p.nivel += 1;
  p.fallos = 0;
  p.filas = [];
  p.par = 0;
  p.colores = Math.min(COLORES, 3 + p.nivel);
  for (let f = 0; f < Math.min(7, 4 + Math.floor(p.nivel / 2)); f++) p.filas.push(filaNueva(f));
  p.actual = elegirColor();
  p.otra = elegirColor();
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

// El hueco libre más cercano que toque algo (o el techo).
function huecoPara(x, y) {
  let sitio = null, mejor = Infinity;
  for (let f = 0; f <= partida.filas.length; f++) {
    for (let k = 0; k < huecos(f); k++) {
      if (hay(f, k) >= 0 || (f > 0 && !vecinas(f, k).length)) continue;
      const q = centro(f, k);
      const d = Math.hypot(q.x - x, q.y - y);
      if (d < mejor) { mejor = d; sitio = [f, k]; }
    }
  }
  return sitio;
}

function toca(x, y) {
  return partida.filas.some((fila, f) => Math.abs(R + f * PASO - y) < R * 2 && fila.some((k, i) => {
    if (k < 0) return false;
    const q = centro(f, i);
    return Math.hypot(q.x - x, q.y - y) < R * 1.72;
  }));
}

const { sin, cos, min, max, PI, hypot, atan2 } = Math;
const suave = (x) => { const t = min(1, max(0, x)); return t * t * (3 - 2 * t); };
const rebote = (x) => { const t = min(1, max(0, x)) - 1; return 1 + 2.4 * t ** 3 + 1.4 * t ** 2; }; // llega, se pasa un poco y vuelve
const claro = (color) => TINTES[color].map((v) => 0.55 + 0.45 * v);

registrar('burbujas', {
  titulo: 'Burbujas',
  ancho: 596,
  sitio: [0.5, 0.4],
  montar(cuerpo) {
    cuerpo.classList.add('juego');
    cuerpo.innerHTML = `
      <div class="tablero">
        <canvas tabindex="0" role="img" aria-label="Tablero de Burbujas. Flechas a los lados para apuntar, espacio para lanzar, flecha abajo para cambiar de bola."></canvas>
        <div class="letreros" aria-hidden="true"></div>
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
        <p class="nota ayuda">Junta tres iguales o más y revientan. Apunta con el ratón o el dedo y suelta. Toca la bola pequeña para cambiarla.</p>
        <div class="mejores panel"><h3>Tus mejores</h3><ol></ol></div>
        <button class="gel azul" type="button" id="empezar">Nueva partida</button>
      </div>
      <p class="solo-lector" role="status"></p>`;
    const caja = cuerpo.querySelector('.tablero');
    let lienzo = caja.querySelector('canvas');
    let pintor = crearPintorGL(lienzo, ANCHO, ALTO);
    if (!pintor) { // un lienzo que ya ha probado WebGL no siempre deja usar 2D
      const otro = lienzo.cloneNode();
      lienzo.replaceWith(otro);
      lienzo = otro;
      pintor = crearPintor2D(lienzo, ANCHO);
    }
    const fx = crearExplosiones();
    const lista = crearLista();
    const letreros = caja.querySelector('.letreros');
    const fin = cuerpo.querySelector('.fin');
    const marcador = cuerpo.querySelector('#puntos');
    const voz = cuerpo.querySelector('[role=status]');
    const teclas = new Set();

    // Lo que solo es animación: no afecta a las reglas ni se guarda.
    const muelles = new Map();        // casilla -> cuánto se ha movido de su sitio
    let bajada = 0, veloz = 0;        // el tablero entero cuando baja una fila
    let entrada = 0;                  // las bolas de un nivel nuevo, cayendo a su sitio
    let carga = 1, cambio = 1;        // la bola siguiente, de camino a la boca
    let retroceso = 0, hastaEstela = 0, lentitud = 0, vistos = 0, reloj = 0;
    const vidas = Array(FALLOS).fill(1); // tamaño de cada burbuja de fallo

    if (!partida || partida.acabada) nuevaPartida();
    vistos = partida.puntos;

    const cifra = (n) => n.toLocaleString('es-ES', { useGrouping: 'always' });
    const poner = () => {
      cuerpo.querySelector('#record').textContent = cifra(estado.partidas[0]?.puntos || 0);
      cuerpo.querySelector('#nivel').textContent = partida.nivel;
      cuerpo.querySelector('.mejores ol').innerHTML = estado.partidas.length
        ? estado.partidas.map((p) => `<li${p.id === partida.id ? ' class="esta"' : ''}><b>${cifra(p.puntos)}</b> <span>${new Date(p.fecha).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })}</span></li>`).join('')
        : '<li class="vacio">Aquí saldrán tus récords.</li>';
      fin.hidden = !partida.telon;
    };

    const empezar = () => {
      nuevaPartida();
      fx.vaciar();
      muelles.clear();
      letreros.replaceChildren();
      entrada = bajada = veloz = vistos = 0;
      marcador.textContent = '0';
      poner();
      lienzo.focus({ preventScroll: true });
    };
    cuerpo.querySelector('#empezar').addEventListener('click', empezar);
    fin.querySelector('button').addEventListener('click', empezar);

    const calidad = () => Number(document.documentElement.dataset.calidad ?? 2);
    const medir = () => {
      const d = Math.min([1, 1.6, 2][calidad()] ?? 2, devicePixelRatio || 1);
      const w = Math.round(lienzo.clientWidth * d);
      if (!w || lienzo.width === w) return;
      pintor.medir(w, Math.round((w * ALTO) / ANCHO));
    };

    const enPantalla = (x, y) => {
      const r = lienzo.getBoundingClientRect();
      return [r.left + (x / ANCHO) * r.width, r.top + (y / ALTO) * r.height];
    };

    function letrero(texto, x, y, clase = '') {
      const s = document.createElement('span');
      s.textContent = texto;
      s.className = clase;
      s.style.left = `${(min(ANCHO - 44, max(44, x)) / ANCHO) * 100}%`;
      s.style.top = `${(y / ALTO) * 100}%`;
      setTimeout(() => s.remove(), calma.matches ? 1100 : 1950); // con movimiento reducido no hay animación que acabe
      letreros.append(s);
    }

    // Un golpe empuja a las bolas vecinas; cada una vuelve a su sitio con su muelle.
    function golpe(x, y, fuerza, radio) {
      if (calma.matches) return;
      partida.filas.forEach((fila, f) => fila.forEach((v, k) => {
        if (v < 0) return;
        const q = centro(f, k), dx = q.x - x, dy = q.y - y, d = hypot(dx, dy);
        if (d > radio || d < 1) return;
        const m = muelle(f, k), e = fuerza * (1 - d / radio) ** 1.4;
        m.vx = max(-420, min(420, m.vx + (dx / d) * e));
        m.vy = max(-420, min(420, m.vy + (dy / d) * e));
      }));
    }
    function muelle(f, k) {
      const clave = f * 16 + k;
      if (!muelles.has(clave)) muelles.set(clave, { x: 0, y: 0, vx: 0, vy: 0 });
      return muelles.get(clave);
    }

    // ----- Reglas -----

    function lanzar() {
      const p = partida;
      if (p.tiro || p.acabada) return;
      p.tiro = { x: BOCA.x, y: BOCA.y, vx: sin(p.angulo) * VELOCIDAD, vy: -cos(p.angulo) * VELOCIDAD, color: p.actual, choque: 1 };
      p.actual = p.otra;
      p.otra = elegirColor();
      carga = 0;
      retroceso = 1;
      fx.espuma(BOCA.x + sin(p.angulo) * R, BOCA.y - cos(p.angulo) * R, 9, { ang: p.angulo - PI / 2, v: 190, r: 3 });
      sonar.lanzar();
    }

    function cambiarBola() {
      const p = partida;
      if (p.acabada || carga < 1 || cambio < 1) return;
      [p.actual, p.otra] = [p.otra, p.actual];
      cambio = 0;
      sonar.cambiar();
    }

    function avanzarTiro(dt) {
      const t = partida.tiro;
      const pasos = Math.ceil((VELOCIDAD * dt) / 6);
      for (let i = 0; i < pasos; i++) {
        t.x += (t.vx * dt) / pasos;
        t.y += (t.vy * dt) / pasos;
        const lado = t.x < R ? R : t.x > ANCHO - R ? ANCHO - R : 0;
        if (lado) {
          t.x = 2 * lado - t.x;
          t.vx = -t.vx;
          t.choque = 0;
          fx.espuma(lado === R ? 1 : ANCHO - 1, t.y, 8, { ang: lado === R ? 0 : PI, v: 130, r: 2.4 });
          fx.aro(lado === R ? 2 : ANCHO - 2, t.y, 5, 22);
          sonar.rebote();
        }
        if (t.y <= R || toca(t.x, t.y)) { pegar(t); return; }
      }
      t.choque = min(1, t.choque + dt * 6);
      hastaEstela -= dt;
      if (hastaEstela <= 0) { hastaEstela = 0.014; fx.espuma(t.x - t.vx * 0.018, t.y - t.vy * 0.018, 1, { v: 26, r: 2.6, color: claro(t.color) }); }
    }

    function pegar(t) {
      const p = partida;
      p.tiro = null;
      const sitio = huecoPara(t.x, t.y);
      const [f, k] = sitio;
      const llega = centro(f, k);
      if (!p.filas[f]) p.filas[f] = Array(huecos(f)).fill(-1);
      p.filas[f][k] = t.color;

      const iguales = grupo([sitio], (a, b) => hay(a, b) === t.color);
      if (iguales.length >= 3) {
        // Estallan en cadena desde donde ha dado el tiro
        const cadena = iguales.map(([a, b]) => ({ ...centro(a, b), a, b })).map((q) => ({ ...q, d: hypot(q.x - llega.x, q.y - llega.y) })).sort((q, w) => q.d - w.d);
        const paso = min(0.062, 0.75 / cadena.length), peso = cadena.length > 14 ? 0.35 : cadena.length > 9 ? 0.6 : cadena.length > 5 ? 0.8 : 1;
        cadena.forEach((q, i) => {
          p.filas[q.a][q.b] = -1;
          muelles.delete(q.a * 16 + q.b);
          fx.reventar(t.color, q.x, q.y, {
            rumbo: i ? atan2(llega.y - q.y, llega.x - q.x) : atan2(-t.vy, -t.vx), espera: i * paso, nota: i, peso,
            empuje: i === 0 ? 0.9 : i % 3 === 0 ? 0.5 : 0, alRomper: () => golpe(q.x, q.y, 150, 84),
          });
        });
        // Las que ya no cuelgan del techo se descuelgan.
        const techo = p.filas[0].map((v, i) => [0, i]).filter(([a, b]) => hay(a, b) >= 0);
        const sujetas = new Set(grupo(techo, () => true).map(String));
        const libres = [];
        p.filas.forEach((fila, a) => fila.forEach((v, b) => {
          if (v < 0 || sujetas.has(String([a, b]))) return;
          const q = centro(a, b);
          libres.push({ x: q.x, y: q.y, color: v, vx: (Math.random() - 0.5) * 130, vy: -40 - Math.random() * 60, giro: 0 });
          fila[b] = -1;
          muelles.delete(a * 16 + b);
        }));
        libres.sort((a, b) => b.y - a.y).forEach((q, i) => { q.t = -(cadena.length * paso * 0.6 + 0.1 + i * 0.035); q.nota = i; });
        p.sueltas.push(...libres);
        const ganados = iguales.length * 10 + (iguales.length - 3) * 10;
        const total = iguales.length + libres.length;
        letrero(`+${ganados + (calma.matches ? libres.length * 25 : 0)}`, llega.x, max(26, llega.y), iguales.length > 5 ? 'gordo' : '');
        if (total >= 8) lentitud = 0.42;
        sumar(ganados + libres.length * 25);
        voz.textContent = `Revientan ${total}. ${p.puntos} puntos.`;
      } else {
        const m = muelle(f, k);        // entra desde donde venía y se asienta
        m.x = t.x - llega.x; m.y = t.y - llega.y; m.vx = t.vx * 0.22; m.vy = t.vy * 0.22;
        golpe(llega.x - t.vx * 0.01, llega.y - t.vy * 0.01, 210, 96);
        fx.espuma((t.x + llega.x) / 2, llega.y, 5, { v: 80, r: 2 });
        sonar.pegar();
        p.fallos += 1;
        if (p.fallos >= FALLOS) {
          p.fallos = 0;
          p.par ^= 1;
          p.filas.unshift([]);
          p.filas[0] = filaNueva(0);
          muelles.clear();
          bajada = -PASO;
          veloz = 0;
          sonar.bajar();
          voz.textContent = 'Baja una fila.';
        }
      }
      while (p.filas.length && p.filas.at(-1).every((v) => v < 0)) p.filas.pop();
      if (!p.filas.length) {
        sumar(300);
        subirNivel();
        celebrar();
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

    // Tablero limpio: una bola de cada, en arco, y entran las del nivel nuevo.
    function celebrar() {
      muelles.clear();
      entrada = -0.75;
      if (!calma.matches) {
        for (let i = 0; i < COLORES; i++) {
          const a = PI * (0.12 + (0.76 * i) / (COLORES - 1));
          fx.reventar(i, BOCA.x - cos(a) * 128, 262 - sin(a) * 118, { espera: 0.22 + i * 0.09, nota: i + 2, empuje: i % 2 ? 0 : 0.6 });
        }
      }
      letrero(`Nivel ${partida.nivel}`, ANCHO / 2, 250, 'nivel');
      letrero('+300', ANCHO / 2, 346);
      sonar.brote();
      poner();
    }

    function acabar() {
      const p = partida;
      p.acabada = true;
      sonar.fin();
      const record = p.puntos > 0 && estado.partidas[0]?.id === p.id;
      fin.querySelector('.puntazo').textContent = `${cifra(p.puntos)} puntos`;
      const gotas = p.gotas === 0 ? 'Esta vez sin gotas.' : p.gotas === 1 ? 'Has ganado 1 gota.' : `Has ganado ${p.gotas} gotas.`;
      fin.querySelector('.detalle').textContent = `${record ? 'Es tu mejor partida. ' : 'Las bolas han llegado abajo. '}${gotas}`;
      // Antes del resultado, el tablero entero revienta de abajo arriba
      const todas = [];
      p.filas.forEach((fila, f) => fila.forEach((v, k) => { if (v >= 0) todas.push({ ...centro(f, k), v }); }));
      const dura = calma.matches ? 0 : 1.5;
      todas.sort((a, b) => b.y - a.y || a.x - b.x).forEach((q, i) => {
        fx.reventar(q.v, q.x, q.y, { espera: (i / todas.length) * dura, nota: i % 4 ? 0 : (i / 4) % 8, peso: 0.32, rumbo: PI / 2 });
      });
      p.filas = [];
      p.hastaTelon = dura + 0.55;
    }

    function bajarTelon() {
      partida.telon = true;
      poner();
      if (vivo && cuerpo.contains(document.activeElement)) fin.querySelector('button').focus({ preventScroll: true });
    }

    // ----- Mandos -----

    const sobre = (e) => {
      const r = lienzo.getBoundingClientRect();
      return [((e.clientX - r.left) / r.width) * ANCHO, ((e.clientY - r.top) / r.height) * ALTO];
    };
    const enEspera = ([x, y]) => hypot(x - ESPERA.x, y - ESPERA.y) < 25;
    const apuntar = (e) => {
      const [x, y] = sobre(e);
      lienzo.style.cursor = enEspera([x, y]) ? 'pointer' : '';
      if (!enEspera([x, y])) partida.angulo = max(-1.35, min(1.35, atan2(x - BOCA.x, max(6, BOCA.y - y))));
    };
    let toqueEnEspera = false;
    lienzo.addEventListener('pointermove', apuntar);
    lienzo.addEventListener('pointerdown', (e) => { lienzo.setPointerCapture(e.pointerId); toqueEnEspera = enEspera(sobre(e)); apuntar(e); });
    lienzo.addEventListener('pointerup', (e) => {
      if (e.button !== 0) return;
      const suelta = enEspera(sobre(e));
      if (toqueEnEspera && suelta) cambiarBola();
      else if (!suelta) { apuntar(e); lanzar(); }
    });
    lienzo.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { teclas.add(e.key); e.preventDefault(); }
      if (e.key === 'ArrowDown') { e.preventDefault(); if (!e.repeat) cambiarBola(); }
      if ((e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowUp') && !e.repeat) { e.preventDefault(); lanzar(); }
    });
    lienzo.addEventListener('keyup', (e) => teclas.delete(e.key));
    lienzo.addEventListener('blur', () => teclas.clear());

    // ----- Animación -----

    function mover(dt) {
      for (const [k, m] of muelles) {
        m.vx += (-520 * m.x - 15 * m.vx) * dt;
        m.vy += (-520 * m.y - 15 * m.vy) * dt;
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        if (Math.abs(m.x) + Math.abs(m.y) < 0.05 && Math.abs(m.vx) + Math.abs(m.vy) < 2) muelles.delete(k);
      }
      if (bajada || veloz) {
        veloz += (-260 * bajada - 19 * veloz) * dt;
        bajada += veloz * dt;
        if (Math.abs(bajada) < 0.05 && Math.abs(veloz) < 1 || calma.matches) bajada = veloz = 0;
      }
      entrada += dt;
      carga = min(1, carga + dt * 4.6);
      cambio = min(1, cambio + dt * 4.2);
      retroceso = max(0, retroceso - dt * 5);
      vidas.forEach((v, i) => {
        const quiere = i < FALLOS - partida.fallos ? 1 : 0;
        if (v === 1 && !quiere) fx.espuma(BOCA.x + 58 + i * 16, BOCA.y + 8, 5, { v: 70, r: 1.6 });
        vidas[i] = quiere ? min(1, v + dt * (3 + i)) : 0;
      });
    }

    function caer(dt) {
      const p = partida;
      p.sueltas = p.sueltas.filter((s) => {
        s.t += dt;
        if (s.t < 0) return true;
        s.vy += 1250 * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.giro += s.vx * 0.03 * dt;
        if (s.x < R || s.x > ANCHO - R) { s.x = max(R, min(ANCHO - R, s.x)); s.vx *= -0.8; }
        if (s.y < ALTO - 20 && !calma.matches) return true;
        const y = min(s.y, ALTO - 18);
        fx.reventar(s.color, s.x, y, { rumbo: PI / 2, espera: -0.05, nota: s.nota + 3, peso: 0.55, empuje: s.nota % 3 ? 0 : 0.45 });
        if (!calma.matches) letrero('+25', s.x, y - 26, 'menudo');
        return false;
      });
    }

    function mira() {
      const p = partida;
      let x = BOCA.x, y = BOCA.y, vx = sin(p.angulo) * 5;
      const vy = -cos(p.angulo) * 5;
      const color = claro(p.actual), corre = calma.matches ? 0 : (reloj * 9) % 4;
      for (let i = 0; i < 280; i++) {
        x += vx; y += vy;
        if (x < R || x > ANCHO - R) { vx = -vx; x += vx; }
        if (y < R || toca(x, y)) break;
        const m = i - corre;
        if (i > 6 && Math.floor(m) % 4 === 0) lista.pon(TIPO.punto, x, y, 2.9 - min(1.4, i / 110), { alfa: max(0.28, 0.95 - i / 150) * suave((i - 6) / 5), color });
      }
      if (p.tiro || fx.activas) return;
      const [f, k] = huecoPara(x, y) || [];   // dónde va a quedar
      if (f === undefined) return;
      const q = centro(f, k);
      lista.pon(TIPO.aro, q.x, q.y, R * 0.94, { a: 0.09, alfa: 0.62, color });
    }

    function bola(color, x, y, r, o = {}) { lista.pon(TIPO.bola, x, y, r, { a: color, ...o }); }

    function componer() {
      const p = partida, vaiven = calma.matches ? 0 : 1;
      lista.vaciar();

      // La raya a la que no deben llegar; se enciende cuando están cerca
      const cerca = p.filas.length >= FILAS - 2 && !p.acabada;
      const late = cerca ? 0.65 + 0.3 * sin(reloj * 4.5) * vaiven : 0.38;
      for (let i = 0; i < 24; i++) lista.pon(TIPO.punto, 7.5 + i * 15, LIMITE - R * 0.2, 4.2, { h: 1, alfa: late, color: cerca ? [1, 0.72, 0.35] : [1, 1, 1] });
      if (!p.acabada) mira();

      p.filas.forEach((fila, f) => fila.forEach((v, k) => {
        if (v < 0) return;
        const q = centro(f, k), m = muelles.get(f * 16 + k);
        let x = q.x, y = q.y + bajada, r = R;
        if (entrada < 1.6 && vaiven) {      // las de abajo llegan antes
          const e = (entrada - (p.filas.length - 1 - f) * 0.075 - k * 0.012) / 0.5;
          y -= (1 - rebote(e)) * (240 + f * 12);
        }
        let giro = 0, w = r, h = r;
        if (m) {
          x += m.x; y += m.y;
          const v2 = hypot(m.vx, m.vy), e = min(0.16, v2 / 1500);
          giro = atan2(m.vy, m.vx); w = r * (1 + e); h = r * (1 - e);
        }
        const mece = vaiven * (0.09 * sin(reloj * 1.3 + f * 1.7 + k * 2.3) + (m ? m.x * 0.055 : 0));
        if (cerca && f >= FILAS - 3) x += 0.5 * vaiven * sin(reloj * 26 + k * 2 + f);
        lista.pon(TIPO.bola, x, y, w, { h, giro, a: v, d: mece });
      }));

      for (const s of p.sueltas) {
        const tiembla = s.t < 0 && s.t > -0.22 ? sin(s.t * 90) * 1.2 * vaiven : 0;
        const e = s.t > 0 ? min(0.16, s.vy / 4200) : 0;
        lista.pon(TIPO.bola, s.x + tiembla, s.y, R * (1 - e * 0.6), { h: R * (1 + e), a: s.color, d: s.giro });
      }

      // Lanzador
      const boca = { x: BOCA.x - sin(p.angulo) * retroceso * 7, y: BOCA.y + cos(p.angulo) * retroceso * 7 };
      const aprieta = 0.14 * retroceso * sin(retroceso * 9);
      bola(6, boca.x, boca.y, R * 1.46 * (1 + aprieta), { h: R * 1.46 * (1 - aprieta), giro: p.angulo });
      if (!p.acabada) {
        const s = suave(carga), c = suave(cambio);
        const arco = (u, alto) => ({ x: ESPERA.x + (boca.x - ESPERA.x) * u, y: ESPERA.y + (boca.y - ESPERA.y) * u - sin(u * PI) * alto });
        const va = arco(s * c, 26), vuelve = arco(1 - c, -14);
        bola(p.otra, vuelve.x, vuelve.y, (ESPERA.r + (R - ESPERA.r) * (1 - c)) * rebote(carga * 1.3 - 0.3 + (carga >= 1 ? 1 : 0)));
        bola(p.actual, va.x, va.y, ESPERA.r + (R - ESPERA.r) * s * c, { d: vaiven * 0.12 * sin(reloj * 1.8) });
      }
      vidas.forEach((v, i) => {
        const x = BOCA.x + 58 + i * 16, y = BOCA.y + 8 + vaiven * sin(reloj * 2 + i) * 1.2;
        if (v > 0) bola(6, x, y, 6.6 * rebote(v), { e: 0.7 });
        else lista.pon(TIPO.aro, x, y, 5, { a: 0.12, alfa: 0.35, color: [0.8, 0.95, 1] });
      });

      fx.ponerRoturas(lista);
      if (p.tiro) {
        const t = p.tiro, e = 0.13 * t.choque - 0.20 * (1 - t.choque);
        lista.pon(TIPO.bola, t.x, t.y, R * (1 + e), { h: R * (1 - e * 0.8), giro: t.choque < 0.5 ? 0 : atan2(t.vy, t.vx), a: t.color, d: sin(p.angulo) * 0.4, e: 0.12 });
      }
      fx.ponerTrozos(lista);
    }

    let vivo = true;
    alCambiar(() => { if (vivo) poner(); });
    poner();
    marcador.textContent = cifra(vistos);

    return {
      alMedir: medir,
      alCerrar() { vivo = false; pintor.soltar(); },
      alCuadro(t, dt) {
        const p = partida;
        reloj += dt;
        fx.ajustar(calidad(), calma.matches);
        if (teclas.has('ArrowLeft')) p.angulo = max(-1.35, p.angulo - dt * 1.5);
        if (teclas.has('ArrowRight')) p.angulo = min(1.35, p.angulo + dt * 1.5);
        if (p.tiro) avanzarTiro(dt);
        // Los golpes grandes se ven a cámara lenta un instante
        lentitud = calma.matches ? 0 : max(0, lentitud - dt);
        const ritmo = dt * (1 - 0.55 * suave(lentitud / 0.2));
        mover(ritmo);
        caer(ritmo);
        fx.avanzar(ritmo);
        if (p.acabada && !p.telon && (p.hastaTelon -= dt) <= 0) bajarTelon();

        if (vistos !== p.puntos) {
          vistos = calma.matches ? p.puntos : min(p.puntos, vistos + Math.ceil((p.puntos - vistos) * min(1, dt * 9)));
          marcador.textContent = cifra(vistos);
        }
        componer();
        medir();
        pintor.pintar(lista, reloj, fx.luces(), fx.ondas());
      },
    };
  },
});
