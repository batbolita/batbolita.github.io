// Cruza, abuela: la avenida, luego el estanque, y la compra a casa.

import { AN, AL, sprite, limita } from '../pantalla.js';

const L = 16, X0 = 0, Y0 = 16; // 14 columnas x 17 filas
const ABUELA = sprite('.....gggg.....\n....gggggg....\n....gwwwwg....\n...ggsssg.....\n....skskss....\n....ssssss....\n.....srrs.....\n...PPPPPPP....\n..PPpPPPpPPrrr\n..sPPPPPPsrrwr\n...PPpPPP.rrrr\n...PPPPPP.rwrr\n...PPPPPP.rrrr\n....ss.ss.k..k');
const COCHE = (a, b) => sprite('......aaaaaaaaa.........\n....aaccccaccccaa.......\n...aacccccacccccaa......\n.aaaaaaaaaaaaaaaaaaaaaa.\nyaaaaaaaaaaaaaaaaaaaaaaa\naaaaabbbbabbbbbaaaaaaaar\naabkkkbaaaaaaaaabkkkbaaa\nbbkkgkkbbbbbbbbbkkgkkbbb\n..kkgkk.........kkgkk...\n...kkk...........kkk....', { a, b });
const COCHES = [COCHE('r', 'R'), COCHE('y', 'Y'), COCHE('b', 'B'), COCHE('w', 'g'), COCHE('l', 'L')];
const BUS = sprite('.rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr.\nrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr\nrccccrccccrccccrccccrccccrccccrccccrcccrr\nrccccrccccrccccrccccrccccrccccrccccrcccrr\nrccccrccccrccccrccccrccccrccccrccccrcccrr\nrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr\nyWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWr\nrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr\nRRRkkkkkRRRRRRRRRRRRRRRRRRRRRkkkkkRRRRRRR\n..kkkgkkk...................kkkgkkk......\n...kkkkk.....................kkkkk.......');
const BARCA = sprite('...ss........ss.....\n..ssss......ssss....\n..rrrr......bbbb....\nmmrrrrmmmmmmbbbbmmmm\nmWWWWWWWWWWWWWWWWWWm\n.mOOOOOOOOOOOOOOOOm.\n..mmmmmmmmmmmmmmmm..');
const PATO = sprite('......ww......\n.....wwkw.....\n.....wwwoo....\n......ww......\n.w...www......\n.wwwwwwww.....\n..wwwwwww.....\n...wwwww......');
const PORTAL = sprite('OOOOOOOOOOOOOOOO\nOmmmmmmmmmmmmmmO\nOmkkkkkkkkkkkkmO\nOmkkkkkkkkkkkkmO\nOmkkkkkkkkkkkkmO\nOmkkkkkkkkkkkkmO\nOmkkkkkkkkkkkkmO\nOmkkkkkkkkkkkkmO\nOmkkkkkkkkkkkkmO\nOmkkkkkkkkkkkkmO\nOmkkkkkkkkkkkkmO\nOmkkkkkkkkkkkkmO');

// fila: 0 arriba (portales) ... 14 abajo (acera)
const CALLE = [
  { f: 13, v: -34, s: 'c', w: 24, n: 3, hueco: 84 }, { f: 12, v: 46, s: 'c', w: 24, n: 3, hueco: 92 }, { f: 11, v: -28, s: 'b', w: 41, n: 2, hueco: 134 },
  { f: 10, v: 68, s: 'c', w: 24, n: 2, hueco: 124 }, { f: 9, v: -52, s: 'c', w: 24, n: 3, hueco: 88 },
];
const AGUA = [
  { f: 6, v: 26, s: 'B', w: 40, n: 3, hueco: 86 }, { f: 5, v: -34, s: 'P', w: 42, n: 3, hueco: 88 }, { f: 4, v: 40, s: 'B', w: 60, n: 2, hueco: 124 },
  { f: 3, v: -24, s: 'B', w: 40, n: 3, hueco: 92 }, { f: 2, v: 36, s: 'P', w: 42, n: 3, hueco: 90 },
];

