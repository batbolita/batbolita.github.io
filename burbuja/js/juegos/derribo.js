// Derribo: una pared de ladrillos, una bola y un andamio. No dejes nada en pie.

import { AN, AL, sprite, trazado, esfera, azar, entero, limita, uno } from '../pantalla.js';

const LW = 16, LH = 8, COLS = 13, X0 = 8, Y0 = 34;
const ladrillo = (a, b, c) => trazado(LW, LH, (x, y) => (x === LW - 1 || y === LH - 1 ? 'k' : y === 0 || x === 0 ? a : y === LH - 2 || x === LW - 2 ? c : ((x * 7 + y * 3) % 11 === 0 ? c : b)));
const TIPO = { r: ladrillo('p', 'r', 'R'), o: ladrillo('y', 'o', 'O'), y: ladrillo('w', 'y', 'Y'), l: ladrillo('W', 'l', 'L'), c: ladrillo('w', 'c', 'b'), v: ladrillo('p', 'v', 'V'), g: ladrillo('w', 'g', 'G') };
const COLORES = { r: 'rrR', o: 'ooO', y: 'yyY', l: 'llL', c: 'ccb', v: 'vvV', g: 'wgG' };
// Cada obra es una fachada. # es chapa y no se rompe.
const OBRAS = [
  ['rrrrrrrrrrrrr', 'ooooooooooooo', 'yyyyyyyyyyyyy', 'lllllllllllll', 'ccccccccccccc'],
  ['......r......', '.....rrr.....', '....rrrrr....', '...rrrrrrr...', '..rrrrrrrrr..', '..yyycccyyy..', '..yyycccyyy..', '..yyyyoyyyy..', '..yyyyoyyyy..'],
  ['v.v.v.v.v.v.v', 'vvvvvvvvvvvvv', 'v...v...v...v', 'v.c.v.c.v.c.v', 'vvvvvvvvvvvvv', 'v...v...v...v', 'v.c.v.c.v.c.v', 'vvvvvvvvvvvvv'],
  ['..ggggggggg..', '.gyyyyyyyyyg.', 'gyykkyyykkyyg', 'gyykkyyykkyyg', 'gyyyyyryyyyyg', 'gyoyyyyyyyoyg', 'gyyoooooooyyg', '.gyyyyyyyyyg.', '..ggggggggg..'],
  ['ccccccccccccc', '#.#.#.#.#.#.#', 'lllllllllllll', 'ooo#ooooo#ooo', 'rrrrrrrrrrrrr', 'vvvvv###vvvvv', 'yyyyyyyyyyyyy'],
];
const MEJORA = { A: ['l', 'Andamio largo'], T: ['c', 'Tres bolas'], L: ['b', 'Bola lenta'], P: ['r', 'Taladro'], V: ['p', 'Vida'] };
const MAZA = trazado(20, 30, (x, y) => (y < 11 ? (Math.abs(x - 9.5) < 2 && (y % 4 < 3) ? (x < 10 ? 'w' : 'g') : null) : null));
MAZA.getContext('2d').drawImage(esfera(10, ['g', '#6f748c', 'G', 'k']), 0, 10);
const BOLA = sprite('.www.\nwwwwg\nwwwwg\nwwwgg\n.ggg.');

