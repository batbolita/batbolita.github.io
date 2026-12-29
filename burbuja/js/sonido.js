// Sonidos hechos al vuelo con osciladores y ruido. No suena nada hasta la
// primera pulsación: ahí es donde se crea el contexto de audio.

import { estado } from './guardado.js';

let ctx = null;
let salida = null;

export function despertarSonido() {
  if (!estado.sonido) return;
  try {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      salida = ctx.createGain();
      salida.gain.value = 0.5;
      salida.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
  } catch { ctx = null; }
}

function nota(f0, f1, dura, volumen, tipo = 'sine', espera = 0) {
  if (!ctx || !estado.sonido) return;
  const t = ctx.currentTime + espera;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = tipo;
  o.frequency.setValueAtTime(f0, t);
  o.frequency.exponentialRampToValueAtTime(f1, t + dura);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(volumen, t + Math.min(0.012, dura / 4));
  g.gain.exponentialRampToValueAtTime(0.0001, t + dura);
  o.connect(g).connect(salida);
  o.start(t);
  o.stop(t + dura + 0.03);
}

const ESCALA = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51];

export const sonar = {
  abrir() { nota(420, 840, 0.16, 0.16); nota(840, 1260, 0.18, 0.09, 'sine', 0.06); },
  cerrar() { for (let i = 0; i < 4; i++) nota(700 + i * 160, 1500 + i * 160, 0.07, 0.12, 'sine', i * 0.035); },
  comida() { for (let i = 0; i < 3; i++) nota(900 - i * 130, 420, 0.09, 0.09, 'sine', i * 0.05); },
  bocado() { nota(300, 620, 0.07, 0.13); },
  gota(i = 0) { nota(620 + i * 40, 1500 + i * 60, 0.13, 0.16); },
  lanzar() { nota(260, 560, 0.12, 0.14); },
  pegar() { nota(340, 250, 0.06, 0.1); },
  reventar(i = 0) { nota(ESCALA[i % 8], ESCALA[i % 8] * 2, 0.09, 0.15, 'sine', i * 0.045); },
  brote() { [0, 2, 4, 5].forEach((n, i) => { nota(ESCALA[n], ESCALA[n], 0.55, 0.12, 'sine', i * 0.09); nota(ESCALA[n] * 2, ESCALA[n] * 2, 0.4, 0.04, 'triangle', i * 0.09); }); },
  fin() { [5, 3, 1].forEach((n, i) => nota(ESCALA[n], ESCALA[n] * 0.98, 0.35, 0.12, 'sine', i * 0.14)); },
};
