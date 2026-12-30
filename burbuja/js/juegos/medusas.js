// Medusas: despeja la playa sin tocar ninguna. Cada número dice cuántas hay al lado.

import { AN, AL, sprite, trazado, entero } from '../pantalla.js';

const L = 16, COLS = 13, FILAS = 15, X0 = 8, Y0 = 34;
const MEDUSA = sprite('....pppp....\n..pppwwppp..\n.ppwwpppppp.\n.pppppppppp.\nPppppppppppP\nPPPPPPPPPPPP\n.p.P.pp.P.p.\n.p.P..p.P.p.\n..p.P.p..p..\n..p.P..p.p..\n...p...p....');
const BANDERA = sprite('.gr......\n.grrrr...\n.grrrrrr.\n.grrrrrrr\n.grrrrr..\n.grr.....\n.g.......\n.g.......\n.g.......\nggg......');
const CARA = (o, b) => sprite(`...yyyyyy...\n..yyyyyyyy..\n.yyyyyyyyyy.\n.y${o}y.\nyyyyyyyyyyyy\nyyyyyyyyyyyy\nyyyyyyyyyyyy\n.y${b[0]}y.\n.y${b[1]}y.\n..yyyyyyyy..\n...yyyyyy...`);
const FELIZ = CARA('ykkyykky', ['kyyyyyyk', 'ykkkkkky']), SUSTO = CARA('ykkyykky', ['yykkkkyy', 'yykkkkyy']), TRISTE = CARA('kykyykyk', ['yykkkkyy', 'ykyyyyky']), GAFAS = CARA('kkkkkkkk', ['kyyyyyyk', 'ykkkkkky']);
const NUM = ['', 'b', 'L', 'r', 'B', 'R', 't', 'k', 'G'];

