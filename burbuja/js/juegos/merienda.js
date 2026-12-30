// La merienda: cambia dos dulces de sitio y junta tres. Con cuatro o cinco
// sale uno especial. Cada bandeja pide unos dulces y da unos movimientos.

import { AN, AL, sprite, trazado, azar, entero, uno, limita } from '../pantalla.js';

const L = 26, N = 8, X0 = 8, Y0 = 68, T = 22, C = 10.5;
const d2 = (x, y) => Math.hypot(x - C, y - C);
// Seis dulces, cada uno con su forma y su color
const DULCES = [
  trazado(T, T, (x, y) => { const r = d2(x, y); if (r > 10.6 || r < 3) return null; if (r > 9.7) return 'O'; if (r < 3.8) return 'O'; const g = r < 9 + Math.sin(Math.atan2(y - C, x - C) * 5) * 0.7; if (!g) return 'S'; const k = (x * 7 + y * 11) % 23; return k === 0 ? 'w' : k === 7 ? 'c' : k === 13 ? 'y' : y + x < 16 ? '#ffb3e0' : y + x > 27 ? 'P' : 'p'; }),
  trazado(T, T, (x, y) => { // bombón con forma de corazón
    const dentro = (a, b) => { const u = (a - C) / 9.6, v = (12.2 - b) / 9.2, q = u * u + v * v - 0.62; return q * q * q * 1.6 - u * u * v * v * v < 0; };
    if (!dentro(x, y)) return null;
    if (!dentro(x - 1, y) || !dentro(x + 1, y) || !dentro(x, y + 1) || !dentro(x, y - 1)) return 'M';
    if (x > 4 && x < 8 && y > 4 && y < 7) return 'W';
    if (Math.abs(((x + y * 1.7) % 7) - 3) < 0.7 && y > 7 && y < 16) return '#ffd9b0';
    return x + y < 17 ? '#b9713f' : x + y > 25 ? '#5a3218' : 'm';
  }),
  trazado(T, T, (x, y) => { const r = Math.hypot(x - C, y - 8.5); if (r <= 8.6) { if (r > 7.8) return 'R'; const s = (Math.atan2(y - 8.5, x - C) / 6.2832 * 2 + r / 4.4 + 9) % 1; return s < 0.5 ? (x + y < 14 ? '#ff7a7a' : 'r') : 'w'; } return Math.abs(x - C) < 1.2 && y > 16 ? (x < C ? 'w' : 'g') : null; }),
  trazado(T, T, (x, y) => { const u = Math.abs(x - C), v = Math.abs(y - C); if (u > 9.6 || v > 9.6 || u + v > 16.5) return null; if (u > 8.6 || v > 8.6 || u + v > 15.5) return 'T'; if ((x === 6 && y < 9 && y > 4) || (y === 5 && x < 10 && x > 5)) return 'w'; if ((x * 5 + y * 3) % 17 === 0) return 'W'; return x + y < 18 ? '#a8f56e' : x + y > 28 ? 'L' : 'l'; }),
  trazado(T, T, (x, y) => { const u = Math.abs(x - C), v = Math.abs(y - C), r = d2(x, y); if (r < 6.8) return r > 6 ? 'Y' : x + y < 17 ? 'W' : (x - y + 30) % 6 < 2 ? 'o' : 'y'; return u > 6 && u < 10.8 && v < (u - 4) * 0.9 ? ((x * 2 + y) % 4 === 0 || u > 10 ? 'Y' : 'W') : null; }),
  trazado(T, T, (x, y) => { const u = Math.abs(x - C); if (y > 11) return u < 8.4 - (y - 11) * 0.28 && y < 21 ? (Math.floor(x + (y - 11) * 0.12 * (x < C ? 1 : -1)) % 3 === 0 ? 'V' : 'v') : null; const r = Math.hypot((x - C) / 10.4, (y - 9.5) / 6.2); if (Math.hypot(x - C, y - 2.6) < 2.6) return x < C && y < 2.5 ? '#ff8a8a' : 'r'; return r < 1 ? (r > 0.88 ? 'g' : x + y < 15 ? 'w' : (x * 3 + y * 7) % 19 === 0 ? 'p' : '#e6dcff') : null; }),
];
const TONOS = [['p', 'P', '#ffb3e0'], ['m', 'M', 'S'], ['r', 'w', 'R'], ['l', 'L', '#a8f56e'], ['y', 'o', 'W'], ['v', 'w', 'V']];
const SURTIDO = trazado(T, T, (x, y) => { const r = d2(x, y); if (r > 10.6) return null; if (r > 9.6) return 'w'; const a = Math.floor(((Math.atan2(y - C, x - C) + 3.1416) / 6.2832) * 6 + r * 0.12) % 6; return Math.hypot(x - 7, y - 6) < 1.8 ? 'w' : 'royclp'[a]; });
const MIGA = sprite('.m\nmS'), PAPEL = sprite('W.y\nyWy\ny.W'), GOTA = sprite('.p.\nppP\n.P.'), GEL = sprite('.ll.\nlwlL\nllLL\n.LL.'), CREMA = sprite('.ww\nwww\n.wg');

