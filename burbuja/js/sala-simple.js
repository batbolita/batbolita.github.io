// La sala sin WebGL: las mismas máquinas, dibujadas con CSS.

import { crearLapiz } from './pantalla.js';
import { pintarPortada } from './maquina.js';

export function crearSalaSimple(lienzo, juegos, { calma, botones }) {
  document.documentElement.dataset.sala = 'simple';
  const maq = juegos.map((j, i) => {
    const p = crearLapiz(); pintarPortada(p, j, 2 + i); botones[i].prepend(p.lienzo);
    botones[i].style.setProperty('--a', j.mueble.a); botones[i].style.setProperty('--base', j.mueble.base); return { j, p };
  });
  const c = lienzo.getContext('2d'); let n = 0;
  return {
    pintar(v) {
      const W = Math.round(v.w * v.dpr), H = Math.round(v.h * v.dpr);
      if (lienzo.width !== W || lienzo.height !== H) { lienzo.width = W; lienzo.height = H; }
      c.fillStyle = '#0c0a10'; c.fillRect(0, 0, W, H);
      if (v.maquina) { const r = v.rect, k = v.dpr; c.imageSmoothingEnabled = false; c.drawImage(v.maquina.lienzo, r.x * k, r.y * k, r.w * k, r.h * k); return; }
      if (calma) return;
      const cerca = maq.filter((_, i) => Math.abs(i - v.sel) < 5), m = cerca[n++ % cerca.length]; if (m && n % 2) pintarPortada(m.p, m.j, v.t);
    },
  };
}
