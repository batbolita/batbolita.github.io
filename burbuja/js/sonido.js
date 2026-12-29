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

// Soplo de ruido filtrado: hojas, espuma, agua.
let ruido = null;
function soplo(f0, f1, dura, volumen, q = 1, espera = 0) {
  if (!ctx || !estado.sonido) return;
  if (!ruido) {
    ruido = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = ruido.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const t = ctx.currentTime + espera;
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = ruido;
  f.type = 'bandpass';
  f.Q.value = q;
  f.frequency.setValueAtTime(f0, t);
  f.frequency.exponentialRampToValueAtTime(f1, t + dura);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(volumen, t + Math.min(0.015, dura / 4));
  g.gain.exponentialRampToValueAtTime(0.0001, t + dura);
  s.connect(f).connect(g).connect(salida);
  s.start(t, Math.random() * 0.5, dura + 0.05);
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
  rebote() { nota(480, 300, 0.05, 0.07); soplo(1800, 900, 0.05, 0.05); },
  cambiar() { nota(500, 760, 0.07, 0.09); nota(760, 520, 0.08, 0.07, 'sine', 0.06); },
  bajar() { nota(150, 90, 0.28, 0.2); soplo(300, 160, 0.3, 0.12); },
  // Cada bola estalla con un chasquido y el sonido de lo que lleva. i sube la nota.
  reventar(i = 0, color = 0) {
    const f = ESCALA[i % 8] * (i > 7 ? 2 : 1);
    nota(f * 0.8, f * 2, 0.06, 0.11);
    [
      () => { nota(f * 0.5, f * 1.4, 0.12, 0.1); soplo(1400, 500, 0.2, 0.09); },
      () => { soplo(3200, 5200, 0.16, 0.07, 0.8); soplo(4200, 2600, 0.2, 0.05, 0.8, 0.09); },
      () => { nota(f, f * 1.01, 0.4, 0.07, 'triangle'); nota(f * 1.5, f * 1.5, 0.3, 0.04, 'triangle', 0.02); soplo(500, 1600, 0.3, 0.06); },
      () => { nota(f, f, 0.35, 0.07, 'triangle', 0.02); nota(f * 1.25, f * 1.25, 0.3, 0.05, 'sine', 0.07); },
      () => { nota(f * 2, f * 1.98, 0.7, 0.05); nota(f * 3.01, f * 3, 0.5, 0.025, 'sine', 0.05); },
      () => { for (let k = 0; k < 4; k++) nota(2600 + 700 * k + 400 * Math.random(), 2500 + 700 * k, 0.09, 0.03, 'triangle', k * 0.028); soplo(6000, 3500, 0.08, 0.07); },
    ][color]?.();
  },
  brote() { [0, 2, 4, 5].forEach((n, i) => { nota(ESCALA[n], ESCALA[n], 0.55, 0.12, 'sine', i * 0.09); nota(ESCALA[n] * 2, ESCALA[n] * 2, 0.4, 0.04, 'triangle', i * 0.09); }); },
  fin() { [5, 3, 1].forEach((n, i) => nota(ESCALA[n], ESCALA[n] * 0.98, 0.35, 0.12, 'sine', i * 0.14)); },
};
