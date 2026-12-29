// Arranque y bucle principal.

import { cargar, estado, guardar, fichar, enPrueba, alCambiar } from './guardado.js';
import { crearEscena } from './escena.js';
import { escena, medirPecera, iniciarPecera, avanzarPecera, sincronizar, tocar } from './pecera.js';
import { medirEfectos, pintarEfectos, calma } from './efectos.js';
import { abrir, ajustarTodas, pintarVentanas, mojarVentanas, pequena } from './ventanas.js';
import { ganarGotas, poner as ponerGotas } from './gotas.js';
import { avisar } from './avisos.js';
import { despertarSonido, sonar } from './sonido.js';
import './app-pecera.js';
import './app-burbujas.js';
import './app-mundo.js';

cargar();
const lienzo = document.getElementById('fondo');
const motor = crearEscena(lienzo); // null si no hay WebGL 2: queda la foto fija del CSS
if (!motor) lienzo.hidden = true;
motor?.listo().then(() => lienzo.classList.add('listo'));
// Algunos móviles sueltan la gráfica al cambiar de aplicación. Como todo está guardado, basta con recargar.
lienzo.addEventListener('webglcontextlost', (e) => e.preventDefault());
lienzo.addEventListener('webglcontextrestored', () => location.reload());

// ---------- Calidad ----------
// 2: todo. 1: menos resolución y menos desenfoque. 0: cristal sin desenfoque.
const CALIDADES = [{ dpr: 1, detalle: 0.5, cada: 3 }, { dpr: 2, detalle: 0.85, cada: 2 }, { dpr: 2, detalle: 1.5, cada: 1 }];
const pedida = /[?&]calidad=([012])/.exec(location.search);
let calidad = pedida ? Number(pedida[1]) : pequena.matches ? 1 : 2;

function medir() {
  const w = innerWidth, h = innerHeight;
  const q = CALIDADES[calidad];
  const dpr = Math.min(devicePixelRatio || 1, q.dpr);
  motor?.medir(w, h, dpr, Math.min(devicePixelRatio || 1, q.detalle));
  medirPecera(w, h);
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
  const v = avanzarPecera(reloj, dt);
  motor?.pintar(escena, reloj * (calma.matches ? 0.25 : 1), v, cuadro % CALIDADES[calidad].cada === 0);
  if (motor && cuadro % 10 === 0) mojarVentanas(lienzo);
  cuadro += 1;
  pintarVentanas(reloj, dt, v);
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
if (estado.peces.some((p) => p.dias > 0)) pista.classList.add('fuera');
if (!pequena.matches) abrir('pecera', { enfocar: false, sonido: false });
requestAnimationFrame((t) => { antes = t; paso(t); });
setTimeout(saludar, 1200);
if (enPrueba) avisar('Modo de prueba: nada de lo que hagas se guarda.');