export default {
  id: 'medusas', nombre: 'Medusas', lema: 'Bandera roja en la playa', color: 'p', mando: 'cursor', emblema: MEDUSA,
  ayuda: ['El número dice cuántas tocan esa casilla.', '{B} pone bandera. El clic derecho, también.'],
  ayudaTactil: ['El número dice cuántas tocan esa casilla.', 'Mantén pulsado para poner bandera.'],
  botones: ['Abre', 'Bandera'],
  crear(k) {
    const e = { nivel: 0, vidas: 3, cx: 6, cy: 7, apoyo: 0 };
    const cada = (x, y, f) => { for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) if ((a || b) && x + a >= 0 && x + a < COLS && y + b >= 0 && y + b < FILAS) f(x + a, y + b); };
    const playa = () => { e.nivel += 1; e.n = Math.min(44, 18 + e.nivel * 6); e.casas = Array.from({ length: COLS * FILAS }, () => ({ m: false, v: false, b: false, n: 0, t: 0 })); e.lista = false; e.t = 0; e.gana = 0; };
    const en = (x, y) => e.casas[y * COLS + x];
    playa();
    const reparte = (x0, y0) => { let n = 0; while (n < e.n) { const x = entero(COLS), y = entero(FILAS), c = en(x, y); if (!c.m && (Math.abs(x - x0) > 1 || Math.abs(y - y0) > 1)) { c.m = true; n += 1; } } for (let y = 0; y < FILAS; y++) for (let x = 0; x < COLS; x++) cada(x, y, (a, b) => { if (en(a, b).m) en(x, y).n += 1; }); e.lista = true; };
    const abre = (x, y) => {
      if (!e.lista) reparte(x, y);
      const c = en(x, y);
      if (c.b) return;
      if (c.v) { let b = 0; cada(x, y, (q, r) => { if (en(q, r).b || (en(q, r).v && en(q, r).m)) b += 1; }); if (c.n && b === c.n) cada(x, y, (q, r) => { if (!en(q, r).v && !en(q, r).b) abre(q, r); }); return; }
      if (c.m) { c.v = true; e.vidas -= 1; e.susto = 1; k.sonar.calambre(); k.tiembla(5); k.chispas.suelta(X0 + x * L + 8, Y0 + y * L + 8, { n: 26, v: 120, g: 0, roza: 3, colores: 'pwPc', t: 2 }); if (e.vidas < 1) { e.casas.forEach((q, i) => { if (q.m && !q.v) k.luego(0.2 + Math.random(), () => { q.v = true; }); }); k.fin(1.6); } return; }
      let ola = [[x, y]], d = 0, n = 0; const vistas = new Set([y * COLS + x]);
      while (ola.length) { const sig = []; for (const [a, b] of ola) { const q = en(a, b); q.v = true; q.t = -d * 0.04; n += 1; if (!q.n) cada(a, b, (r, s) => { const w = en(r, s); if (!w.v && !w.b && !w.m && !vistas.has(s * COLS + r)) { vistas.add(s * COLS + r); sig.push([r, s]); } }); } ola = sig; d += 1; }
      k.suma(n * 5 * e.nivel); if (n > 6) { k.sonar.ola(); k.letrero(X0 + x * L + 8, Y0 + y * L, `+${n * 5 * e.nivel}`, 'y'); } else k.sonar.menu();
      if (e.casas.every((q) => q.v || q.m)) { const b = Math.max(50, 500 - Math.floor(e.t) * 2) * e.nivel; e.gana = 0.01; k.suma(b); k.letrero(AN / 2, 150, '¡Playa limpia!', 'y', 2); k.letrero(AN / 2, 176, `+${b}`, 'w', 2); k.sonar.nivel(); e.casas.forEach((q) => { if (q.m) q.b = true; }); }
    };
    const marca = (x, y) => { const c = en(x, y); if (!c.v) { c.b = !c.b; k.sonar.bandera(); } };
    return {
      e,
      avanzar(dt, m) {
        e.casas.forEach((c) => { if (c.v) c.t += dt; });
        e.susto = Math.max(0, (e.susto || 0) - dt);
        if (e.vidas < 1) return;
        if (e.gana) { e.gana += dt; if (e.gana > 2.6) playa(); return; }
        if (e.lista) e.t += dt;
        for (const [si, a, b] of [[m.toca.izq, -1, 0], [m.toca.der, 1, 0], [m.toca.arr, 0, -1], [m.toca.aba, 0, 1]]) if (si) { e.cx = (e.cx + a + COLS) % COLS; e.cy = (e.cy + b + FILAS) % FILAS; k.sonar.paso(); }
        const r = m.raton, x = Math.floor((r.x - X0) / L), y = Math.floor((r.y - Y0) / L), dentro = x >= 0 && x < COLS && y >= 0 && y < FILAS;
        if (dentro && (r.mueve || r.abajo)) { e.cx = x; e.cy = y; }
        if (r.pulsa) { e.apoyo = 0.001; e.marcada = false; }
        if (e.apoyo && r.abajo) { e.apoyo += dt; if (e.apoyo > 0.38 && !e.marcada && dentro) { e.marcada = true; marca(x, y); } }
        if (r.suelta) { if (dentro && !e.marcada) abre(x, y); e.apoyo = 0; }
        if (r.derecho && dentro) marca(x, y);
        if (m.ap) abre(e.cx, e.cy);
        if (m.bp) marca(e.cx, e.cy);
      },
      pintar(p, t) {
        p.limpia('#1b86b8');
        p.caja(4, 16, AN - 8, 16, 'B'); p.marco(4, 16, AN - 8, 16, 'c');
        p.dibuja(BANDERA, 9, 19); p.texto(Math.max(0, e.n - e.casas.filter((c) => c.b || (c.m && c.v)).length), 22, 21, 'w');
        for (let i = 0; i < 3; i++) p.texto('♥', 60 + i * 8, 21, i < e.vidas ? 'r' : 'G');
        p.dibuja(e.vidas < 1 ? TRISTE : e.gana ? GAFAS : e.susto > 0 ? SUSTO : FELIZ, AN / 2 - 6, 18);
        p.texto(`Playa ${e.nivel}`, 132, 21, 'c'); p.texto(Math.floor(e.t), AN - 9, 21, 'w', { derecha: true });
        for (let y = 0; y < FILAS; y++) for (let x = 0; x < COLS; x++) {
          const c = en(x, y), a = X0 + x * L, b = Y0 + y * L, vista = c.v && c.t > 0;
          if (!vista) {
            const onda = Math.sin(t * 2 + x * 0.9 + y * 0.6);
            p.caja(a, b, L, L, (x + y) % 2 ? '#2a9fd0' : '#2596c8'); p.caja(a, b, L, 1, '#6fd0ee'); p.caja(a, b, 1, L, '#6fd0ee'); p.caja(a, b + L - 1, L, 1, '#14628c'); p.caja(a + L - 1, b, 1, L, '#14628c');
            p.caja(a + 4 + onda * 2, b + 6, 5, 1, '#7fdcf4'); p.caja(a + 7 - onda * 2, b + 10, 4, 1, '#5cc4e6');
            if (c.b) p.dibuja(BANDERA, a + 4, b + 3);
          } else {
            p.caja(a, b, L, L, (x + y) % 2 ? '#f0d79a' : '#eacf8c'); if ((x * 7 + y * 5) % 6 === 0) p.punto(a + 4, b + 11, '#c9a75c'); if ((x * 3 + y * 11) % 7 === 0) p.punto(a + 11, b + 4, '#fff3cf');
            if (c.t < 0.18) p.caja(a, b, L, L, 'w');
            if (c.m) p.dibuja(MEDUSA, a + 2, b + 2 + Math.round(Math.sin(t * 4 + x))); else if (c.n) { p.texto(c.n, a + 4, b + 2, NUM[c.n], { escala: 1.5 }); }
          }
        }
        if (!e.gana && e.vidas > 0) { p.marco(X0 + e.cx * L - 1, Y0 + e.cy * L - 1, L + 2, L + 2, 'k'); p.marco(X0 + e.cx * L, Y0 + e.cy * L, L, L, Math.floor(t * 2) % 2 ? 'w' : 'y'); }
      },
    };
  },
  portada(p, t) {
    for (let y = 0; y < AL; y += 6) p.caja(0, y, AN, 6, y > 210 + Math.sin(t) * 6 ? '#f0d79a' : ['#0f5f94', '#1470a6', '#1b86b8', '#2a9fd0'][Math.min(3, Math.floor(y / 55))]);
    p.caja(0, 210 + Math.sin(t) * 6, AN, 3, 'w');
    for (let i = 0; i < 9; i++) p.dibuja(MEDUSA, ((i * 71) % 190) + 4 + Math.sin(t + i) * 8, 96 + ((i * 43) % 90) + Math.sin(t * 1.6 + i * 2) * 9, { escala: 1 + (i % 3) });
    p.dibuja(BANDERA, 96, 224, { escala: 4 });
  },
};
