// Gaviotas: vienen a por las patatas del chiringuito. Defiéndelo a sifonazos.

import { AN, AL, sprite, trazado, azar, entero, limita, uno } from '../pantalla.js';

const G1 = sprite('w............w\nww..........ww\n.www..ww..www.\n..wwwwwwwwww..\n....wwkwwyy...\n.....wwwwyo...\n.....gwwg.....\n......oo......');
const G2 = sprite('..............\n......ww......\n....wwwwww....\n...wwwkwwyy...\n..wwwwwwwyo...\n.www.gwwg.ww..\nwww...oo...www\nw............w');
const CAMARERO = sprite('.......cc.......\n.......gg.......\n......cccc......\n......cbbc......\n..kkk.cbbc......\n.kkkkkcbbc......\n.ssssscccc......\n.skskssgg.......\n.sssssswww......\n..rrr.www.......\n.wwwwwww........\nwwwwwwww........\nwwkkkkww........\n.wkkkkw.........\n..kk.kk.........\n..kk.kk.........');
const CACA = sprite('.w.\nwww\nwgw\nwww\n.w.'), PLUMA = sprite('..w\n.wg\nwg.');
const AVION = sprite('.....rr.........\nr....rrr........\nrr..rrrrrrrr....\nrrrrrwwrrrrrrr.g\n.rrrrrrrrrrrrrgg\n....rrrr......g.\n.....rr.........');
const PATATA = sprite('.y.y.y.\nyyyyyyy\nyYyYyYy\nrrrrrrr\nrwrrrwr\n.rrrrr.\n.rrrrr.');

