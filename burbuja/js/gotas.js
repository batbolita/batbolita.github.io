// Ganar gotas: se guardan al momento y viajan en dibujo hasta el contador.

import { estado, guardar, alCambiar } from './guardado.js';
import { gotaAlContador } from './efectos.js';
import { sonar } from './sonido.js';

const cifra = document.querySelector('#contador b');
const boton = document.getElementById('contador');
let enCamino = 0;

export function ganarGotas(n, x, y) {
  estado.gotas += n;
  enCamino += n;
  guardar();
  for (let i = 0; i < n; i++) {
    setTimeout(() => gotaAlContador(x + (Math.random() - 0.5) * 40, y + (Math.random() - 0.5) * 24, () => {
      enCamino -= 1;
      sonar.gota(i % 6);
      poner();
      boton.classList.remove('late');
      void boton.offsetWidth; // reinicia la animación
      boton.classList.add('late');
    }), i * 110);
  }
}

export function poner() {
  const n = Math.max(0, estado.gotas - enCamino);
  cifra.textContent = n;
  boton.setAttribute('aria-label', `${n === 1 ? '1 gota' : `${n} gotas`} para regar la isla. Abrir El mundo limpio`);
  document.querySelector('[data-abre="mundo"]').classList.toggle('con-gotas', n > 0);
}
alCambiar(poner);