function migas(k, q, x, y) {
  const c = k.chispas;
  c.suelta(x, y, { n: 4, v: 70, g: 0, roza: 5, vida: 0.22, colores: 'w', t: 2 });
  if (q === 0) for (let i = 0; i < 6; i++) c.pieza(GOTA, x + Math.cos(i * 1.05) * 6, y + Math.sin(i * 1.05) * 6, Math.cos(i * 1.05) * 60, Math.sin(i * 1.05) * 60 - 40, { g: 260, vida: 0.8, fijo: true });
  if (q === 1) for (let i = 0; i < 8; i++) c.pieza(MIGA, x, y, azar(-90, 90), azar(-110, 10), { g: 330, vida: 0.8 });
  if (q === 2) for (let i = 0; i < 18; i++) c.suelta(x, y, { n: 1, v: 30 + i * 6, g: 0, roza: 3, vida: 0.7, ang: i * 0.7, abre: 0.02, colores: i % 2 ? 'r' : 'w', t: 2 });
  if (q === 3) for (let i = 0; i < 5; i++) c.pieza(GEL, x, y, azar(-70, 70), azar(-150, -50), { g: 420, vida: 0.9, fijo: true });
  if (q === 4) for (let i = 0; i < 4; i++) c.pieza(PAPEL, x, y, azar(-80, 80), azar(-90, 10), { g: 60, roza: 2.4, mece: 70, vida: 1.3 });
  if (q === 5) { for (let i = 0; i < 4; i++) c.pieza(CREMA, x, y - 4, azar(-60, 60), azar(-130, -40), { g: 300, vida: 0.9 }); c.suelta(x, y, { n: 5, v: 60, colores: 'vV', t: 2 }); }
}

