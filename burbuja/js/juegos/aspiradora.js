// La aspiradora: recoge todas las pelusas de la casa. Los gatos no están de acuerdo.

import { AN, AL, sprite, trazado, esfera, silueta, uno, azar } from '../pantalla.js';

const L = 14, X0 = 7, Y0 = 20;
// # pared, . pelusa, o ovillo, - cesta de los gatos, espacio nada
const CASA = ['###############', '#......#......#', '#o##.#.#.#.##o#', '#.............#', '#.##.#.#.#.##.#', '#....#...#....#', '####.## ##.####', '    .     .    ', '####.#---#.####', '#....#   #....#', '#.##.#####.##.#', '#......P......#', '#.#.##.#.##.#.#', '#.#....#....#.#', '#o#.##...##.#o#', '#...#..#..#...#', '#.#...###...#.#', '###############'];
const COLS = 15, FILAS = CASA.length;
const ROBOT = esfera(6.5, ['w', 'g', 'G', 'k'], (u, v, d) => (d > 0.62 && d < 0.78 ? '#6f748c' : d < 0.25 ? 'l' : null));
const gato = (a, b) => sprite('a.........a.\naa.......aa.\naaaaaaaaaaa.\naawkaaawkaa.\naawkaaawkaa.\naaaaapaaaaa.\n.aabaaabaaa.\n..aaaaaaaaab\n..aaaaaaaa.b\n.aaaaaaaaabb\n.aa.aa.aa...\n.bb.bb.bb...', { a, b });
const GATOS = [gato('o', 'O'), gato('g', 'G'), gato('W', 'S'), gato('v', 'V')], SUSTO = gato('b', 'B'), OJOS = sprite('wk..wk\nwk..wk');
const OVILLO = sprite('..rrrr..\n.rprrpr.\nrprrprrr\nrrrprrpR\nrrprrprR\nrprrprRR\n.rrrrRR.\n..RRRR.w');
const DIR = [[1, 0], [-1, 0], [0, -1], [0, 1]];

