// Sonido de máquina antigua: ondas cuadradas, triángulos y ruido. Todo se
// genera aquí. No suena nada hasta la primera pulsación.

import { estado } from './guardado.js';

let ctx = null, salida = null, ruido = null, motor = null;

export function despertarSonido() {
  if (!estado.sonido) return;
  try {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      salida = ctx.createGain();
      salida.gain.value = 0.42;
      const filtro = ctx.createBiquadFilter(); // el altavoz de la máquina
      filtro.type = 'lowpass'; filtro.frequency.value = 6500;
      const tope = ctx.createDynamicsCompressor();
      salida.connect(filtro).connect(tope).connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
  } catch { ctx = null; }
}

function nota(f0, f1, dura, vol, tipo = 'square', espera = 0) {
  if (!ctx || !estado.sonido) return;
  const t = ctx.currentTime + espera, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = tipo;
  o.frequency.setValueAtTime(f0, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dura);
  g.gain.setValueAtTime(vol, t);
  g.gain.setValueAtTime(vol, t + dura * 0.35);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dura);
  o.connect(g).connect(salida);
  o.start(t); o.stop(t + dura + 0.02);
}

function soplo(f0, f1, dura, vol, espera = 0, q = 0.8) {
  if (!ctx || !estado.sonido) return;
  if (!ruido) {
    ruido = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = ruido.getChannelData(0); let v = 0;
    for (let i = 0; i < d.length; i++) { if (i % 3 === 0) v = Math.random() * 2 - 1; d[i] = v; }
  }
  const t = ctx.currentTime + espera, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = ruido; f.type = 'bandpass'; f.Q.value = q;
  f.frequency.setValueAtTime(f0, t);
  f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dura);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dura);
  s.connect(f).connect(g).connect(salida);
  s.start(t, Math.random() * 0.5, dura + 0.03);
}

const DO = 261.63, grado = (n) => DO * 2 ** (([0, 2, 4, 7, 9][((n % 5) + 5) % 5] + 12 * Math.floor(n / 5)) / 12);
const tira = (notas, paso, vol = 0.09, tipo = 'square', dura = paso * 1.3) => notas.forEach((n, i) => nota(grado(n), grado(n), dura, vol, tipo, i * paso));
const cada = {}; // para no repetir un sonido continuo en cada fotograma
const deVez = (id, s) => { const t = ctx?.currentTime || 0; if (t < (cada[id] || 0)) return false; cada[id] = t + s; return true; };