export default {
  id: 'merienda', nombre: 'La merienda', lema: 'Junta tres dulces iguales', color: 'p', mando: 'desliza', emblema: DULCES[0],
  ayuda: ['Cambia dos dulces vecinos y junta tres.', 'Con cuatro o cinco sale uno especial.'],
  botones: ['Elige'],
  crear(k) {
    const e = { nivel: 0, g: [], modo: 'quieto', t: 0, cx: 3, cy: 3, cogido: null, cadena: 0, rayos: [], ocio: 0, tarros: [] };
    const nuevo = (y = 0) => ({ q: entero(6), e: '', dx: 0, dy: y, vy: 0, bota: 0 });
    const en = (x, y) => e.g[y]?.[x];
    const px = (x) => X0 + x * L + 13, py = (y) => Y0 + y * L + 13;
    // Todas las tiradas de tres o más
    const tiradas = () => {
      const r = [];
      for (const v of [0, 1]) for (let a = 0; a < N; a++) for (let b = 0; b < N;) {
        const de = (i) => (v ? en(a, i) : en(i, a)); let n = 1;
        const q = de(b)?.q; while (b + n < N && q >= 0 && de(b + n)?.q === q) n += 1;
        if (n > 2 && q >= 0) r.push({ q, v, casas: Array.from({ length: n }, (_, i) => (v ? [a, b + i] : [b + i, a])) });
        b += n;
      }
      return r;
    };
    const cambia = (a, b) => { const c = en(...a); e.g[a[1]][a[0]] = en(...b); e.g[b[1]][b[0]] = c; };
    const vale = (a, b) => { if (en(...a).q < 0 || en(...b).q < 0 || (en(...a).e && en(...b).e)) return true; cambia(a, b); const r = tiradas().length > 0; cambia(a, b); return r; };
    const pista = () => { const r = []; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) for (const [dx, dy] of [[1, 0], [0, 1]]) if (x + dx < N && y + dy < N && vale([x, y], [x + dx, y + dy])) r.push([[x, y], [x + dx, y + dy]]); return r.length ? uno(r) : null; };
    const reparte = () => { do { e.g = Array.from({ length: N }, () => Array.from({ length: N }, () => nuevo())); } while (tiradas().length || !pista()); e.g.forEach((f, y) => f.forEach((c, x) => { c.dy = -230 - (N - y) * 8 - x * 6; })); e.modo = 'cae'; };
    const nivel = () => {
      e.nivel += 1; e.mov = 18 + Math.min(6, e.nivel);
      const v = [0, 1, 2, 3, 4, 5].sort(() => Math.random() - 0.5).slice(0, Math.min(3, 1 + Math.ceil(e.nivel / 2)));
      e.pide = v.map((q) => ({ q, n: Math.round((e.nivel === 1 ? 20 : 26 + e.nivel * 3) / v.length ** 0.62) }));
      e.gana = false; e.cadena = 0; reparte(); k.letrero(AN / 2, 150, `Bandeja ${e.nivel}`, 'y', 2);
    };
    nivel();
    const rayo = (x, y, v, q) => e.rayos.push({ x: px(x), y: py(y), v, t: 0, k: TONOS[q]?.[0] || 'w' });
    // Quita casillas y dispara los especiales que haya entre ellas
    const quita = (lista, crear = []) => {
      const cola = lista.map(([x, y]) => [x, y, 0]), vistas = new Set(cola.map(([x, y]) => x + y * N)); let n = 0;
      const mete = (x, y, d) => { if (x >= 0 && y >= 0 && x < N && y < N && !vistas.has(x + y * N)) { vistas.add(x + y * N); cola.push([x, y, d]); } };
      for (let i = 0; i < cola.length; i++) {
        const [x, y, d] = cola[i], c = en(x, y); if (!c || c.va) continue;
        c.va = 0.001; c.espera = d; n += 1;
        const { q, e: tipo } = c;
        k.luego(d, () => { migas(k, q, px(x), py(y)); if (tipo === 'h' || tipo === 'v') { rayo(x, y, tipo === 'v', q); k.sonar.rayo(); } if (tipo === 'b') { e.rayos.push({ x: px(x), y: py(y), aro: 1, t: 0, k: TONOS[q][0] }); k.sonar.explota(2); k.tiembla(4); } });
        if (tipo === 'h') for (let a = 0; a < N; a++) mete(a, y, d + Math.abs(a - x) * 0.03);
        if (tipo === 'v') for (let a = 0; a < N; a++) mete(x, a, d + Math.abs(a - y) * 0.03);
        if (tipo === 'b') for (let a = -2; a < 3; a++) for (let b = -2; b < 3; b++) if (Math.abs(a) + Math.abs(b) < 4) mete(x + a, y + b, d + 0.05 * Math.hypot(a, b));
        if (tipo === 'a') { const otro = entero(6); e.g.forEach((f, b) => f.forEach((w, a) => { if (w && w.q === (c.con ?? otro)) mete(a, b, d + 0.08 + Math.random() * 0.25); })); k.sonar.premio(); }
        const p = e.pide.find((w) => w.q === q && w.n > 0);
        if (p) { p.n -= 1; const i2 = e.pide.indexOf(p); k.luego(d, () => e.tarros.push({ q, x: px(x), y: py(y), a: 96 + i2 * 44, t: 0 })); }
      }
      e.nace = crear; e.cadena += 1; e.dura = 0.2 + Math.max(0, ...cola.map((c) => c[2]));
      const pts = n * 10 * e.cadena; k.suma(pts); k.sonar.dulce(e.cadena, n);
      const m = lista[Math.floor(lista.length / 2)]; if (m) k.letrero(px(m[0]), py(m[1]), `+${pts}`, 'w', pts > 200 ? 2 : 1);
      if (e.cadena === 3) k.letrero(AN / 2, 120, '¡Qué rico!', 'y', 2); if (e.cadena === 5) k.letrero(AN / 2, 120, '¡Empacho!', 'p', 3);
      e.modo = 'revienta'; e.t = 0;
    };
    const resuelve = (movidas = []) => {
      const r = tiradas(); if (!r.length) return false;
      const cuenta = new Map(), crear = [], usadas = new Set();
      r.forEach((s) => s.casas.forEach(([x, y]) => { const i = x + y * N; cuenta.set(i, (cuenta.get(i) || 0) + 1); }));
      const sitio = (s) => movidas.find((m) => s.casas.some(([x, y]) => x === m[0] && y === m[1])) || s.casas[Math.floor(s.casas.length / 2)];
      for (const s of r.sort((a, b) => b.casas.length - a.casas.length)) {
        const cruce = s.casas.find(([x, y]) => cuenta.get(x + y * N) > 1), id = s.casas.map(([x, y]) => x + y * N);
        if (id.some((i) => usadas.has(i))) continue;
        let tipo = ''; if (s.casas.length > 4) tipo = 'a'; else if (cruce) tipo = 'b'; else if (s.casas.length === 4) tipo = s.v ? 'h' : 'v';
        if (tipo) { const [x, y] = tipo === 'b' ? cruce : sitio(s); crear.push({ x, y, q: tipo === 'a' ? -1 : s.q, e: tipo }); id.forEach((i) => usadas.add(i)); if (cruce) r.filter((o) => o !== s && o.casas.some(([a, b]) => a === cruce[0] && b === cruce[1])).forEach((o) => o.casas.forEach(([a, b]) => usadas.add(a + b * N))); }
      }
      quita([...cuenta.keys()].map((i) => [i % N, Math.floor(i / N)]), crear); return true;
    };
    const mueve = (a, b) => {
      e.cogido = null; if (e.modo !== 'quieto' || !en(...b)) return;
      const dx = (b[0] - a[0]) * L, dy = (b[1] - a[1]) * L, bien = vale(a, b);
      e.a = a; e.b = b; e.bien = bien; cambia(a, b);
      Object.assign(en(...b), { dx: -dx, dy: -dy }); Object.assign(en(...a), { dx, dy });
      e.modo = 'cambia'; e.t = 0; e.pista = null; e.ocio = 0; k.sonar.menu();
    };
    const tras = () => { // Ya han llegado los dos a su sitio
      const A = en(...e.a), B = en(...e.b);
      if (!e.bien) { cambia(e.a, e.b); const dx = (e.b[0] - e.a[0]) * L, dy = (e.b[1] - e.a[1]) * L; Object.assign(en(...e.a), { dx, dy }); Object.assign(en(...e.b), { dx: -dx, dy: -dy }); e.modo = 'vuelve'; e.t = 0; k.sonar.no(); return; }
      e.mov -= 1; e.cadena = 0;
      if (A.q < 0 && B.q < 0) quita(e.g.flatMap((f, y) => f.map((_, x) => [x, y])));
      else if (A.q < 0 || B.q < 0) { const [u, o, s] = A.q < 0 ? [A, B, e.a] : [B, A, e.b]; u.con = o.q; if (o.e) e.g.flat().forEach((c) => { if (c.q === o.q && !c.e) c.e = o.e === 'b' ? 'b' : uno(['h', 'v']); }); quita([s]); }
      else if (A.e && B.e) { if (A.e !== 'b' && B.e !== 'b') { A.e = 'h'; B.e = 'v'; } quita([e.a, e.b]); if (A.e === 'b' || B.e === 'b') { const [x, y] = e.b, l = []; for (let i = 0; i < N; i++) for (const j of [-1, 0, 1]) l.push([i, limita(y + j, 0, 7)], [limita(x + j, 0, 7), i]); quita(l); for (const j of [-1, 0, 1]) { rayo(x, limita(y + j, 0, 7), false, 4); rayo(limita(x + j, 0, 7), y, true, 4); } k.tiembla(5); } }
      else resuelve([e.a, e.b]);
    };
    const rellena = () => {
      for (const c of e.nace || []) e.g[c.y][c.x] = { q: c.q, e: c.e, dx: 0, dy: 0, vy: 0, bota: 1 };
      if (e.nace?.length) k.sonar.especial();
      e.nace = [];
      for (let x = 0; x < N; x++) {
        const quedan = []; for (let y = N - 1; y >= 0; y--) { const c = en(x, y); if (!c.va) quedan.push({ c, y }); }
        for (let i = 0; i < N; i++) { const y = N - 1 - i, s = quedan[i]; if (s) { s.c.dy -= (y - s.y) * L; e.g[y][x] = s.c; } else e.g[y][x] = nuevo(-(N - quedan.length) * L - 10); }
      }
      e.modo = 'cae';
    };
    const posado = () => {
      if (resuelve()) return;
      e.cadena = 0;
      const hecho = e.pide.every((p) => p.n < 1);
      if (hecho && !e.gana) { e.gana = true; k.letrero(AN / 2, 150, '¡A merendar!', 'y', 2); k.sonar.nivel(); k.suma(e.mov * 50); }
      if (e.gana) { // Los movimientos que sobran se gastan en una traca
        const v = e.g.flatMap((f, y) => f.map((c, x) => [x, y, c])).filter(([, , c]) => !c.e), listos = e.g.flatMap((f, y) => f.map((c, x) => [x, y, c])).filter(([, , c]) => c.e);
        if (e.mov > 0) { const n = Math.min(e.mov, 5); e.mov -= n; const l = []; for (let i = 0; i < n; i++) { const [x, y, c] = uno(v); c.e = uno(['h', 'v']); l.push([x, y]); } quita(l); } else if (listos.length) quita(listos.map(([x, y]) => [x, y])); else nivel();
        return;
      }
      if (e.mov < 1) { e.modo = 'nada'; k.letrero(AN / 2, 150, 'Sin movimientos', 'w', 2); e.g.forEach((f, y) => f.forEach((c, x) => k.luego(0.6 + (x + y) * 0.04, () => { if (!c.va) { c.va = 0.001; migas(k, Math.max(0, c.q), px(x), py(y)); } }))); k.fin(1.8); return; }
      e.modo = 'quieto'; e.ocio = 0; e.pista = null;
      if (!pista()) { k.letrero(AN / 2, 150, 'Bandeja nueva', 'w', 2); reparte(); }
    };
    return {
      e,
      avanzar(dt, m) {
        e.t += dt; e.rayos = e.rayos.filter((r) => (r.t += dt) < 0.45); e.tarros = e.tarros.filter((r) => (r.t += dt * 2.2) < 1);
        const casillas = e.g.flat(); let quietos = true;
        for (const c of casillas) {
          c.bota = Math.max(0, c.bota - dt * 3);
          if (c.va) { if (c.espera > 0) c.espera -= dt; else c.va += dt * 6; continue; }
          if (e.modo === 'cambia' || e.modo === 'vuelve') { const s = Math.exp(-dt * 22); c.dx *= s; c.dy *= s; } else if (e.modo === 'cae' && c.dy < 0) { c.vy += 1300 * dt; c.dy += c.vy * dt; if (c.dy >= 0) { c.dy = 0; if (c.vy > 120) { c.bota = 0.8; k.sonar.posa(); } c.vy = 0; } else quietos = false; }
        }
        if ((e.modo === 'cambia' || e.modo === 'vuelve') && e.t > 0.17) { casillas.forEach((c) => { c.dx = c.dy = 0; }); if (e.modo === 'cambia') tras(); else e.modo = 'quieto'; }
        else if (e.modo === 'revienta' && e.t > e.dura) rellena();
        else if (e.modo === 'cae' && quietos) posado();
        const r = m.raton, x = Math.floor(((r.pulsa ? r.x0 : r.x) - X0) / L), y = Math.floor(((r.pulsa ? r.y0 : r.y) - Y0) / L), dentro = x >= 0 && y >= 0 && x < N && y < N;
        if (e.modo !== 'quieto') { if (r.pulsa) e.coge = null; return; }
        e.ocio += dt; if (e.ocio > 6 && !e.pista) e.pista = pista();
        const vecina = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) === 1;
        if (r.pulsa && dentro) { e.cx = x; e.cy = y; if (e.cogido && vecina(e.cogido, [x, y])) { mueve(e.cogido, [x, y]); return; } e.cogido = [x, y]; e.coge = [x, y]; e.x0 = r.x0; e.y0 = r.y0; k.sonar.paso(); }
        if ((r.abajo || r.suelta) && e.coge) { const dx = r.x - e.x0, dy = r.y - e.y0; if (Math.max(Math.abs(dx), Math.abs(dy)) > 10) { const a = e.coge; e.coge = null; const b = Math.abs(dx) > Math.abs(dy) ? [a[0] + Math.sign(dx), a[1]] : [a[0], a[1] + Math.sign(dy)]; if (en(...b)) mueve(a, b); return; } }
        if (r.suelta) e.coge = null;
        for (const [si, a, b] of [[m.toca.izq, -1, 0], [m.toca.der, 1, 0], [m.toca.arr, 0, -1], [m.toca.aba, 0, 1]]) if (si) { const d = [limita(e.cx + a, 0, 7), limita(e.cy + b, 0, 7)]; if (e.agarra) { const o = [e.cx, e.cy]; e.agarra = false; if (d[0] !== o[0] || d[1] !== o[1]) { [e.cx, e.cy] = d; mueve(o, d); } } else [e.cx, e.cy] = d; e.teclas = true; k.sonar.paso(); }
        if (m.ap) { e.agarra = !e.agarra; e.cogido = e.agarra ? [e.cx, e.cy] : null; e.teclas = true; k.sonar.menu(); }
      },
      pintar(p, t) {
        p.limpia('#3b1a3f');
        for (let y = 14; y < AL; y += 16) for (let x = 0; x < AN; x += 16) p.caja(x, y, 16, 16, ((x + y - 14) / 16) % 2 ? '#461f49' : '#3f1c43');
        p.caja(4, 18, AN - 8, 42, '#ffe9c0'); p.marco(4, 18, AN - 8, 42, 'O', 2); for (let x = 8; x < AN - 8; x += 6) p.punto(x, 57, 'O');
        p.texto('Quedan', 12, 25, 'M'); p.texto(e.mov, 28, 36, e.mov < 5 ? 'R' : 'M', { centro: true, escala: 2 });
        e.pide.forEach((q, i) => { const x = 74 + i * 44; p.dibuja(DULCES[q.q], x, 27); if (q.n > 0) p.texto(q.n, x + 24, 35, 'M'); else { p.linea(x + 25, 38, x + 28, 41, 'L', 2); p.linea(x + 28, 41, x + 33, 34, 'L', 2); } });
        p.caja(X0 - 3, Y0 - 3, N * L + 6, N * L + 6, '#f7a8cf'); p.caja(X0 - 2, Y0 - 2, N * L + 4, N * L + 4, '#7a3a72');
        for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) p.caja(X0 + x * L, Y0 + y * L, L - 1, L - 1, (x + y) % 2 ? '#5b2a5c' : '#643063');
        if (e.cogido) p.caja(X0 + e.cogido[0] * L, Y0 + e.cogido[1] * L, L - 1, L - 1, '#b5679f');
        p.c.save(); p.c.beginPath(); p.c.rect(X0, Y0 - 1, N * L, N * L + 2); p.c.clip();
        e.g.forEach((f, y) => f.forEach((c, x) => {
          if (c.va > 1) return;
          let a = px(x) + c.dx - 0.5, b = py(y) + c.dy - 0.5; const s = c.q < 0 ? SURTIDO : DULCES[c.q];
          if (e.pista && e.pista.some((q) => q[0] === x && q[1] === y)) b += Math.sin(t * 9) * 1.5;
          const es = c.va ? 1 + c.va * 0.35 : 1, ap = Math.sin(c.bota * 3.1416) * 0.22, w = Math.round(T * es * (1 + ap)), h = Math.round(T * es * (1 - ap));
          if (c.e === 'b') { p.disco(a, b, 12, Math.sin(t * 6) > 0 ? 'y' : 'o'); }
          p.c.drawImage(s, Math.round(a - w / 2), Math.round(b + T / 2 - h + (h - T) * 0.5 * (c.va ? 1 : 0)), w, h);
          if (c.e === 'h' || c.e === 'v') for (let i = -8; i <= 8; i += 4) { const j = ((i + 8 + t * 14) % 20) - 10; if (c.e === 'h') p.caja(a - 10, b + i, 20, 1, 'w'); else p.caja(a + i, b - 10, 1, 20, 'w'); if (Math.abs(j) < 9) p.caja(c.e === 'h' ? a + j : a - 1, c.e === 'h' ? b - 1 : b + j, 3, 3, 'w'); }
          if (c.q < 0) for (let i = 0; i < 4; i++) p.punto(a + Math.cos(t * 3 + i * 1.57) * 12, b + Math.sin(t * 3 + i * 1.57) * 12, 'W');
        }));
        for (const r of e.rayos) { const f = r.t / 0.45, g = Math.round(9 * (1 - f)); if (r.aro) { for (let i = 0; i < 3; i++) p.aro(r.x, r.y, 8 + f * 62 - i * 3, i ? r.k : 'w'); } else { const l = 230 * Math.min(1, f * 2.4); for (const [w, c] of [[g, r.k], [g / 2, 'w']]) if (w > 0.6) p.caja(r.v ? r.x - w / 2 : r.x - l, r.v ? r.y - l : r.y - w / 2, r.v ? w : l * 2, r.v ? l * 2 : w, c); } }
        p.c.restore();
        for (const r of e.tarros) { const f = r.t * r.t; p.dibuja(DULCES[r.q], r.x + (r.a - r.x) * f, r.y + (38 - r.y) * f - Math.sin(f * 3.14) * 20, { centro: true, escala: 1 - f * 0.4 }); }
        if (e.teclas && e.modo === 'quieto') p.marco(X0 + e.cx * L - 1, Y0 + e.cy * L - 1, L + 1, L + 1, e.agarra ? 'y' : 'w', 2);
      },
    };
  },
  portada(p, t) {
    for (let y = 0; y < 13; y++) for (let x = 0; x < 9; x++) { const n = (x * 5 + y * 3 + ((x * y) % 4)) % 6; p.caja(x * 26 - 5, y * 26 - 10, 26, 26, (x + y) % 2 ? '#5b2a5c' : '#4a2150'); p.dibuja(DULCES[n], x * 26 - 3, y * 26 - 8 + Math.round(Math.max(0, Math.sin(t * 3 - x * 0.6 - y * 0.8) - 0.6) * -10)); }
  },
};