export default {
  id: 'aspiradora', nombre: 'La aspiradora', corto: 'Aspiradora', lema: 'Ni una pelusa en la casa', color: 'g', mando: 'cruz', gesto: 'sigue', emblema: GATOS[0],
  ayuda: ['Recoge las pelusas sin tocar a los gatos.', 'Con un ovillo, huyen ellos.'],
  crear(k) {
    const e = { vidas: 3, nivel: 0, turbo: 0, racha: 0, para: 0 };
    const pared = (x, y, g) => { const c = CASA[y]?.[(x + COLS) % COLS]; return c === undefined || c === '#' || (c === '-' && !g) || (!g && y === 9 && x > 5 && x < 9); };
    const coloca = () => { e.r = { x: 7, y: 11, f: 0, d: [-1, 0], q: [-1, 0], a: 3.14 }; e.g = [0, 1, 2, 3].map((i) => ({ i, x: [7, 6, 7, 8][i], y: i ? 9 : 7, f: 0, d: [i % 2 ? 1 : -1, 0], sale: [0, 2, 5, 9][i], casa: i > 0 })); e.para = 1.6; e.turbo = 0; };
    const nivel = () => { e.nivel += 1; e.m = CASA.map((f) => [...f].map((c) => (c === '.' ? 1 : c === 'o' ? 2 : 0))); e.quedan = e.m.flat().filter(Boolean).length; coloca(); k.letrero(AN / 2, 170, `Casa ${e.nivel}`, 'y', 2); };
    nivel();
    const px = (o) => X0 + (o.x + o.d[0] * o.f) * L + 7, py = (o) => Y0 + (o.y + o.d[1] * o.f) * L + 7;
    const anda = (o, v, elige, g) => { o.f += v; while (o.f >= 1) { o.f -= 1; o.x = (o.x + o.d[0] + COLS) % COLS; o.y += o.d[1]; elige(o); if (pared(o.x + o.d[0], o.y + o.d[1], g)) { o.f = 0; break; } } };
    const come = (o) => {
      const v = e.m[o.y][o.x]; if (v) {
        e.m[o.y][o.x] = 0; e.quedan -= 1; const x = X0 + o.x * L + 7, y = Y0 + o.y * L + 7;
        if (v === 1) { k.suma(10); k.sonar.pelusa(e.quedan % 2); for (let i = 0; i < 3; i++) k.chispas.suelta(x + azar(-6, 6), y + azar(-6, 6), { n: 1, v: 12, g: 0, colores: 'wg', vida: 0.3 }); } else { k.suma(50); e.turbo = Math.max(3.5, 8 - e.nivel * 0.5); e.racha = 0; k.sonar.especial(); k.chispas.suelta(x, y, { n: 26, v: 110, g: 0, roza: 2, colores: 'rpw', t: 2 }); e.g.forEach((q) => { if (!q.ojos && !q.casa) { q.d = q.d.map((w) => -w || 0); q.x = (q.x - q.d[0] * 1 + COLS) % COLS; q.y -= q.d[1]; q.f = 1 - q.f; if (pared(q.x, q.y, true)) { q.x = (q.x + q.d[0] + COLS) % COLS; q.y += q.d[1]; q.f = 0; } } }); }
        if (!e.quedan) { k.suma(1000); k.sonar.nivel(); k.letrero(AN / 2, 150, '¡Como una patena!', 'y', 2); e.brilla = 2; e.para = 2; k.luego(2, () => { e.brilla = 0; nivel(); }); }
      }
      if (!pared(o.x + o.q[0], o.y + o.q[1])) o.d = o.q;
    };
    const piensa = (g) => {
      const r = e.r; if (g.ojos && g.y === 9 && g.x > 5 && g.x < 9) { g.ojos = false; g.casa = true; g.sale = 1.5; }
      const op = DIR.filter((d) => !(d[0] === -g.d[0] && d[1] === -g.d[1]) && !pared(g.x + d[0], g.y + d[1], g.ojos)); if (!op.length) { g.d = g.d.map((v) => -v || 0); return; }
      const lejos = Math.hypot(r.x - g.x, r.y - g.y); let m = [r.x, r.y];
      if (g.ojos) m = [7, 9]; else if (g.i === 1) m = [r.x + r.d[0] * 4, r.y + r.d[1] * 4]; else if (g.i === 2 && lejos < 5) m = [1, 16]; else if (g.i === 3 && Math.random() < 0.55) m = [Math.random() * 15, Math.random() * 17];
      if (e.turbo && !g.ojos) { g.d = uno(op); return; }
      g.d = op.sort((a, b) => Math.hypot(g.x + a[0] - m[0], g.y + a[1] - m[1]) - Math.hypot(g.x + b[0] - m[0], g.y + b[1] - m[1]))[0];
    };
    return {
      e,
      avanzar(dt, m) {
        const r = e.r; if (e.brilla) return;
        for (const [si, d] of [[m.x < 0, DIR[1]], [m.x > 0, DIR[0]], [m.y < 0, DIR[2]], [m.y > 0, DIR[3]]]) if (si && !(m.toca.gana && d !== r.q)) r.q = d;
        for (const [si, d] of [[m.toca.izq, DIR[1]], [m.toca.der, DIR[0]], [m.toca.arr, DIR[2]], [m.toca.aba, DIR[3]]]) if (si) r.q = d;
        if (e.para > 0) { e.para -= dt; return; }
        e.turbo = Math.max(0, e.turbo - dt); const v = (5.6 + Math.min(1.6, e.nivel * 0.2)) * dt;
        if (r.q[0] === -r.d[0] && r.q[1] === -r.d[1] && r.f > 0) { r.x = (r.x + r.d[0] + COLS) % COLS; r.y += r.d[1]; r.d = r.q; r.f = 1 - r.f; }
        if (r.f === 0 && !pared(r.x + r.q[0], r.y + r.q[1])) r.d = r.q; if (r.f > 0 || !pared(r.x + r.d[0], r.y + r.d[1])) anda(r, v, come);
        const a = Math.atan2(r.d[1], r.d[0]); r.a += Math.atan2(Math.sin(a - r.a), Math.cos(a - r.a)) * Math.min(1, dt * 16);
        for (const g of e.g) {
          if (g.casa) { g.sale -= dt; g.d = [0, 0]; g.f = 0; if (g.sale < 0) { g.casa = false; g.x = 7; g.y = 7; g.d = uno([DIR[0], DIR[1]]); k.chispas.suelta(X0 + 7 * L + 7, Y0 + 8 * L, { n: 6, v: 40, colores: 'wg' }); } continue; }
          const vg = v * (g.ojos ? 2.2 : e.turbo ? 0.55 : 0.8 + Math.min(0.17, e.nivel * 0.03)); if (g.f === 0 && pared(g.x + g.d[0], g.y + g.d[1], g.ojos)) piensa(g); anda(g, vg, piensa, g.ojos);
          if (g.ojos || Math.hypot(px(g) - px(r), py(g) - py(r)) > 9) continue;
          if (e.turbo) { g.ojos = true; e.racha += 1; const n = 200 * 2 ** (e.racha - 1); k.suma(n); k.letrero(px(g), py(g), `+${n}`, 'c', 2); k.sonar.maullido(1); k.chispas.suelta(px(g), py(g), { n: 22, v: 100, g: 40, roza: 1.6, colores: [['o', 'g', 'W', 'v'][g.i], 'w'], t: 2 }); e.para = 0.25; } else { e.vidas -= 1; k.sonar.maullido(0); k.sonar.golpe(); k.tiembla(5); e.rota = 1; k.chispas.suelta(px(r), py(r), { n: 34, v: 130, g: 160, colores: 'gGwl', t: 3, vida: 1 }); for (let i = 0; i < 12; i++) k.chispas.suelta(px(r), py(r), { n: 1, v: 40, g: -12, colores: 'gG', t: 4, vida: 1.4 }); e.para = 9; if (e.vidas < 1) k.fin(1.5); else k.luego(1.3, () => { e.rota = 0; coloca(); }); return; }
        }
      },
      pintar(p, t) {
        p.limpia('#5b3a22'); for (let y = 0; y < FILAS; y++) for (let x = 0; x < COLS; x++) { const a = X0 + x * L, b = Y0 + y * L; if (CASA[y][x] !== '#') { p.caja(a, b, L, L, (x + y) % 2 ? '#d9b27c' : '#d2a870'); p.caja(a, b + 6, L, 1, '#c79c62'); } }
        const muro = e.brilla && Math.sin(t * 6) > 0 ? ['#fff', '#cfe'] : [['#5b8fb0', '#8fc0d8'], ['#a8604f', '#d99080'], ['#5f8f5a', '#98c78a'], ['#80609f', '#b795d6']][(e.nivel - 1) % 4];
        for (let y = 0; y < FILAS; y++) for (let x = 0; x < COLS; x++) if (CASA[y][x] === '#') { const a = X0 + x * L, b = Y0 + y * L, h = (i, j) => CASA[y + j]?.[x + i] === '#'; const i = h(-1, 0) ? 0 : 1, d = h(1, 0) ? 0 : 1, s = h(0, -1) ? 0 : 1, f = h(0, 1) ? 0 : 3; if (f) p.caja(a + i, b + L - 3, L - i - d, 4, '#2e2230'); p.caja(a + i, b + s, L - i - d, L - s - f, muro[0]); if (s) p.caja(a + i, b + 1, L - i - d, 2, muro[1]); if (i) p.caja(a + 1, b + s, 1, L - s - f, muro[1]); }
        p.caja(X0 + 6 * L, Y0 + 8 * L + 5, 3 * L, 4, 'O'); p.caja(X0 + 6 * L, Y0 + 9 * L, 3 * L, L, '#a8764a'); for (let x = 0; x < 42; x += 4) p.caja(X0 + 6 * L + x, Y0 + 8 * L + 5, 2, 4, 'S');
        e.m.forEach((f, y) => f.forEach((v, x) => { const a = X0 + x * L + 7, b = Y0 + y * L + 7; if (v === 1) { p.caja(a - 1, b - 1, 3, 3, '#8f8794'); p.punto(a - 2, b + 1, '#8f8794'); p.punto(a + 2, b - 2, '#8f8794'); p.punto(a, b, 'w'); } if (v === 2) p.dibuja(OVILLO, a, b + Math.sin(t * 4), { centro: true }); }));
        p.c.save(); p.c.beginPath(); p.c.rect(X0, Y0, COLS * L, FILAS * L); p.c.clip();
        if (!e.rota) { const x = px(e.r), y = py(e.r), a = e.r.a + Math.sin(t * 18) * 0.5; p.disco(x, y + 1, 6, '#8a6238'); p.linea(x + Math.cos(e.r.a) * 5 - Math.sin(a) * 4, y + Math.sin(e.r.a) * 5 + Math.cos(a) * 4, x + Math.cos(e.r.a) * 6 + Math.sin(a) * 4, y + Math.sin(e.r.a) * 6 - Math.cos(a) * 4, 'y', 2); p.dibuja(ROBOT, x - 6, y - 6); p.caja(x + Math.cos(e.r.a) * 4 - 1, y + Math.sin(e.r.a) * 4 - 1, 2, 2, e.turbo ? 'r' : 'c'); }
        for (const g of e.g) { const x = px(g), y = py(g) - Math.abs(Math.sin(t * 9 + g.i)) * 1.4; if (g.ojos) p.dibuja(OJOS, x - 3, y - 2); else p.dibuja(e.turbo && !g.casa ? (e.turbo > 2 || Math.sin(t * 15) > 0 ? SUSTO : GATOS[g.i]) : GATOS[g.i], x - 6, y - 7, { espejo: g.d[0] < 0 }); }
        p.c.restore();
        for (let i = 0; i < e.vidas; i++) p.dibuja(ROBOT, 8 + i * 15, AL - 14); if (e.turbo) p.caja(AN - 88, AL - 10, e.turbo * 10, 4, 'c');
      },
    };
  },
  portada(p, t) {
    for (let y = 0; y < AL; y += 14) { p.caja(0, y, AN, 14, (y / 14) % 2 ? '#d9b27c' : '#d2a870'); p.caja(0, y, AN, 1, '#c79c62'); }
    const x = ((t * 46) % 420) - 100; for (let i = 0; i < 12; i++) { const a = i * 22; if (a > x + 40) { p.disco(a, 170, 4, '#8f8794'); p.disco(a - 1, 169, 2, 'w'); } }
    p.dibuja(ROBOT, x - 10, 144, { escala: 4 }); GATOS.forEach((g, i) => p.dibuja(g, x - 90 - i * 46 + 20, 140 - Math.abs(Math.sin(t * 8 + i)) * 8, { escala: 4 }));
    p.dibuja(OVILLO, 88 + Math.sin(t) * 40, 226, { escala: 5 });
  },
};