export const sonar = {
  // La sala
  moneda() { nota(1900, 1900, 0.05, 0.09); nota(2540, 2540, 0.28, 0.08, 'square', 0.06); soplo(5000, 3000, 0.06, 0.1); nota(180, 90, 0.09, 0.2, 'triangle', 0.26); },
  empieza() { tira([0, 2, 4, 5, 7], 0.075, 0.09); nota(grado(0) / 2, grado(0) / 2, 0.4, 0.14, 'triangle', 0.3); },
  menu() { nota(620, 820, 0.05, 0.06); },
  paso() { nota(440, 440, 0.025, 0.04); },
  no() { nota(190, 120, 0.13, 0.09); },
  letra() { nota(900, 1200, 0.05, 0.07); },
  record() { tira([5, 7, 9, 10, 9, 10, 12], 0.09, 0.09); },
  fin() { tira([7, 5, 4, 2, 0], 0.14, 0.08, 'triangle', 0.24); },
  // Comunes
  nivel() { tira([0, 2, 4, 7, 5, 9], 0.07, 0.08); },
  premio() { tira([5, 8, 10, 13], 0.05, 0.08); },
  especial() { nota(300, 1300, 0.22, 0.08); nota(600, 1900, 0.18, 0.05, 'triangle', 0.08); },
  aviso() { nota(980, 980, 0.07, 0.06); nota(740, 740, 0.09, 0.06, 'square', 0.09); },
  golpe() { nota(260, 48, 0.42, 0.2, 'sawtooth'); soplo(900, 90, 0.4, 0.4); },
  caida() { nota(900, 90, 0.6, 0.1); soplo(500, 120, 0.25, 0.3, 0.55); },
  explota(n = 1) { soplo(1500 / n, 60, 0.18 + n * 0.14, 0.45); nota(200 / n, 36, 0.16 + n * 0.1, 0.18, 'triangle'); },
  disparo() { nota(1500, 260, 0.1, 0.07); },
  lanzar() { nota(300, 760, 0.09, 0.07); },
  rebote() { nota(520, 420, 0.04, 0.06); },
  pegar() { nota(330, 250, 0.05, 0.08, 'triangle'); },
  posa() { if (deVez('posa', 0.05)) { nota(150, 90, 0.05, 0.12, 'triangle'); soplo(700, 300, 0.03, 0.08); } },
  suelta() { nota(520, 300, 0.09, 0.07, 'triangle'); },
  comer(i = 0) { nota(grado(5 + (i % 5)), grado(6 + (i % 5)), 0.06, 0.08); nota(grado(8 + (i % 5)), grado(9 + (i % 5)), 0.08, 0.06, 'square', 0.055); },
  crujido() { for (let i = 0; i < 5; i++) soplo(2600 + i * 500, 1800, 0.03, 0.22, i * 0.028, 2); },
  // Cada juego, lo suyo
  reventar(i = 0) { nota(grado(4 + i) * 0.8, grado(4 + i) * 2, 0.07, 0.08); soplo(3000, 1200, 0.05, 0.14); },
  grave() { nota(110, 70, 0.25, 0.2, 'triangle'); soplo(300, 120, 0.25, 0.25); },
  metal() { nota(1400, 1380, 0.09, 0.05); nota(2130, 2100, 0.07, 0.035); },
  ladrillo(i = 0) { nota(grado(3 + Math.min(i, 17)), grado(3 + Math.min(i, 17)), 0.06, 0.07); soplo(1800, 700, 0.06, 0.2); },
  pala() { nota(300, 380, 0.05, 0.09); },
  baldosa() { nota(210, 120, 0.06, 0.13, 'triangle'); soplo(2600, 1500, 0.035, 0.18); },
  linea(n = 1) { tira([[0, 4], [0, 4, 7], [0, 4, 7, 9], [0, 4, 7, 9, 12, 14]][n - 1] || [0, 4], 0.06, 0.09); for (let i = 0; i < 9; i++) soplo(3400, 2200, 0.05, 0.13, i * 0.03, 3); },
  bandera() { nota(700, 980, 0.04, 0.06); nota(980, 700, 0.04, 0.05, 'square', 0.05); },
  calambre() { for (let i = 0; i < 6; i++) nota(120 + (i % 2) * 900, 90, 0.05, 0.11, 'sawtooth', i * 0.045); },
  ola() { soplo(500, 2600, 0.24, 0.2); soplo(2400, 500, 0.4, 0.16, 0.2); },
  sifon() { soplo(4200, 2400, 0.13, 0.2, 0, 1.5); nota(900, 1500, 0.06, 0.03); },
  aleteo(i = 0) { nota([98, 87, 78, 73][i], [92, 82, 73, 69][i], 0.07, 0.14, 'triangle'); },
  graznido() { nota(1300, 620, 0.09, 0.07, 'sawtooth'); nota(1500, 700, 0.11, 0.06, 'sawtooth', 0.09); },
  motor() { if (deVez('motor', 0.05)) soplo(180, 120, 0.09, 0.3); },
  salto() { nota(200, 2400, 0.16, 0.06); nota(2400, 300, 0.16, 0.05, 'square', 0.14); },
  chof() { soplo(1800, 300, 0.3, 0.35); nota(500, 110, 0.2, 0.09, 'triangle'); },
  semaforo(verde) { nota(verde ? 1046 : 523, verde ? 1046 : 523, verde ? 0.5 : 0.18, 0.09); },
  dulce(c = 1, n = 3) { tira([c + 2, c + 4, c + 6].slice(0, Math.min(3, n)), 0.045, 0.075); soplo(5200, 3600, 0.06, 0.1); },
  rayo() { nota(2200, 500, 0.24, 0.06, 'sawtooth'); soplo(4200, 900, 0.26, 0.14); },
  desliza() { soplo(700, 1500, 0.07, 0.12); },
  funde(n = 1) { nota(grado(n), grado(n), 0.08, 0.09); nota(grado(n + 2), grado(n + 2), 0.12, 0.07, 'square', 0.05); },
  aletazo() { soplo(500, 1100, 0.07, 0.24); nota(330, 520, 0.06, 0.05, 'triangle'); },
  punto(n = 0) { nota(988, 988, 0.05, 0.06); nota(1319 + (n % 5) * 60, 1319 + (n % 5) * 60, 0.13, 0.06, 'square', 0.05); },
  bota() { nota(220, 560, 0.1, 0.07); },
  muelle() { nota(160, 1400, 0.28, 0.09); nota(240, 2000, 0.24, 0.04, 'triangle', 0.03); },
  fruta(n = 0) { nota(260 + n * 26, 620 + n * 50, 0.09, 0.09, 'triangle'); soplo(900, 1900, 0.09, 0.14, 0.01); },
  corte() { soplo(6000, 2400, 0.09, 0.2, 0, 2); },
  clava(n = 1) { tira([n + 1, n + 3, n + 5], 0.05, 0.08); },
  saltito(n = 1) { nota(280 * n, 620 * n, 0.11, 0.07); },
  claxon() { for (const e of [0, 0.17]) { nota(392, 392, 0.13, 0.07, 'sawtooth', e); nota(311, 311, 0.13, 0.07, 'sawtooth', e); } },
  maullido(n = 0) { nota(n ? 700 : 420, n ? 1200 : 760, 0.13, 0.07, 'sawtooth'); nota(n ? 1200 : 760, n ? 500 : 300, 0.28, 0.06, 'sawtooth', 0.12); },
  pelusa(i = 0) { nota(i ? 330 : 280, i ? 420 : 210, 0.045, 0.06); },
};

// El motor del coche suena mientras se corre: r va de 0 a 1.
export function motorCoche(r) {
  if (!ctx) return;
  if (r <= 0 || !estado.sonido) { if (motor) { motor.g.gain.setTargetAtTime(0, ctx.currentTime, 0.05); motor.o.stop(ctx.currentTime + 0.4); motor = null; } return; }
  if (!motor) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sawtooth'; g.gain.value = 0; o.connect(g).connect(salida); o.start(); motor = { o, g }; }
  const marcha = Math.min(3, Math.floor(r * 4)), f = 48 + (r * 4 - marcha) * 62 + marcha * 16;
  motor.o.frequency.setTargetAtTime(f, ctx.currentTime, 0.04);
  motor.g.gain.setTargetAtTime(0.045, ctx.currentTime, 0.05);
}
