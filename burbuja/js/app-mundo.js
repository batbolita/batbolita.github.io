// Ventana «El mundo limpio»: la isla de cerca, para regarla con las gotas.

import { registrar } from './ventanas.js';
import { estado, regar, alCambiar, siguienteHito } from './guardado.js';
import { HITOS } from './mundo.js';
import { crearEscena } from './escena.js';
import { vista } from './pecera.js';
import { calma } from './efectos.js';
import { sonar } from './sonido.js';

registrar('mundo', {
  titulo: 'El mundo limpio',
  ancho: 660,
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
    const boton = cuerpo.querySelector('#regar');
    const motor = crearEscena(lienzo, { completa: false });
    const sitio = { sol: {}, isla: {} };
    let ancho = 0, alto = 0, lloviendo = 0, lluvia = 0, cuadro = 0;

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
      lienzo.setAttribute('aria-label', hechos.length ? `La isla ya tiene: ${hechos.join(', ')}` : 'Una isla gris y seca, con árboles pelados y bruma');
    };

    const medir = () => {
      const w = lienzo.clientWidth, h = lienzo.clientHeight;
      if (!motor || !w || (w === ancho && h === alto)) return;
      ancho = w; alto = h;
      const d = Math.min(2, devicePixelRatio || 1);
      motor.medir(w, h, d, d);
      const horizonte = h * 0.74;
      Object.assign(sitio, {
        horizonte, nivel: h * 1.02, sol: { x: w * 0.7, y: 0 },
        isla: { x: w * 0.5, base: horizonte + h * 0.075, ancho: w * 1.1 },
      });
    };

    boton.addEventListener('click', () => {
      if (!estado.gotas) {
        cuerpo.querySelector('#falta').textContent = 'Para tener gotas, da de comer a los peces o juega a Burbujas.';
        return;
      }
      regar();
      lloviendo = 3;
      for (let i = 0; i < 5; i++) sonar.gota(i);
    });

    let vivo = true;
    alCambiar(() => { if (vivo) poner(); });
    poner();
    const toca = cuerpo.querySelector('.toca');
    if (toca) cuerpo.querySelector('.hitos').scrollTop = Math.max(0, toca.offsetTop - 60);

    return {
      alMedir: medir,
      alCerrar() { vivo = false; motor?.soltar(); },
      alCuadro(t, dt, v) {
        if (!motor || !ancho || cuadro++ % 2) return;
        lloviendo = Math.max(0, lloviendo - dt * 2);
        lluvia += ((lloviendo > 0 && !calma.matches ? 1 : 0) - lluvia) * Math.min(1, dt * 6);
        motor.pintar(sitio, calma.matches ? t * 0.2 : t, { gotas: vista.gotas, nacidos: vista.nacidos, lluvia: lluvia > 0.01 ? lluvia : 0, globos: v.globos, arco: v.arco });
      },
    };
  },
});
