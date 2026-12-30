// ¡Que se escapa!: el autobús ya ha arrancado y tú sigues en la acera.

import { AN, AL, sprite, azar, uno, entero, limita, trazado } from '../pantalla.js';

const SUELO = 236;
const base = '.....mmmmm.....\n....mmmmmmm....\n....mmsssss....\n....mssskss....\n....ssssss.....\n.....ssss......\n';
const PASOS = [
  sprite(`${base}..ybbbbbb......\n.yybbbbbbss....\n.yybsbbbb......\n.yy.sbbbb......\n....bbbbb......\n....kkkkk......\n...kkk.kkk.....\n..kkk...kkk....\n.wkk.....kkw...\n.ww.......ww...`),
  sprite(`${base}..ybbbbbb......\n.yybbbbbb......\n.yybbssbb......\n.yy.bbsss......\n....bbbbb......\n....kkkkk......\n....kkkk.......\n....kkkk.......\n....kkkw.......\n....wwww.......`),
  sprite(`${base}..ybbbbbb......\n.yybbbbbs......\n.yybbbbbss.....\n.yy.sbbbb......\n....bbbbb......\n....kkkkk......\n....kkkkkk.....\n...kkk..kkk....\n..wkk....kw....\n..ww.....ww....`),
];
const VUELA = sprite(`${base}..ybbbbbbss....\n.yybbbbbb......\n.yybbbbb.......\nsyysbbbb.......\n....bbbbb......\n....kkkkkk.....\n...kkkkkkkkk...\n..kkk....wkk...\n.wkk......ww...\n.ww............`);
const BUS = sprite('.rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr.\nrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr\nrrccccrccccrccccrccccrccccrkkkkkrr\nrrccccrccccrccccrccccrccccrkyykkrr\nrrccccrccccrccccrccccrccccrkkkkkrr\nrrwwccrwwccrwwccrwwccrwwccrccccrrr\nrrrrrrrrrrrrrrrrrrrrrrrrrrrccccrrr\nyrrrrrrrrrrrrrrrrrrrrrrrrrrccccrrr\nWWWWWWWWWWWWWWWWWWWWWWWWWWWccccWWW\nrrrrrrrrrrrrrrrrrrrrrrrrrrrccccrrr\nRRRRkkkkRRRRRRRRRRRRRRRkkkkRRRRRRR\nRRRkkggkkRRRRRRRRRRRRRkkggkkRRRRRR\n...kkggkk.............kkggkk......\n....kkkk...............kkkk.......');
const COSAS = {
  cono: sprite('....oo....\n....oo....\n...oooo...\n...wwww...\n..oooooo..\n..oooooo..\n.wwwwwwww.\n.oooooooo.\noooooooooo\nOOOOOOOOOO'),
  cubo: sprite('...LLLLLL...\n.LLLLLLLLLL.\nllllllllllll\n.LLLLLLLLLL.\n.lLLlLLlLLL.\n.lLLlLLlLLL.\n.lLwwwLlLLL.\n.lLwwwLlLLL.\n.lLLlLLlLLL.\n.lLLlLLlLLL.\n.lLLlLLlLLL.\n.lLLlLLlLLL.\n..LLLLLLLL..\n..kk....kk..'),
  banco: sprite('mmmmmmmmmmmmmmmmmmmmmmmm\nMMMMMMMMMMMMMMMMMMMMMMMM\n........................\nmmmmmmmmmmmmmmmmmmmmmmmm\nMMMMMMMMMMMMMMMMMMMMMMMM\n.gg..................gg.\nmmmmmmmmmmmmmmmmmmmmmmmm\nMMMMMMMMMMMMMMMMMMMMMMMM\n.gg..................gg.\n.gg..................gg.\n.gg..................gg.'),
  perro: sprite('..........mm.\nm........mmmm\nm........mkmm\n.mmmmmmmmmmmk\n.mmmmmmmmmm..\n.mWWmmmmWm...\n.mm.....mm...\n.m.......m...\n.MM.....MM...'),
};
const PALOMA = [sprite('.gg.......\nggggg..gg.\n.gggggggkg\n..gggGgggo\n...gggg...'), sprite('.......gg.\n.ggggggkgg\ngggggggggo\n.gggGggg..\n.gg.......')];
const CAFE = sprite('.wwwwww.\nwwwwwwww\n.OOOOOO.\n.wwwwww.\n.wmmmmw.\n.wmwwmw.\n.wwwwww.\n..wwww..');

