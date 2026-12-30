// Macedonia: la fruta salta y tú la cortas al vuelo. Los petardos, ni tocarlos.

import { AN, AL, trazado, azar, entero, uno, limita, COLOR } from '../pantalla.js';

// Cada fruta tiene su dibujo por fuera y por dentro
const fruta = (r, fuera, dentro, zumo) => {
  const n = r * 2, D = (f) => trazado(n, n, (x, y) => { const u = (x - r + 0.5) / r, v = (y - r + 0.5) / r, d = Math.hypot(u, v); return d > 0.99 ? null : f(u, v, d, x, y); });
  return { r, f: D(fuera), d: D(dentro), zumo };
};
const luz = (u, v, a, b, c, x, y) => { if (Math.hypot(u + 0.4, v + 0.42) < 0.16) return 'w'; const l = -u * 0.5 - v * 0.7 + ((x + y) % 2 ? 0.08 : -0.08); return l > 0.4 ? a : l > -0.3 ? b : c; };
const gajos = (a, b, c) => (u, v, d) => (d > 0.88 ? a : d > 0.8 ? 'w' : Math.abs(Math.sin(Math.atan2(v, u) * 4)) < 0.16 || d < 0.1 ? c : b);
const VER = [
  fruta(20, (u, v, d, x, y) => (Math.sin(u * 13 + Math.sin(v * 9)) > 0.4 ? '#176430' : luz(u, v, '#8fe070', '#3fae4a', '#1f7a38', x, y)), (u, v, d) => (d > 0.92 ? 'L' : d > 0.84 ? 'l' : d > 0.78 ? 'w' : Math.abs(Math.hypot(u, v) - 0.45) < 0.09 && Math.abs(Math.sin(Math.atan2(v, u) * 4)) > 0.92 ? 'k' : v < 0 ? '#ff6b6b' : '#e93a4a'), ['#ff6b6b', 'r', '#e93a4a']),
  fruta(14, (u, v, d, x, y) => (v < -0.85 ? 'L' : luz(u, v, '#ffd08a', 'o', '#d9660c', x, y)), gajos('o', '#ffb04a', 'W'), ['o', '#ffb04a', 'W']),
  fruta(13, (u, v, d, x, y) => luz(u, v, '#d9a878', '#96683a', '#6b4522', x, y), (u, v, d) => (d > 0.9 ? 'm' : d < 0.24 ? 'W' : d < 0.44 && Math.abs(Math.sin(Math.atan2(v, u) * 7)) > 0.7 ? 'k' : d < 0.6 ? '#b5e86a' : '#7cc43a'), ['l', '#b5e86a', '#7cc43a']),
  fruta(15, (u, v, d, x, y) => (Math.abs(u) < 0.07 && v < -0.7 ? 'M' : luz(u, v, '#ff9a7a', '#e2362e', '#9c1424', x, y)), (u, v, d) => (d > 0.9 ? 'r' : Math.abs(u) < 0.13 && Math.abs(v) < 0.24 ? (Math.abs(u) < 0.08 && Math.abs(v) < 0.14 ? 'M' : 'Y') : v < 0 ? '#fff8dc' : '#f2e6b4'), ['#fff8dc', 'W', '#e2362e']),
  fruta(17, (u, v, d, x, y) => luz(u, v, '#fff2b0', 'y', 'Y', x, y), gajos('y', '#fff08a', 'w'), ['y', '#fff08a', 'w']),
  fruta(16, (u, v, d, x, y) => luz(u, v, '#c58af0', '#7a3bb0', '#4a1f7a', x, y), (u, v, d) => (d > 0.9 ? 'V' : Math.abs(Math.sin(u * 9) * Math.sin(v * 9)) > 0.72 && d < 0.75 ? 'y' : d > 0.8 ? 'p' : '#d13c86'), ['#d13c86', 'p', 'V']),
];
const PETARDO = trazado(18, 26, (x, y) => (y < 6 ? (x === 9 + Math.round(Math.sin(y) * 1.4) ? 'W' : null) : x < 2 || x > 15 ? null : y === 6 || y === 25 ? 'R' : y > 12 && y < 19 ? (y === 13 || y === 18 ? 'Y' : 'y') : x < 5 ? '#ff7a7a' : x > 12 ? 'R' : 'r'));