export default {
  id: 'derribo', nombre: 'Derribo', lema: 'Tira la casa abajo', color: 'r', mando: 'lados', emblema: MAZA,
  ayuda: ['Rebota la bola y tira la pared.', 'Recoge las cajas: traen mejoras.'],
  botones: ['Saca'],
  crear(k) {
    const e = { x: AN / 2, w: 34, bolas: [], muro: [], cajas: [], tiros: [], vidas: 3, obra: 0, larga: 0, taladro: 0, lenta: 0, cadena: 0 };
    const empieza = () => {
      const o = OBRAS[e.obra % OBRAS.length];
      e.muro = [];
      o.forEach((f, y) => [...f].forEach((q, x) => { if (q !== '.' && q !== 'k') e.muro.push({ x: X0 + x * LW, y: Y0 + y * LH + 8, q, vida: q === 'g' ? 2 : 1, sale: (x + y) * 0.03, brilla: 0 }); }));
      e.bolas = [{ pegada: true, x: 0, y: 0, vx: 0, vy: 0, d: 4 }]; e.cajas = []; e.tiros = []; e.t = 0; e.larga = e.taladro = e.lenta = 0;
      k.letrero(AN / 2, 170, `Obra ${e.obra + 1}`, 'y', 2);
    };
    empieza();
    const vel = () => Math.min(265, 170 + e.obra * 12 + e.t * 0.5 + e.cadena * 0.4) * (e.lenta > 0 ? 0.65 : 1);
    const pega = (b, l) => {
      if (l.q === '#') { l.brilla = 0.15; k.sonar.metal(); return; }
      l.vida -= 1; l.brilla = 0.1; e.cadena += 1;
      const cx = l.x + 8, cy = l.y + 4;
      if (l.vida > 0) { k.sonar.metal(); k.chispas.suelta(cx, cy, { n: 4, v: 60, colores: 'wg' }); return; }
      l.fuera = true; k.suma(10 + e.obra * 5); k.sonar.ladrillo(e.cadena);
      k.chispas.suelta(cx, cy, { n: 9, v: 90, g: 260, colores: COLORES[l.q], t: 3, vida: 0.8 });
      if (Math.random() < 0.14 && e.cajas.length < 3) e.cajas.push({ x: cx, y: cy, q: uno('AATTLLPPV'.split('')) });
    };
    return {
      e,
      avanzar(dt, m) {
        e.t += dt;
        for (const q of ['larga', 'taladro', 'lenta']) e[q] = Math.max(0, e[q] - dt);
        e.w += ((e.larga > 0 ? 54 : 34) - e.w) * Math.min(1, dt * 10);
        if (m.raton.mueve || m.raton.abajo) e.x = m.raton.x; else e.x += m.x * 210 * dt;
        e.x = limita(e.x, 8 + e.w / 2, AN - 8 - e.w / 2);
        const saca = m.ap || m.raton.suelta;
        if (saca && e.taladro > 0 && !e.bolas[0]?.pegada) { e.tiros.push({ x: e.x - e.w / 2 + 2, y: 256 }, { x: e.x + e.w / 2 - 2, y: 256 }); k.sonar.disparo(); }
        for (const b of e.bolas) {
          if (b.pegada) { b.x = e.x + b.d; b.y = 255; if (saca) { b.pegada = false; const a = -Math.PI / 2 + 0.35; b.vx = Math.cos(a); b.vy = Math.sin(a); k.sonar.pegar(); } continue; }
          const v = vel(), n = Math.ceil((v * dt) / 2.5);
          for (let i = 0; i < n; i++) {
            b.x += (b.vx * v * dt) / n;
            if (b.x < 10 || b.x > AN - 11) { b.x = limita(b.x, 10, AN - 11); b.vx *= -1; k.sonar.rebote(); }
            let l = e.muro.find((q) => !q.fuera && b.x + 2 > q.x && b.x - 2 < q.x + LW && b.y + 2 > q.y && b.y - 2 < q.y + LH);
            if (l) { b.vx *= -1; b.x += b.vx * 2; pega(b, l); }
            b.y += (b.vy * v * dt) / n;
            if (b.y < 20) { b.y = 20; b.vy = Math.abs(b.vy); k.sonar.rebote(); }
            l = e.muro.find((q) => !q.fuera && b.x + 2 > q.x && b.x - 2 < q.x + LW && b.y + 2 > q.y && b.y - 2 < q.y + LH);
            if (l) { b.vy *= -1; b.y += b.vy * 2; pega(b, l); }
            if (b.vy > 0 && b.y > 256 && b.y < 264 && Math.abs(b.x - e.x) < e.w / 2 + 3) {
              const a = -Math.PI / 2 + ((b.x - e.x) / (e.w / 2 + 3)) * 1.05;
              b.vx = Math.cos(a); b.vy = Math.sin(a); b.y = 255; e.cadena = 0; e.golpe = 1; k.sonar.pala(); k.chispas.suelta(b.x, 257, { n: 4, v: 50, g: 100, colores: 'wy' });
            }
          }
          if (Math.abs(b.vy) < 0.18) { b.vy = b.vy < 0 ? -0.18 : 0.18; const q = Math.hypot(b.vx, b.vy); b.vx /= q; b.vy /= q; }
        }
        e.golpe = Math.max(0, (e.golpe || 0) - dt * 7);
        e.bolas = e.bolas.filter((b) => b.y < AL + 6);
        if (!e.bolas.length) {
          e.vidas -= 1; k.sonar.golpe(); k.tiembla(4); k.chispas.suelta(e.x, 262, { n: 26, v: 130, colores: 'yrow', t: 3 }); e.larga = e.taladro = e.lenta = 0; e.cajas = [];
          if (e.vidas < 0) { e.vidas = 0; k.fin(); e.bolas = [{ x: -99, y: -99, vx: 0, vy: 0 }]; } else e.bolas = [{ pegada: true, d: 4, x: 0, y: 0 }];
        }
        e.tiros = e.tiros.filter((s) => { s.y -= 260 * dt; const l = e.muro.find((q) => !q.fuera && s.x > q.x && s.x < q.x + LW && s.y > q.y && s.y < q.y + LH); if (l) { pega(null, l); return false; } return s.y > 18; });
        e.cajas = e.cajas.filter((c) => {
          c.y += 58 * dt;
          if (c.y > 252 && c.y < 268 && Math.abs(c.x - e.x) < e.w / 2 + 8) {
            const [color, nombre] = MEJORA[c.q];
            k.sonar.premio(); k.suma(50); k.letrero(limita(e.x, 60, 164), 240, nombre, color); k.chispas.suelta(c.x, 258, { n: 14, v: 80, colores: [color, 'w'], t: 2 });
            if (c.q === 'A') e.larga = 14; if (c.q === 'L') e.lenta = 9; if (c.q === 'P') e.taladro = 9; if (c.q === 'V') e.vidas = Math.min(5, e.vidas + 1);
            if (c.q === 'T') { const b = e.bolas.find((q) => !q.pegada); if (b) for (const g of [-0.5, 0.5]) e.bolas.push({ x: b.x, y: b.y, vx: b.vx * Math.cos(g) - b.vy * Math.sin(g), vy: b.vx * Math.sin(g) + b.vy * Math.cos(g) }); }
            return false;
          }
          return c.y < AL;
        });
        e.muro.forEach((l) => { l.brilla = Math.max(0, l.brilla - dt); });
        e.muro = e.muro.filter((l) => !l.fuera);
        if (!e.muro.some((l) => l.q !== '#')) { k.suma(500); k.sonar.nivel(); e.obra += 1; e.cadena = 0; empieza(); }
      },
      pintar(p, t) {
        p.limpia('#1a2340');
        for (let i = 0; i < 9; i++) { const h = 40 + ((i * 37) % 60); p.caja(i * 26 - 4, AL - h, 24, h, '#141b33'); for (let y = AL - h + 6; y < AL - 8; y += 9) for (let x = 2; x < 20; x += 6) if ((x * y + i * 7) % 5 < 2) p.caja(i * 26 - 4 + x, y, 3, 4, '#3a4270'); }
        p.caja(0, 14, 8, AL, 'Y'); p.caja(AN - 8, 14, 8, AL, 'Y'); p.caja(0, 14, AN, 5, 'Y');
        for (let y = 0; y < AL; y += 10) for (const x of [0, AN - 8]) for (let i = 0; i < 8; i++) if ((i + y / 1) % 10 < 5) p.caja(x + i, 14 + y, 1, 5, 'M');
        for (const l of e.muro) { if (e.t < l.sale) continue; const s = l.q === '#' ? TIPO.g : TIPO[l.q]; p.dibuja(s, l.x, l.y); if (l.q === '#') { p.caja(l.x + 3, l.y + 2, 1, 1, 'k'); p.caja(l.x + 11, l.y + 4, 1, 1, 'k'); } if (l.q === 'g' && l.vida === 1) p.linea(l.x + 3, l.y + 1, l.x + 9, l.y + 6, 'k'); if (l.brilla > 0) p.caja(l.x, l.y, LW - 1, LH - 1, 'w'); }
        for (const c of e.cajas) { const [q] = MEJORA[c.q]; p.caja(c.x - 7, c.y - 5, 14, 10, 'k'); p.caja(c.x - 6, c.y - 4, 12, 8, q); p.caja(c.x - 6, c.y - 4, 12, 1, 'w'); p.texto(c.q, c.x - 2, c.y - 3, 'k'); }
        for (const s of e.tiros) p.caja(s.x, s.y, 2, 6, 'r');
        const y = 259 + Math.round(e.golpe * 2), x = e.x - e.w / 2;
        p.caja(x, y, e.w, 6, 'm'); p.caja(x, y, e.w, 2, 'o'); p.caja(x, y + 5, e.w, 1, 'M'); for (let i = 4; i < e.w - 2; i += 7) p.caja(x + i, y + 2, 1, 3, 'M');
        for (const q of [x, x + e.w - 4]) { p.caja(q, y - 1, 4, 8, e.taladro > 0 ? 'r' : 'g'); p.caja(q + 1, y - 1, 1, 8, 'w'); }
        for (const b of e.bolas) p.dibuja(BOLA, b.x - 2, b.y - 2);
        for (let i = 0; i < e.vidas; i++) p.dibuja(BOLA, 12 + i * 8, AL - 10);
        if (e.bolas[0]?.pegada && Math.floor(t * 2) % 2) p.texto('Pulsa para sacar', AN / 2, 200, 'w', { centro: true, sombra: 'k' });
      },
    };
  },
  portada(p, t) {
    p.limpia('#1a2340');
    const f = OBRAS[1], n = Math.floor((t * 4) % 26);
    f.forEach((s, y) => [...s].forEach((q, x) => { if (TIPO[q] && ((x * 5 + y * 11) % 34) > n - 4) p.dibuja(TIPO[q], X0 + x * LW, 136 + y * LH); }));
    const bx = 30 + Math.abs(((t * 90) % 330) - 165), by = 214 + Math.abs(((t * 70) % 70) - 35);
    p.dibuja(BOLA, bx, by); p.caja(bx - 15, 256, 36, 6, 'o'); p.caja(bx - 15, 260, 36, 2, 'M');
  },
};