export default {
  id: 'autobus', nombre: '¡Que se escapa!', corto: 'El autobús', lema: 'El siguiente pasa en veinte minutos', color: 'R', mando: 'toque', emblema: BUS,
  ayuda: ['Toca para saltar. Vale saltar dos veces.', 'Un café te da un sprint.'],
  botones: ['Salta'],
  crear(k) {
    const e = { y: 0, vy: 0, saltos: 0, d: 0, v: 100, cosas: [], cerca: 0, paso: 0, prox: 180, sprint: 0, m: 0, bus: 250, parada: 1, estira: 0 };
    const pon = () => { const t = Math.random(); if (e.d > 500 && t < 0.22) e.cosas.push({ x: AN + 20, tipo: 'paloma', alto: uno([26, 40, 54]), v: 34 }); else { const c = uno(e.d > 900 ? ['cono', 'cubo', 'banco', 'perro'] : ['cono', 'cubo', 'banco']); e.cosas.push({ x: AN + 20, tipo: c, v: c === 'perro' ? 40 : 0 }); if (c === 'cono' && Math.random() < 0.4) e.cosas.push({ x: AN + 33, tipo: 'cono', v: 0 }); } if (Math.random() < 0.22) e.cosas.push({ x: AN + 20 + azar(40, 70), tipo: 'cafe', alto: azar(30, 66), v: 0 }); e.prox = azar(105, 190) * (0.75 + e.v / 330); };
    const choca = (c) => { e.muere = true; k.sonar.golpe(); k.tiembla(6); k.chispas.suelta(60, SUELO - e.y - 8, { n: 26, v: 130, g: 260, colores: 'ybws', t: 3, vida: 0.9 }); for (let i = 0; i < 7; i++) k.chispas.pieza(sprite('wwww\nwggw\nwwww\nwggw\nwwww'), 60, SUELO - e.y - 10, azar(-50, 90), azar(-150, -40), { g: 90, roza: 1.6, mece: 60, vida: 1.8 }); e.vy = 130; e.cayendo = true; k.sonar.claxon(); k.fin(1.9); };
    return {
      e,
      avanzar(dt, m) {
        e.estira *= Math.exp(-dt * 10);
        if (e.muere) { e.v *= Math.exp(-dt * 3); e.d += e.v * dt; e.y = Math.max(0, e.y + e.vy * dt); e.vy -= 700 * dt; e.bus += 130 * dt; return; }
        if (m.ap || m.raton.pulsa || m.toca.arr) { if (e.saltos < 2) { e.vy = e.saltos ? 215 : 248; e.saltos += 1; e.estira = 1; k.sonar.saltito(e.saltos); k.chispas.suelta(58, SUELO - e.y, { n: 8, v: 50, g: 90, colores: 'wg', t: 2 }); } }
        const apoya = m.a || m.raton.abajo || m.y < 0; e.vy -= (e.vy > 0 && !apoya ? 1250 : 720) * dt; if (m.y > 0 && e.y > 0) e.vy -= 900 * dt; const aire = e.y > 0; e.y += e.vy * dt;
        if (e.y <= 0) { if (aire && e.vy < -60) { e.estira = -1; k.chispas.suelta(60, SUELO, { n: 6, v: 40, g: 80, colores: 'wg' }); k.sonar.posa(); } e.y = 0; e.vy = 0; e.saltos = 0; }
        e.sprint = Math.max(0, e.sprint - dt); const v = Math.min(265, e.v + dt * 2.6); e.v = v; const r = v * (e.sprint ? 1.3 : 1); e.d += r * dt; e.paso += r * dt * 0.075;
        if (e.y === 0 && Math.random() < dt * 9) k.chispas.suelta(52, SUELO, { n: 1, v: 30, g: 30, colores: 'wg' }); if (e.sprint) k.chispas.suelta(50, SUELO - e.y - azar(2, 18), { n: 1, v: 20, g: 0, ang: 3.14, abre: 0.2, colores: 'yow', t: 2, vida: 0.4 });
        const mt = Math.floor(e.d / 12); if (mt > e.m) { k.suma(mt - e.m); e.m = mt; }
        e.prox -= r * dt; if (e.prox < 0) pon();
        const fase = e.d % 6000; const meta = fase > 5000 ? 250 - ((fase - 5000) / 1000) * 122 : 262; e.bus += (meta - e.bus) * Math.min(1, dt * 1.6); // se acerca, casi, casi…
        if (e.d > e.parada * 6000) { e.parada += 1; k.suma(500); k.letrero(AN / 2, 90, '¡Casi!', 'y', 3); k.letrero(AN / 2, 118, '+500', 'w', 2); k.sonar.claxon(); k.sonar.nivel(); k.chispas.suelta(150, SUELO - 8, { n: 24, v: 60, g: -20, ang: 3.14, abre: 1.4, colores: 'gG', t: 4, vida: 1.2 }); }
        for (const c of e.cosas) {
          c.x -= (r + c.v) * dt; const s = COSAS[c.tipo] || (c.tipo === 'cafe' ? CAFE : PALOMA[0]), w = s.width, h = s.height, y0 = c.alto || 0;
          if (c.va || c.x + w / 2 < 53 || c.x - w / 2 > 67) continue;
          if (c.tipo === 'cafe') { if (Math.abs(e.y + 9 - y0) < 16) { c.va = true; k.suma(50); e.sprint = 2.4; k.sonar.premio(); k.letrero(76, SUELO - e.y - 30, '+50', 'y'); k.chispas.suelta(c.x, SUELO - y0, { n: 16, v: 80, colores: 'mwW', t: 2 }); } } else if (e.y < y0 + h - 4 && e.y + 13 > y0) { if (e.sprint) { c.va = true; k.suma(30); k.sonar.explota(1); k.tiembla(2); k.chispas.pieza(s, c.x, SUELO - y0 - 6, 160, -190, { g: 420, vida: 1.2 }); k.chispas.suelta(c.x, SUELO - y0 - 5, { n: 14, v: 110, colores: 'wyo', t: 2 }); } else { choca(c); return; } }
        }
        e.cosas = e.cosas.filter((c) => c.x > -30 && !c.va);
      },
      pintar(p, t) {
        const h = (Math.sin(e.d / 5000 - 1.2) + 1) / 2, cielo = h > 0.6 ? ['#ffb06a', '#ff8f6b', '#e8708a'] : ['#ffd9a0', '#ffc58f', '#f7a98c'];
        for (let y = 0; y < SUELO; y += 12) p.caja(0, y, AN, 12, y < 60 ? '#8cc6ea' : y < 110 ? '#b8dcea' : cielo[Math.min(2, Math.floor((y - 110) / 40))]);
        p.disco(170, 96, 16, '#fff2c0');
        for (let i = 0; i < 9; i++) { const x = ((i * 44 - e.d * 0.12) % 396 + 396) % 396 - 60, a = 70 + (i * 37) % 60; p.caja(x, SUELO - a, 38, a, '#a58fb5'); for (let y = 8; y < a - 10; y += 12) for (let q = 4; q < 34; q += 8) p.caja(x + q, SUELO - a + y, 4, 6, (q * 3 + y + i) % 5 ? '#c4b2cf' : '#ffe9a8'); }
        for (let i = 0; i < 5; i++) { const x = ((i * 92 - e.d * 0.2) % 460 + 460) % 460 - 110, c = ['#d9694f', '#e8b04a', '#5b9a8b', '#c9d0d6', '#8d6bb0'][i]; p.caja(x, 118, 86, SUELO - 118, c); p.caja(x, 116, 86, 4, 'W'); for (let q = 8; q < 80; q += 26) for (const y of [128, 160]) { p.caja(x + q, y, 16, 22, 'W'); p.caja(x + q + 2, y + 2, 12, 20, '#4c6d8a'); p.caja(x + q - 2, y + 20, 20, 2, 'k'); for (let g = 0; g < 20; g += 3) p.caja(x + q - 2 + g, y + 15, 1, 6, 'k'); } p.caja(x, 194, 86, 42, '#3a3346'); p.caja(x + 4, 200, 50, 28, '#8fd0dc'); p.caja(x + 60, 198, 18, 38, '#5a3c2a'); p.caja(x, 190, 86, 8, i % 2 ? '#c9463a' : '#3f8a4c'); for (let q = 0; q < 86; q += 28) p.caja(x + q, 190, 14, 8, 'W'); }
        for (let i = 0; i < 3; i++) { const x = ((i * 170 - e.d * 0.6) % 510 + 510) % 510 - 40; p.caja(x, 150, 3, SUELO - 150, '#26303c'); p.disco(x + 1, 148, 5, '#fff2c0'); }
        p.caja(0, SUELO, AN, 14, '#cbbfa8'); p.caja(0, SUELO, AN, 2, 'w'); for (let x = -(e.d % 24); x < AN; x += 24) p.caja(x, SUELO + 2, 1, 12, '#bbae97'); p.caja(0, 250, AN, 40, '#4a4d5a'); p.caja(0, 250, AN, 3, '#8c8676'); for (let x = -(e.d % 112); x < AN; x += 112) p.caja(x, 268, 60, 3, '#8d90a0');
        if (e.bus < 244) { p.dibuja(BUS, e.bus, SUELO - 40 + Math.sin(t * 22) * 0.6, { escala: 3 }); if (Math.random() < 0.3) k.chispas.suelta(e.bus, SUELO - 4, { n: 1, v: 26, g: -16, ang: 3.14, abre: 0.8, colores: 'gG', t: 3, vida: 0.9 }); }
        for (const c of e.cosas) { if (c.tipo === 'paloma') p.dibuja(PALOMA[Math.floor(t * 5) % 2], c.x, SUELO - c.alto - 3, { centro: true, espejo: true }); else if (c.tipo === 'cafe') p.dibuja(CAFE, c.x, SUELO - c.alto + Math.sin(t * 5) * 2, { centro: true }); else p.dibuja(COSAS[c.tipo], c.x - COSAS[c.tipo].width / 2, SUELO - COSAS[c.tipo].height, { espejo: c.tipo === 'perro' }); }
        const s = e.y > 0 ? VUELA : PASOS[[0, 1, 2, 1][Math.floor(e.paso) % 4]], w = Math.round(24 * (1 - e.estira * 0.14)), al = Math.round(26 * (1 + e.estira * 0.16));
        p.disco(61, SUELO + 1, Math.max(3, 8 - e.y / 14), '#a99c84');
        if (e.muere) { p.c.save(); p.c.translate(60, SUELO - e.y - 7); p.c.rotate(-1.57); p.c.drawImage(PASOS[0], -13, -12, 24, 26); p.c.restore(); } else p.c.drawImage(s, 60 - (w >> 1), Math.round(SUELO - e.y - al), w, al);
        p.texto(`${e.m} m`, AN - 8, 20, 'w', { derecha: true, sombra: 'k' });
      },
    };
  },
  portada(p, t) {
    for (let y = 0; y < AL; y += 12) p.caja(0, y, AN, 12, y < 90 ? '#8cc6ea' : y < 150 ? '#ffd9a0' : '#f7a98c');
    for (let i = 0; i < 7; i++) { const x = ((i * 44 - t * 20) % 308 + 308) % 308 - 60, a = 60 + (i * 37) % 60; p.caja(x, 232 - a, 40, a, '#a58fb5'); }
    p.caja(0, 232, AN, 60, '#4a4d5a'); for (let x = -((t * 120) % 48); x < AN; x += 48) p.caja(x, 262, 26, 4, 'w');
    p.dibuja(BUS, 100 + Math.sin(t) * 10, 168 + Math.round(Math.sin(t * 20)), { escala: 5 }); p.dibuja(PASOS[[0, 1, 2, 1][Math.floor(t * 9) % 4]], 6 + Math.sin(t * 0.7) * 8, 192, { escala: 3 });
  },
};