export default {
  id: 'macedonia', nombre: 'Macedonia', lema: 'Corta la fruta, no el petardo', color: 'r', mando: 'desliza', emblema: VER[0].d,
  ayuda: ['Pasa por encima, arrastrando, y corta.', 'Tres se te caen y se acabó.'],
  botones: ['Corta'],
  crear(k) {
    const e = { f: [], mit: [], manchas: [], filo: [], fallos: 0, t: 0, sale: 1, cx: AN / 2, cy: 160, golpe: 0, combo: 0, tCombo: 0, petardo: 0 };
    const lanza = () => {
      const n = 1 + Math.min(4, entero(1.6 + e.t / 18));
      for (let i = 0; i < n; i++) k.luego(i * azar(0.05, 0.2), () => { if (e.acaba) return; const x = azar(30, AN - 30), malo = e.t > 8 && Math.random() < Math.min(0.22, 0.1 + e.t / 700); e.f.push({ x, y: AL + 20, vx: (AN / 2 - x) * azar(0.1, 0.55), vy: -azar(300, 370), a: azar(0, 6), g: azar(-3, 3), q: malo ? -1 : entero(VER.length) }); k.sonar.lanzar(); });
      e.sale = Math.max(0.65, 1.7 - e.t / 70);
    };
    const corta = (o, ang) => {
      if (o.q < 0) {
        e.acaba = true; k.sonar.explota(3); k.sonar.golpe(); k.tiembla(8); e.humo = { x: o.x, y: o.y, t: 0 };
        k.chispas.suelta(o.x, o.y, { n: 60, v: 230, g: 120, roza: 2, colores: 'yorWw', t: 4, vida: 1.2 }); for (let i = 0; i < 12; i++) k.chispas.suelta(o.x, o.y, { n: 4, v: 260, g: 40, roza: 2.5, ang: i * 0.5236, abre: 0.06, colores: 'yw', t: 2, vida: 0.9 }); k.fin(1.7); return;
      }
      const v = VER[o.q]; o.va = true; e.combo += 1; e.tCombo = 0.35;
      for (const s of [-1, 1]) e.mit.push({ q: o.q, s, x: o.x, y: o.y, vx: o.vx + Math.cos(ang + 1.57) * 55 * s, vy: o.vy * 0.5 + Math.sin(ang + 1.57) * 55 * s, a: ang, g: s * azar(2, 5) });
      k.suma(10); k.sonar.corte(); k.sonar.fruta(o.q + 1);
      k.chispas.suelta(o.x, o.y, { n: 22, v: 150, g: 280, ang, abre: 1.2, colores: v.zumo, t: 3, vida: 0.8 }); k.chispas.suelta(o.x, o.y, { n: 12, v: 110, g: 280, ang: ang + 3.14, abre: 1.2, colores: v.zumo, t: 2 });
      e.manchas.push({ x: o.x, y: o.y, t: 0, k: v.zumo[0], p: Array.from({ length: 9 }, () => [azar(-16, 16), azar(-14, 14), azar(2, 7)]) }); if (e.manchas.length > 14) e.manchas.shift();
    };
    return {
      e,
      avanzar(dt, m) {
        e.t += dt; e.sale -= dt; if (e.humo) e.humo.t += dt; if (e.sale < 0 && !e.acaba) lanza();
        const r = m.raton; let trazo = null;
        if (r.abajo) { const u = e.filo.at(-1); if (r.pulsa) { trazo = [r.x0, r.y0, r.x, r.y]; e.filo.push({ x: r.x0, y: r.y0, t: 0, nuevo: true }); } else if (u) trazo = [u.x, u.y, r.x, r.y]; e.filo.push({ x: r.x, y: r.y, t: 0 }); e.cx = r.x; e.cy = r.y; e.teclas = false; }
        else if (m.x || m.y || m.a) { e.teclas = true; const x = limita(e.cx + m.x * 260 * dt, 6, AN - 6), y = limita(e.cy + m.y * 260 * dt, 20, AL - 6); if (m.a) { trazo = [e.cx, e.cy, x, y]; e.filo.push({ x, y, t: 0 }); } e.cx = x; e.cy = y; }
        e.filo = e.filo.filter((f) => (f.t += dt) < 0.16);
        if (e.tCombo > 0 && (e.tCombo -= dt) <= 0) { if (e.combo > 2) { const n = e.combo * 20; k.suma(n); k.letrero(limita(e.cx, 50, 174), limita(e.cy, 60, 230), `${e.combo} de una`, 'y', 2); k.sonar.premio(); } e.combo = 0; }
        for (const o of e.f) {
          o.vy += 330 * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.a += o.g * dt;
          if (o.q < 0 && Math.random() < 0.6) k.chispas.suelta(o.x + Math.sin(o.a) * 13, o.y - Math.cos(o.a) * 13, { n: 1, v: 50, colores: 'yow', vida: 0.35 });
          if (trazo && !o.va && !e.acaba) { const [x0, y0, x1, y1] = trazo, dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy, f = l ? limita(((o.x - x0) * dx + (o.y - y0) * dy) / l, 0, 1) : 0, rr = o.q < 0 ? 9 : VER[o.q].r + 3; if (l > 0.5 && Math.hypot(x0 + dx * f - o.x, y0 + dy * f - o.y) < rr) corta(o, Math.atan2(dy, dx)); }
          if (!o.va && o.vy > 0 && o.y > AL + 26) { o.va = true; if (o.q >= 0 && !e.acaba) { e.fallos += 1; k.sonar.no(); k.letrero(limita(o.x, 12, 212), AL - 30, '×', 'r', 3); if (e.fallos > 2) { e.acaba = true; k.sonar.caida(); k.fin(1); } } }
        }
        e.f = e.f.filter((o) => !o.va && !(o.q < 0 && e.humo));
        e.mit = e.mit.filter((o) => { o.vy += 420 * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.a += o.g * dt; return o.y < AL + 30; });
        e.manchas = e.manchas.filter((q) => (q.t += dt) < 7);
      },
      pintar(p, t) {
        p.limpia('#a9713f'); for (let y = 0; y < AL; y += 36) { p.caja(0, y, AN, 34, y % 72 ? '#b57c48' : '#ad7542'); p.caja(0, y + 34, AN, 2, '#7d4f29'); for (let i = 0; i < 7; i++) p.caja((i * 53 + y * 3) % AN, y + 6 + ((i * 11) % 24), 22, 1, '#9b6536'); }
        for (const q of e.manchas) { p.c.globalAlpha = 0.5 * limita((7 - q.t) / 3, 0, 1); const s = Math.min(1, q.t * 9); for (const [a, b, r] of q.p) p.disco(q.x + a * s, q.y + b * s, r * s, q.k); } p.c.globalAlpha = 1;
        const gira = (s, o, corte) => { const r = s.width / 2; p.c.save(); p.c.translate(Math.round(o.x), Math.round(o.y)); p.c.rotate(o.a); if (corte) { p.c.beginPath(); p.c.rect(-r - 2, corte > 0 ? 0 : -r - 2, r * 2 + 4, r + 2); p.c.clip(); } p.c.drawImage(s, -r, -s.height / 2); p.c.restore(); };
        for (const o of e.mit) { const v = VER[o.q]; gira(v.d, o, o.s); }
        for (const o of e.f) if (o.q < 0) { p.disco(o.x, o.y, 15 + Math.sin(t * 6) * 1.5, '#d98a32'); gira(PETARDO, o); } else gira(VER[o.q].f, o);
        for (let i = 1; i < e.filo.length; i++) { const a = e.filo[i - 1], b = e.filo[i]; if (b.nuevo) continue; const g = Math.max(1, Math.round(5 * (1 - b.t / 0.16))); p.linea(a.x - g / 2, a.y - g / 2, b.x - g / 2, b.y - g / 2, g > 2 ? 'w' : 'c', g); }
        if (e.teclas) { p.aro(e.cx, e.cy, 6, 'w'); p.punto(e.cx, e.cy, 'w'); }
        if (e.humo) { const f = Math.min(1, e.humo.t * 1.8); for (let i = 0; i < 12; i++) p.disco(e.humo.x + Math.cos(i * 0.52) * f * 44, e.humo.y + Math.sin(i * 0.52) * f * 44, 15 * (1 - f * 0.8), i % 2 ? 'o' : 'y'); for (let i = 0; i < 3; i++) p.aro(e.humo.x, e.humo.y, f * 110 - i, 'W'); }
        for (let i = 0; i < 3; i++) p.texto('×', AN - 44 + i * 13, 18, i < e.fallos ? 'r' : '#6b4522', { escala: 2 });
      },
    };
  },
  portada(p, t) {
    p.limpia('#a9713f'); for (let y = 0; y < AL; y += 36) { p.caja(0, y, AN, 34, y % 72 ? '#b57c48' : '#ad7542'); p.caja(0, y + 34, AN, 2, '#7d4f29'); }
    [0, 1, 4, 5, 2, 3].forEach((q, i) => { const c = t * 0.8 + i * 0.7, a = c % 2.4, x = 36 + ((i * 71) % 156), y = 300 - Math.sin((a / 2.4) * 3.14) * (150 + (i % 3) * 22), s = VER[q].f, cor = a > 1.2, r = VER[q].r; for (const l of cor ? [-1, 1] : [0]) { p.c.save(); p.c.translate(x + l * (a - 1.2) * 26, y); p.c.rotate(c * 2 + l * (a - 1.2)); if (l) { p.c.beginPath(); p.c.rect(-60, l > 0 ? 0 : -60, 120, 60); p.c.clip(); } p.c.scale(1.7, 1.7); p.c.drawImage(cor ? VER[q].d : s, -r, -r); p.c.restore(); } });
    const f = (t % 1.6) / 0.35; if (f < 1) p.linea(20 + f * 60, 240 - f * 40, 60 + f * 140, 210 - f * 90, 'w', 3);
  },
};
