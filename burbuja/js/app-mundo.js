// Ventana «El mundo limpio»: la isla de cerca, para regarla con las gotas.

import { registrar } from './ventanas.js';
import { estado, regar, alCambiar, siguienteHito } from './guardado.js';
import { crearIsla, HITOS } from './isla.js';
import { vista } from './pecera.js';
import { dibujarGota } from './dibujos.js';
import { calma } from './efectos.js';
import { sonar } from './sonido.js';

registrar('mundo', {
  titulo: 'El mundo limpio',
  ancho: 640,
  sitio: [0.52, 0.4],
  montar(cuerpo) {
    cuerpo.innerHTML = `
      <canvas class="escena" role="img"></canvas>
      <div class="fila-principal">
        <button class="gel azul grande" type="button" id="regar"></button>
        <div class="progreso">
          <p id="falta"></p>
          <div class="tubo" role="progressbar" aria-labelledby="falta" aria-valuemin="0"><i></i></div>
        </div>
      </div>
      <ol class="hitos panel"></ol>`;
    const lienzo = cuerpo.querySelector('.escena');
    const c = lienzo.getContext('2d');
    const boton = cuerpo.querySelector('#regar');
    const isla = crearIsla();
    let lluvia = [];
    let lloviendo = 0;
    let ancho = 0, alto = 0, decorado = null;

    const poner = () => {
      const n = estado.gotas;
      boton.textContent = n === 0 ? 'Sin gotas' : n === 1 ? 'Regar con 1 gota' : `Regar con ${n} gotas`;
      boton.setAttribute('aria-disabled', String(n === 0));
      const s = siguienteHito();
      const i = s ? HITOS.indexOf(s) : HITOS.length;
      const desde = i > 0 ? HITOS[i - 1].gotas : 0;
      const faltan = s ? s.gotas - estado.regadas : 0;
      cuerpo.querySelector('#falta').textContent = s
        ? `${faltan === 1 ? 'Falta 1 gota' : `Faltan ${faltan} gotas`} para: ${s.texto.toLowerCase()}`
        : 'La isla está entera. Lo has conseguido.';
      const pct = s ? ((estado.regadas - desde) / (s.gotas - desde)) * 100 : 100;
      const tubo = cuerpo.querySelector('.tubo');
      tubo.setAttribute('aria-valuemax', '100');
      tubo.setAttribute('aria-valuenow', String(Math.round(pct)));
      tubo.firstElementChild.style.width = `${Math.max(4, pct)}%`;
      cuerpo.querySelector('.hitos').innerHTML = HITOS.map((h, k) => {
        const clase = h.gotas <= estado.regadas ? 'hecho' : k === i ? 'toca' : '';
        return `<li class="${clase}"><span>${h.texto}</span><b>${clase === 'hecho' ? 'Hecho' : h.gotas}</b></li>`;
      }).join('');
      const hechos = HITOS.filter((h) => h.gotas <= estado.regadas).map((h) => h.texto.toLowerCase());
      lienzo.setAttribute('aria-label', hechos.length ? `La isla ya tiene: ${hechos.join(', ')}` : 'Una isla gris y seca, con troncos pelados y bruma');
    };

    const medir = () => {
      const w = lienzo.clientWidth, h = lienzo.clientHeight, d = Math.min(2, devicePixelRatio || 1);
      if (!w || (w === ancho && h === alto)) return;
      ancho = w; alto = h;
      lienzo.width = w * d;
      lienzo.height = h * d;
      c.setTransform(d, 0, 0, d, 0, 0);
      decorado = pintarDecorado(w, h, d);
    };

    boton.addEventListener('click', () => {
      if (!estado.gotas) {
        cuerpo.querySelector('#falta').textContent = 'Para tener gotas, da de comer a los peces o juega a Burbujas.';
        return;
      }
      regar();
      lloviendo = 2.4;
      for (let i = 0; i < 5; i++) sonar.gota(i);
    });

    let vivo = true;
    alCambiar(() => { if (vivo) poner(); });
    poner();
    const centrarHito = cuerpo.querySelector('.toca');
    if (centrarHito) cuerpo.querySelector('.hitos').scrollTop = Math.max(0, centrarHito.offsetTop - 60);

    return {
      alMedir: medir,
      alCerrar() { vivo = false; },
      alCuadro(t, dt) {
        if (!ancho) return;
        c.drawImage(decorado, 0, 0, ancho, alto);
        const base = alto * 0.8;
        const w = Math.min(ancho * 0.94, alto * 2.25);
        isla.pintar(c, ancho / 2, base, w, vista.regadas, calma.matches ? t * 0.25 : t, vista.nacidos, calma.matches);
        lloviendo = Math.max(0, lloviendo - dt);
        if (lloviendo && !calma.matches && lluvia.length < 60) {
          for (let i = 0; i < 2; i++) lluvia.push({ x: ancho * (0.1 + 0.8 * Math.random()), y: -20, v: alto * (0.9 + Math.random() * 0.5), r: 4 + Math.random() * 6 });
        }
        lluvia = lluvia.filter((g) => {
          g.y += g.v * dt;
          dibujarGota(c, g.x, g.y, g.r);
          return g.y < base - 14 - w * 0.05;
        });
      },
    };
  },
});

function pintarDecorado(w, h, d) {
  const l = document.createElement('canvas');
  l.width = w * d;
  l.height = h * d;
  const c = l.getContext('2d');
  c.scale(d, d);
  const y = h * 0.8;
  let g = c.createLinearGradient(0, 0, 0, y);
  g.addColorStop(0, '#0f63d0');
  g.addColorStop(0.55, '#4db6f7');
  g.addColorStop(1, '#d8f7ff');
  c.fillStyle = g;
  c.fillRect(0, 0, w, y);
  // Nubes de bolas de algodón
  for (const [x, ny, s] of [[0.13, 0.26, 1], [0.84, 0.2, 1.25], [0.55, 0.1, 0.6]]) {
    for (const [dx, dy, r] of [[-1.5, 0.15, 0.55], [-0.8, -0.2, 0.8], [0.1, -0.45, 1], [1, -0.1, 0.75], [1.7, 0.2, 0.5]]) {
      const R = r * s * h * 0.11, cx = x * w + dx * s * h * 0.11, cy = ny * h + dy * s * h * 0.11;
      const n = c.createRadialGradient(cx, cy - R * 0.3, 0, cx, cy, R);
      n.addColorStop(0, 'rgba(255,255,255,.95)');
      n.addColorStop(0.55, 'rgba(255,255,255,.7)');
      n.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = n;
      c.fillRect(cx - R, cy - R, R * 2, R * 2);
    }
  }
  g = c.createLinearGradient(0, y, 0, h);
  g.addColorStop(0, '#a8ecfb');
  g.addColorStop(0.35, '#2fb4e8');
  g.addColorStop(1, '#0a6cc4');
  c.fillStyle = g;
  c.fillRect(0, y, w, h - y);
  c.fillStyle = 'rgba(255,255,255,.5)';
  for (let i = 0; i < 46; i++) {
    const a = Math.abs(Math.sin(i * 12.99)), b = Math.abs(Math.sin(i * 78.2));
    c.beginPath(); c.ellipse(a * w, y + 3 + b * (h - y), 3 + b * 13, 0.6 + b, 0, 0, Math.PI * 2); c.fill();
  }
  return l;
}
