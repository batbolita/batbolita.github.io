// Arranque y bucle principal.

import { cargar, estado, guardar, fichar, enPrueba, alCambiar } from './guardado.js';
import { crearFondo } from './fondo.js';
import { escena, medirPecera, iniciarPecera, pintarPecera, sincronizar, tocar, vista } from './pecera.js';
import { medirEfectos, pintarEfectos, calma } from './efectos.js';
import { abrir, ajustarTodas, pintarVentanas, pequena } from './ventanas.js';
import { ganarGotas, poner as ponerGotas } from './gotas.js';
import { avisar } from './avisos.js';
import { despertarSonido, sonar } from './sonido.js';
import { pintarIconos } from './iconos.js';
import './app-pecera.js';
import './app-burbujas.js';
import './app-mundo.js';

cargar();
const fondo = crearFondo(document.getElementById('fondo'));

// ---------- Calidad ----------
// 2: todo. 1: menos resolución y menos desenfoque. 0: cristal sin desenfoque.
const CALIDADES = [{ escala: 0.4, cada: 3 }, { escala: 0.5, cada: 2 }, { escala: 0.75, cada: 1 }];
const pedida = /[?&]calidad=([012])/.exec(location.search);
let calidad = pedida ? Number(pedida[1]) : pequena.matches ? 1 : 2;

function medir() {
  const w = innerWidth, h = innerHeight;
  const dpr = Math.min(devicePixelRatio || 1, calidad === 2 ? 2 : calidad === 1 ? 1.75 : 1.25);
  fondo.medir(w, h, CALIDADES[calidad].escala * Math.min(devicePixelRatio || 1, 1.5));
  medirPecera(w, h, dpr);
  medirEfectos(w, h, dpr);
  document.documentElement.dataset.calidad = calidad;
  ajustarTodas();
}

let cuenta = 0, suma = 0, gracia = 40;
function vigilarRitmo(ms) {
  if (pedida || calidad === 0) return;
  if (gracia > 0 || ms > 400) { gracia -= 1; return; } // arranque o vuelta a la pestaña
  cuenta += 1;
  suma += ms;
  if (cuenta < 90) return;
  if (suma / cuenta > 25) { calidad -= 1; gracia = 40; medir(); }
  cuenta = suma = 0;
}

// ---------- Bucle ----------
let antes = 0, reloj = 0, cuadro = 0;
function paso(ahora) {
  requestAnimationFrame(paso);
  const ms = ahora - antes;
  antes = ahora;
  vigilarRitmo(ms);
  const dt = Math.min(0.05, ms / 1000);
  reloj += dt;
  if (cuadro++ % CALIDADES[calidad].cada === 0) {
    fondo.pintar(40 + reloj * (calma.matches ? 0.2 : 1), escena, Math.max(0, 1 - vista.regadas / 60));
  }
  pintarPecera(reloj, dt);
  pintarVentanas(reloj, dt);
  pintarEfectos(dt);
}

// ---------- Escritorio ----------
const pista = document.getElementById('pista');
document.querySelectorAll('[data-abre]').forEach((b) => b.addEventListener('click', () => abrir(b.dataset.abre)));
document.getElementById('vida').addEventListener('click', (e) => {
  const que = tocar(e.clientX, e.clientY);
  if (que === 'agua') pista.classList.add('fuera');
  if (que === 'isla') abrir('mundo');
});

const botonSonido = document.getElementById('sonido');
const ponerSonido = () => {
  botonSonido.setAttribute('aria-pressed', String(!estado.sonido));
  botonSonido.classList.toggle('mudo', !estado.sonido);
};
botonSonido.addEventListener('click', () => {
  estado.sonido = !estado.sonido;
  guardar();
  ponerSonido();
  despertarSonido();
  sonar.gota(2);
});
for (const tipo of ['pointerdown', 'keydown']) addEventListener(tipo, despertarSonido, true);

document.addEventListener('burbuja:hito', (e) => {
  sincronizar();
  avisar(e.detail.pez ? `${e.detail.texto} se muda a tu pecera.` : `${e.detail.texto}: ya está en la isla.`);
});
alCambiar(ponerSonido);

// Volver otro día da gotas. Se mira al entrar y si la pestaña queda abierta.
function saludar() {
  if (enPrueba || document.hidden) return;
  if (fichar()) {
    ganarGotas(10, innerWidth / 2, innerHeight * 0.55);
    avisar('Qué bien verte otra vez. Toma 10 gotas para la isla.');
  }
}
document.addEventListener('visibilitychange', saludar);
setInterval(saludar, 60e3);

addEventListener('resize', medir);
medir();
iniciarPecera(ganarGotas);
ponerGotas();
ponerSonido();
document.fonts.ready.then(pintarIconos);
pintarIconos();
if (estado.peces.some((p) => p.dias > 0)) pista.classList.add('fuera');
if (!pequena.matches) abrir('pecera', { enfocar: false, sonido: false });
requestAnimationFrame((t) => { antes = t; paso(t); });
setTimeout(saludar, 1200);
if (enPrueba) avisar('Modo de prueba: nada de lo que hagas se guarda.');
