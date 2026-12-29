// Pompas y gotas que pasan por delante de las ventanas. El lienzo solo trabaja
// mientras haya algo volando.

const imagen = (nombre) => Object.assign(new Image(), { src: `img/${nombre}.webp` });
const pompa = imagen('pompa');
const gota = imagen('gota');
const dibujarPompa = (c, x, y, r) => { if (pompa.complete && pompa.naturalWidth) c.drawImage(pompa, x - r, y - r, r * 2, r * 2); };
const dibujarGota = (c, x, y, r) => { if (gota.complete && gota.naturalWidth) c.drawImage(gota, x - r, y - r * 1.4, r * 2, r * 2.75); };

const lienzo = document.getElementById('efectos');
const c = lienzo.getContext('2d');
let cosas = [];
let sucio = false;
export const calma = matchMedia('(prefers-reduced-motion: reduce)');

export function medirEfectos(ancho, alto, dpr) {
  lienzo.width = ancho * dpr;
  lienzo.height = alto * dpr;
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
}

// Una ventana que se cierra se deshace en pompas.
export function deshacerEnPompas(caja) {
  if (calma.matches) return;
  const n = Math.min(34, Math.round((caja.width * caja.height) / 7000));
  for (let i = 0; i < n; i++) {
    const r = 6 + 26 * Math.random() ** 2;
    cosas.push({
      tipo: 'pompa', r, x: caja.left + Math.random() * caja.width, y: caja.top + Math.random() * caja.height,
      vx: (Math.random() - 0.5) * 70, vy: -30 - Math.random() * 110, t: 0, dura: 0.6 + Math.random() * 0.9,
    });
  }
}

export function pompitas(x, y, n = 6, r = 7) {
  if (calma.matches) return;
  for (let i = 0; i < n; i++) {
    cosas.push({ tipo: 'pompa', r: r * (0.4 + Math.random()), x, y, vx: (Math.random() - 0.5) * 120, vy: -20 - Math.random() * 90, t: 0, dura: 0.4 + Math.random() * 0.4 });
  }
}

// Una gota viaja desde (x, y) hasta el contador. alLlegar se llama siempre.
export function gotaAlContador(x, y, alLlegar) {
  const d = document.getElementById('contador').getBoundingClientRect();
  if (calma.matches) { alLlegar(); return; }
  cosas.push({ tipo: 'gota', x0: x, y0: y, x1: d.left + 24, y1: d.top + d.height / 2, t: 0, dura: 0.75, alLlegar });
}

export function pintarEfectos(dt) {
  if (!cosas.length && !sucio) return;
  c.clearRect(0, 0, lienzo.width, lienzo.height);
  sucio = cosas.length > 0;
  const quedan = [];
  const llegadas = [];
  for (const k of cosas) {
    k.t += dt;
    const a = k.t / k.dura;
    if (a >= 1) { if (k.alLlegar) llegadas.push(k.alLlegar); continue; }
    if (k.tipo === 'pompa') {
      k.x += k.vx * dt;
      k.y += k.vy * dt;
      k.vx *= 1 - 1.5 * dt;
      c.globalAlpha = a > 0.8 ? (1 - a) * 5 : 1;
      dibujarPompa(c, k.x, k.y, k.r * (a > 0.8 ? 1 + (a - 0.8) * 2 : 1));
    } else {
      const s = a * a * (3 - 2 * a);
      c.globalAlpha = 1;
      dibujarGota(c, k.x0 + (k.x1 - k.x0) * s, k.y0 + (k.y1 - k.y0) * s - Math.sin(a * Math.PI) * 70, 11);
    }
    quedan.push(k);
  }
  c.globalAlpha = 1;
  cosas = quedan;
  llegadas.forEach((f) => f());
}