export default {
  id: 'gaviotas', nombre: 'Gaviotas', lema: 'Sifonazo limpio', color: 'b', mando: 'lados', emblema: G2,
  ayuda: ['Moja a las gaviotas con el sifón.', 'Que no lleguen a la barra.'],
  botones: ['Sifón'],
  crear(k) {
    const e = { x: AN / 2, ola: 0, vidas: 3, tiros: [], cacas: [], aves: [], dir: 1, paso: 0, avion: null, tAvion: 12, mudo: 0, carga: 0, huyen: [], alas: 0 };
    e.toldos = [38, 88, 138, 188].map((x) => ({ x, trozos: Array.from({ length: 30 }, (_, i) => { const a = i % 10, b = Math.floor(i / 10); return b > 0 || (a > 1 && a < 8) ? 1 : 0; }) }));
    const ola = () => { e.ola += 1; e.aves = []; for (let f = 0; f < 5; f++) for (let c = 0; c < 8; c++) e.aves.push({ x: 24 + c * 21, y: 34 + f * 16 + Math.min(4, e.ola - 1) * 8, f, sale: (c + f) * 0.04 }); e.total = 40; e.dir = 1; e.t = 0; if (e.ola > 1) { k.sonar.nivel(); k.letrero(AN / 2, 150, `Bandada ${e.ola}`, 'y', 2); } };
    ola();
    const toldo = (x, y) => { for (const s of e.toldos) { const a = Math.floor((x - s.x + 15) / 3), b = Math.floor((y - 214) / 4); if (a >= 0 && a < 10 && b >= 0 && b < 3 && s.trozos[b * 10 + a]) { s.trozos[b * 10 + a] = 0; k.chispas.suelta(x, y, { n: 4, v: 40, colores: 'rw' }); return true; } } return false; };
    const susto = () => { e.vidas -= 1; e.mudo = 1.6; e.cacas = []; k.sonar.golpe(); k.tiembla(4); k.chispas.suelta(e.x, 252, { n: 20, v: 90, colores: 'wwg', t: 2 }); if (e.vidas < 1) k.fin(); };
    return {
      e,
      avanzar(dt, m) {
        e.t += dt; e.carga = Math.max(0, e.carga - dt); e.mudo = Math.max(0, e.mudo - dt);
        if (e.vidas < 1) return;
        if (m.raton.abajo) e.x += limita(m.raton.x - e.x, -170 * dt, 170 * dt); else e.x += m.x * 120 * dt;
        e.x = limita(e.x, 12, AN - 12);
        if ((m.a || m.raton.abajo) && !e.carga && e.tiros.length < 3) { e.tiros.push({ x: e.x + 1, y: 238 }); e.carga = 0.27; k.sonar.sifon(); }
        const v = (10 + (1 - e.aves.length / e.total) * 62 + e.ola * 3);
        let gira = false;
        for (const a of e.aves) { a.x += e.dir * v * dt; if (a.x < 12 || a.x > AN - 12) gira = true; }
        if (gira) { e.dir *= -1; for (const a of e.aves) { a.y += 6; a.x += e.dir * v * dt * 2; } }
        e.alas += dt * (2 + v / 12); if (Math.floor(e.alas) !== e.bate) { e.bate = Math.floor(e.alas); k.sonar.aleteo(e.bate % 4); }
        if (e.aves.some((a) => a.y > 226)) { e.vidas = 0; k.sonar.golpe(); k.fin(); return; }
        if (Math.random() < dt * (0.55 + e.ola * 0.16) && e.aves.length) { const a = uno(e.aves); const baja = e.aves.filter((b) => Math.abs(b.x - a.x) < 6).sort((p, q) => q.y - p.y)[0]; e.cacas.push({ x: baja.x, y: baja.y + 6 }); }
        e.tAvion -= dt; if (e.tAvion < 0 && !e.avion) { e.avion = { x: -90, y: 24 }; e.tAvion = azar(16, 26); k.sonar.aviso(); }
        if (e.avion && (e.avion.x += 46 * dt) > AN + 90) e.avion = null;
        e.tiros = e.tiros.filter((s) => {
          s.y -= 250 * dt; k.chispas.suelta(s.x, s.y + 4, { n: 1, v: 14, g: 60, vida: 0.25, colores: 'cw' });
          const i = e.aves.findIndex((a) => Math.abs(a.x - s.x) < 8 && Math.abs(a.y - s.y) < 6);
          if (i >= 0) { const a = e.aves.splice(i, 1)[0], n = 10 + (4 - a.f) * 5; k.suma(n); k.sonar.graznido(); k.chispas.suelta(a.x, a.y, { n: 12, v: 80, g: 200, colores: 'cwb' }); for (let j = 0; j < 4; j++) k.chispas.pieza(PLUMA, a.x, a.y, azar(-50, 50), azar(-60, 0), { g: 40, roza: 2, mece: 50, vida: 1.4 }); e.huyen.push({ x: a.x, y: a.y, d: a.x < AN / 2 ? -1 : 1, t: 0 }); return false; }
          if (e.avion && Math.abs(e.avion.x - s.x) < 9 && Math.abs(e.avion.y - s.y) < 6) { const n = uno([100, 150, 200, 300]); k.suma(n); k.letrero(e.avion.x, 30, `+${n}`, 'y', 2); k.sonar.premio(); k.chispas.suelta(e.avion.x, e.avion.y, { n: 30, v: 110, colores: 'rwyc', t: 2 }); e.avion = null; return false; }
          return s.y > 16 && !toldo(s.x, s.y);
        });
        e.huyen = e.huyen.filter((a) => { a.t += dt; a.x += a.d * 120 * dt; a.y -= 50 * dt * Math.sin(a.t * 3); return a.x > -20 && a.x < AN + 20; });
        e.cacas = e.cacas.filter((c) => { c.y += (74 + e.ola * 6) * dt; if (toldo(c.x, c.y)) return false; if (!e.mudo && c.y > 240 && c.y < 256 && Math.abs(c.x - e.x) < 8) { susto(); return false; } if (c.y > 256) { k.chispas.suelta(c.x, 256, { n: 4, v: 30, colores: 'wg' }); return false; } return true; });
        if (!e.aves.length) { k.suma(100 * e.ola); ola(); }
      },
      pintar(p, t) {
        for (let y = 0; y < 200; y += 10) p.caja(0, y, AN, 10, ['#1b62b8', '#2470c6', '#2f80d2', '#4394dc', '#62a9e4'][Math.floor(y / 40)]);
        p.disco(184, 48, 14, 'y'); p.disco(184, 48, 11, 'w');
        for (let i = 0; i < 3; i++) { const x = ((t * 4 + i * 90) % 280) - 40; p.caja(x, 70 + i * 22, 34, 5, 'w'); p.caja(x + 7, 66 + i * 22, 18, 5, 'w'); }
        p.caja(0, 196, AN, 16, '#1b74b8'); for (let i = 0; i < 12; i++) p.caja((i * 23 + t * 7) % AN, 199 + (i % 4) * 3, 7, 1, '#7fd0f0');
        p.caja(0, 212, AN, 46, '#f2d995'); p.caja(0, 211, AN, 2, 'w');
        for (const s of e.toldos) { p.caja(s.x - 1, 224, 2, 32, 'w'); s.trozos.forEach((v, i) => { if (v) p.caja(s.x - 15 + (i % 10) * 3, 214 + Math.floor(i / 10) * 4, 3, 4, Math.floor((i % 10) / 2) % 2 ? 'w' : 'r'); }); }
        const s = Math.floor(e.alas) % 2;
        for (const a of e.aves) if (e.t > a.sale) p.dibuja((s + a.f) % 2 ? G1 : G2, a.x - 7, a.y - 4, { espejo: e.dir < 0 });
        for (const a of e.huyen) p.dibuja(Math.floor(a.t * 16) % 2 ? G1 : G2, a.x - 7, a.y - 4, { espejo: a.d < 0 });
        if (e.avion) { const { x, y } = e.avion; p.dibuja(AVION, x - 8, y - 4); p.linea(x - 9, y, x - 16, y, 'k'); p.caja(x - 80, y - 5, 64, 11, 'W'); p.texto('Helados', x - 74, y - 3, 'r'); }
        for (const q of e.tiros) { p.caja(q.x - 1, q.y - 4, 2, 8, 'w'); p.caja(q.x, q.y - 3, 1, 7, 'c'); }
        for (const c of e.cacas) p.dibuja(CACA, c.x - 1, c.y - 2);
        if (e.vidas > 0 && (!e.mudo || Math.floor(t * 5) % 2)) p.dibuja(CAMARERO, e.x - 8, 241);
        p.caja(0, 257, AN, AL, 'm'); p.caja(0, 257, AN, 3, 'o'); for (let x = 0; x < AN; x += 14) p.caja(x, 260, 1, 30, 'M');
        for (let i = 0; i < e.vidas; i++) p.dibuja(PATATA, 10 + i * 13, 268);
        p.texto(`Bandada ${e.ola}`, AN - 8, 271, 'W', { derecha: true });
      },
    };
  },
  portada(p, t) {
    for (let y = 0; y < AL; y += 20) p.caja(0, y, AN, 20, ['#1b62b8', '#2470c6', '#2f80d2', '#4394dc', '#62a9e4'][Math.min(4, Math.floor(y / 50))]);
    p.caja(0, 250, AN, 40, '#f2d995');
    for (let i = 0; i < 8; i++) p.dibuja(Math.floor(t * 5 + i) % 2 ? G1 : G2, ((i * 61 + t * (18 + i * 3)) % 280) - 40, 92 + ((i * 47) % 110) + Math.sin(t * 2 + i) * 6, { escala: 1 + (i % 3) });
    p.dibuja(CAMARERO, 88, 206, { escala: 3 }); if (t % 1.4 < 0.7) for (let i = 0; i < 14; i++) p.caja(111 + Math.sin(i + t * 20) * 2, 200 - i * 8 - (t % 1.4) * 60, 3, 6, i % 2 ? 'w' : 'c');
  },
};
