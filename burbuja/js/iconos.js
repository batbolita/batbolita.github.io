// Iconos del escritorio: bolas de cristal con un dibujo dentro.

import { dibujarOrbe, dibujarPez, dibujarPompa } from './dibujos.js';
import { crearIsla } from './isla.js';

const DIBUJOS = {
  pecera: { tono: ['#7df5ff', '#1c9bf0', '#0a4fc0'], dentro(c, r) {
    c.save();
    c.translate(r * 0.04, r * 0.16);
    c.rotate(-0.12);
    dibujarPez(c, 'mandarino', r * 1.42, 1);
    c.restore();
    dibujarPompa(c, r * 0.6, -r * 0.34, r * 0.13);
  } },
  burbujas: { tono: ['#ffd1f0', '#c86bf2', '#5c2ac8'], dentro(c, r) {
    for (const [x, y, k] of [[-0.3, 0.22, 0.46], [0.4, 0.34, 0.33], [0.2, -0.3, 0.27]]) dibujarPompa(c, x * r, y * r, k * r);
  } },
  mundo: { tono: ['#eaffb0', '#4cc2f7', '#1578d8'], dentro(c, r) {
    const g = c.createLinearGradient(0, r * 0.35, 0, r);
    g.addColorStop(0, '#8ae8fa');
    g.addColorStop(1, '#0c69c6');
    c.fillStyle = g;
    c.fillRect(-r, r * 0.38, r * 2, r);
    crearIsla().pintar(c, 0, r * 0.42, r * 2.15, 90, 0.4, {}, true);
  } },
};

export function pintarIconos() {
  document.querySelectorAll('[data-abre] canvas').forEach((l) => {
    const c = l.getContext('2d');
    const { tono, dentro } = DIBUJOS[l.closest('[data-abre]').dataset.abre];
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, l.width, l.height);
    c.setTransform(2, 0, 0, 2, l.width / 2, l.height / 2);
    dibujarOrbe(c, l.width / 4 - 2, ...tono, dentro);
  });
}