export default {
  id: 'abuela', nombre: 'Cruza, abuela', corto: 'La abuela', lema: 'Con el carro y sin mirar', color: 'P', mando: 'cruz', gesto: 'uno', emblema: ABUELA,
  ayuda: ['Cruza la avenida sin que te pillen.', 'En el estanque, salta de barca en barca.'],
  crear(k) {
    const e = { nivel: 1, vidas: 4, casas: [0, 0, 0, 0, 0], t: 0 };
    const sale = () => { e.x = 104; e.f = 14; e.y = 14; e.quieta = 0; e.tiempo = 40; e.max = 14; e.salto = 0; e.dir = 1; };
    sale();
    const cosas = (c, t) => Array.from({ length: c.n }, (_, i) => { const ancho = c.n * c.hueco; let x = (i * c.hueco + c.v * (0.9 + e.nivel * 0.12) * t) % ancho; if (x < 0) x += ancho; return x - 62; });
    const cae = (agua) => { if (e.quieta) return; e.quieta = 1.3; e.vidas -= 1; const x = e.x + 8, y = Y0 + e.f * L + 8; if (agua) { k.sonar.chof(); k.chispas.suelta(x, y, { n: 24, v: 100, g: 260, colores: 'cwb', t: 2 }); } else { k.sonar.golpe(); k.tiembla(4); k.chispas.suelta(x, y, { n: 20, v: 100, colores: 'rPwl', t: 2 }); } if (e.vidas < 1) k.fin(); };
    return {
      e,
      avanzar(dt, m) {
        e.t += dt; e.y += (e.f - e.y) * Math.min(1, dt * 22); e.salto = Math.max(0, e.salto - dt * 6);
        if (e.quieta) { e.quieta -= dt; if (e.quieta <= 0 && e.vidas > 0) sale(); else if (e.vidas > 0) return; if (e.vidas < 1) { e.quieta = 1; return; } }
        e.tiempo -= dt; if (e.tiempo < 0) { cae(false); return; }
        let [dx, df] = [0, 0];
        if (m.toca.izq) dx = -16; else if (m.toca.der) dx = 16; else if (m.toca.arr || m.ap) df = -1; else if (m.toca.aba) df = 1;
        if (dx || df) { e.x += dx; e.f = Math.min(14, e.f + df); if (dx) e.dir = Math.sign(dx); e.salto = 1; k.sonar.paso(); if (e.f < e.max) { e.max = e.f; k.suma(10); } }
        const agua = AGUA.find((c) => c.f === e.f);
        if (agua) { const x = cosas(agua, e.t).find((q) => e.x + 11 > q && e.x + 5 < q + agua.w); if (x === undefined) { cae(true); return; } e.x += agua.v * (0.9 + e.nivel * 0.12) * dt; if (e.x < -10 || e.x > AN - 6) { cae(true); return; } } else e.x = limita(e.x, 0, AN - 16);
        const calle = CALLE.find((c) => c.f === e.f);
        if (calle && cosas(calle, e.t).some((q) => e.x + 13 > q && e.x + 3 < q + calle.w)) { cae(false); return; }
        if (e.f <= 1) {
          const i = Math.round((e.x - 8) / 48);
          if (Math.abs(e.x - 8 - i * 48) < 13 && !e.casas[i]) {
            e.casas[i] = 1; const n = 50 + Math.floor(e.tiempo) * 5; k.suma(n); k.letrero(limita(e.x + 8, 30, 194), 52, `+${n}`, 'y', 2); k.sonar.premio(); k.chispas.suelta(e.x + 8, 40, { n: 20, v: 80, colores: 'ypw', t: 2 });
            if (e.casas.every(Boolean)) { k.suma(500); e.nivel += 1; e.casas = [0, 0, 0, 0, 0]; k.sonar.nivel(); k.letrero(AN / 2, 150, `Barrio ${e.nivel}`, 'y', 2); }
            sale();
          } else { e.f = 2; cae(true); }
        }
      },
      pintar(p, t) {
        p.limpia('L');
        const y = (f) => Y0 + f * L;
        p.caja(0, 14, AN, y(2) - 14, 'O'); for (let i = 0; i < 40; i++) p.caja((i * 12 + (Math.floor(i / 19) % 2) * 6) % AN, 14 + Math.floor(i / 19) * 6, 11, 5, '#c8622a');
        for (let i = 0; i < 5; i++) { p.dibuja(PORTAL, 8 + i * 48, y(1) - 8, { escala: 1.5 }); p.caja(8 + i * 48 + 5, y(1) - 5, 14, 13, e.casas[i] ? 'y' : 'k'); if (e.casas[i]) p.dibuja(ABUELA, 8 + i * 48 + 4, y(1) - 4); }
        p.caja(0, y(2), AN, L * 5, '#14689c');
        for (let i = 0; i < 40; i++) p.caja((i * 41 + t * (i % 2 ? 9 : -7) + 400) % AN, y(2) + ((i * 23) % 78), 8, 1, '#2f8fc4');
        for (const c of AGUA) for (const x of cosas(c, e.t)) { const o = Math.round(Math.sin(t * 3 + x * 0.1)); if (c.s === 'P') for (let j = 0; j < 3; j++) p.dibuja(PATO, x + j * 14, y(c.f) + 5 + o, { espejo: c.v < 0 }); else for (let j = 0; j < c.w / 20; j++) p.dibuja(BARCA, x + j * 20, y(c.f) + 5 + o); }
        p.caja(0, y(7), AN, 32, '#5fae4a'); for (let i = 0; i < 26; i++) p.caja((i * 37) % AN, y(7) + ((i * 13) % 30), 2, 1, i % 5 ? '#7cc95f' : 'p'); p.caja(0, y(7), AN, 2, 'g');
        p.caja(0, y(9), AN, L * 5, '#3a3d4b');
        for (let f = 10; f < 14; f++) for (let x = 0; x < AN; x += 24) p.caja(x, y(f), 12, 1, 'w');
        for (const c of CALLE) cosas(c, e.t).forEach((x, i) => { p.caja(x + 1, y(c.f) + 13, c.w - 2, 2, '#24262f'); p.dibuja(c.s === 'b' ? BUS : COCHES[(i * 2 + c.f) % 5], x, y(c.f) + (c.s === 'b' ? 3 : 4), { espejo: c.v < 0 }); });
        p.caja(0, y(14), AN, 18, '#b9b2a0'); for (let x = 0; x < AN; x += 16) p.caja(x, y(14), 1, 18, '#988f7a'); p.caja(0, y(14), AN, 2, 'w');
        if (!e.quieta) p.dibuja(ABUELA, e.x + 1, Y0 + e.y * L + 1 - Math.sin(e.salto * 3.14) * 5, { espejo: e.dir < 0 });
        p.caja(0, y(15) + 2, AN, 60, 'k');
        p.caja(44, AL - 14, 120, 5, 'G'); p.caja(44, AL - 14, (120 * Math.max(0, e.tiempo)) / 40, 5, e.tiempo < 10 ? 'r' : 'l'); p.texto('Hora', 14, AL - 15, 'W');
        for (let i = 0; i < e.vidas; i++) p.texto('♥', AN - 14 - i * 8, AL - 15, 'r');
      },
    };
  },
  portada(p, t) {
    p.limpia('#3a3d4b');
    for (let f = 0; f < 6; f++) { const v = (f % 2 ? 40 : -52) * (1 + f * 0.2), y = 96 + f * 28; for (let x = 0; x < AN; x += 32) p.caja(x, y + 24, 16, 2, 'w'); for (let i = 0; i < 2; i++) p.dibuja(COCHES[(f + i) % 5], ((((i * 160 + v * t) % 320) + 320) % 320) - 60, y, { escala: 2, espejo: v < 0 }); }
    p.dibuja(ABUELA, 84, 190 - Math.abs(Math.sin(t * 5)) * 6, { escala: 4 });
  },
};
