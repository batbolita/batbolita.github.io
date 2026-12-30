// Tira p'arriba: una cabra montesa, muchos riscos y ninguna gana de bajar.

import { AN, AL, sprite, trazado, azar, uno, limita, entero } from '../pantalla.js';

const CABRA = sprite('............mm...m\n...........mM..mM.\n...........m..mM..\n..........wwwww...\n..........wwwkww..\n.........gwwwwwwp.\nw.......wwwwwwww..\nwwwwwwwwwwwww.g...\n.wwwwwwwwwwww.g...\n.wwwwwwwwwwgw.....\n.gwwwwwwwwggw.....\n..ww.gg..ww.gg....\n..ww.gg..ww.gg....\n..ww.gg..ww.gg....\n..kk.kk..kk.kk....');
const SALTA = sprite('............mm...m\n...........mM..mM.\n...........m..mM..\n..........wwwww...\n..........wwwkww..\n.........gwwwwwwp.\nw.......wwwwwwww..\nwwwwwwwwwwwww.g...\n.wwwwwwwwwwww.gww.\n.wwwwwwwwwwwwwwwwk\n.gwwwwwwwwggggg.k.\nwwgg....wgg.......\nwggg..............\nkwg...............\n.k................');
const roca = (a, b, c, d) => trazado(42, 13, (x, y) => { const u = Math.abs(x - 20.5), w = 21 - Math.max(0, y - 4) * 1.6 - ((x * 7 + y * 3) % 5 === 0 ? 1 : 0); if (u > w) return null; if (y < 2) return d; if (y === 2) return (x * 5) % 3 ? d : a; return (x * 3 + y * 5) % 9 < 2 ? c : x + y * 2 < 22 ? a : b; });
const ROCA = roca('#a99b86', '#85775f', '#6a5d48', 'l'), QUIEBRA = roca('#c98d5a', '#a36a3e', '#6e4021', '#e6b27e'), NIEVE = roca('#9fb0d0', '#7485ab', '#566488', 'w'), NUBE = trazado(42, 14, (x, y) => ([[10, 8, 6], [20, 6, 6], [31, 8, 6]].some(([a, b, r]) => Math.hypot(x - a, y - b) < r) || (y > 7 && y < 13 && x > 5 && x < 37) ? (y > 10 ? '#b8cdea' : 'w') : null));
const SETA = sprite('..rrrrrr..\n.rrwwrrwr.\nrrrwwrrrrr\nrwrrrrrwwr\nRRRRRRRRRR\n...WWWW...\n...WWWW...');
const BUITRE = [sprite('MM................MM\n.MMM............MMM.\n..MMMMM..WW..MMMMM..\n...MMMMMMMMMMMMMM...\n.....MMMMMMMMMM.....\n.......MMSSMM.......\n.........So.........'), sprite('.........WW.........\n.....MMMMMMMMMM.....\n...MMMMMMMMMMMMMM...\n..MMMM.MMMMMM.MMMM..\n.MMM....MSSM....MMM.\nMM.......So.......MM')];
const FLOR = sprite('.p.p.\nppyp.\n.pyyp\n.ppp.\n..L..\n.LL..\n..L..');

export default {
  id: 'cabra', nombre: 'Tira p’arriba'.replace('’', "'"), corto: 'La cabra', lema: 'La cabra tira al monte', color: 'l', mando: 'lados', emblema: CABRA,
  ayuda: ['La cabra bota sola: tú la llevas.', 'Sal por un lado y entras por el otro.'],
  crear(k) {
    const e = { x: 112, y: 240, vx: 0, vy: -300, cam: 0, r: [], alto: 0, dir: 1, tope: 0, bichos: [], flores: [], gira: 0 };
    let ultima = 262;
    const pon = () => {
      const alt = -ultima, dif = limita(alt / 6000, 0, 1); ultima -= azar(26, 34 + dif * 32);
      const s = Math.random(), tipo = ultima > 60 ? 'r' : s < 0.12 + dif * 0.2 ? 'q' : s < 0.24 + dif * 0.34 ? 'n' : 'r', x = azar(24, AN - 24);
      e.r.push({ x, y: ultima, tipo, v: tipo === 'n' ? uno([-1, 1]) * azar(20, 40 + dif * 50) : 0, seta: tipo === 'r' && Math.random() < 0.09 && ultima < 0 });
      if (tipo === 'q') { ultima -= 4; e.r.push({ x: (x + azar(70, 150)) % (AN - 48) + 24, y: ultima, tipo: 'r', v: 0 }); }
      if (Math.random() < 0.16) e.flores.push({ x: x + azar(-10, 10), y: ultima - 14 });
      if (alt > 900 && Math.random() < 0.035 + dif * 0.05) e.bichos.push({ x: azar(20, 200), y: ultima - 40, v: uno([-1, 1]) * azar(30, 60) });
    };
    e.r.push({ x: 112, y: 262, tipo: 'r', v: 0 }); while (ultima > -320) pon();
    return {
      e,
      avanzar(dt, m) {
        if (e.muere) return;
        let v = m.x * 165; if (m.raton.abajo) v = limita((m.raton.x - e.x) * 9, -230, 230);
        e.vx += (v - e.vx) * Math.min(1, dt * 10); e.x += e.vx * dt; if (Math.abs(e.vx) > 12) e.dir = Math.sign(e.vx);
        if (e.x < -8) e.x += AN + 16; if (e.x > AN + 8) e.x -= AN + 16;
        const pies = e.y + 8; e.vy += 620 * dt; e.y += e.vy * dt; e.gira = Math.max(0, e.gira - dt * 1.6);
        for (const r of e.r) { if (r.v) { r.x += r.v * dt; if (r.x < 22 || r.x > AN - 22) { r.v *= -1; r.x = limita(r.x, 22, AN - 22); } } if (r.cae) { r.cae += dt; r.y += 260 * r.cae * dt; } }
        if (e.vy > 0) for (const r of e.r) {
          if (r.cae || Math.abs(r.x - e.x) > 26 || pies > r.y + 3 || e.y + 8 < r.y) continue;
          e.y = r.y - 8; r.pisa = 1;
          if (r.tipo === 'q') { r.cae = 0.01; k.sonar.crujido(); k.chispas.suelta(r.x, r.y + 5, { n: 18, v: 80, g: 300, colores: ['#c98d5a', '#6e4021'], t: 3 }); e.vy = -300; } else if (r.seta && Math.abs(r.x - e.x) < 14) { e.vy = -560; e.gira = 1; k.sonar.muelle(); k.letrero(e.x, e.y - 20 - e.cam, '¡Boing!', 'y'); k.chispas.suelta(e.x, r.y - e.cam, { n: 16, v: 90, colores: 'rwW', t: 2 }); } else { e.vy = -318; k.sonar.bota(); k.chispas.suelta(e.x, r.y - e.cam, { n: 5, v: 45, g: 160, colores: r.tipo === 'n' ? 'w' : ['l', '#a99b86'] }); }
          break;
        }
        for (const b of e.bichos) { b.x += b.v * dt; if (b.x < 12 || b.x > AN - 12) b.v *= -1; if (!b.va && Math.abs(b.x - e.x) < 15 && Math.abs(b.y - e.y) < 11) { b.va = true; if (e.vy > 0) { e.vy = -380; k.suma(100); k.letrero(b.x, b.y - e.cam - 10, '+100', 'y', 2); k.sonar.graznido(); k.chispas.suelta(b.x, b.y - e.cam, { n: 20, v: 100, colores: 'mMW', t: 2 }); } else { e.vy = Math.max(60, e.vy); e.vx = -e.vx * 2; k.sonar.golpe(); k.tiembla(4); k.chispas.suelta(e.x, e.y - e.cam, { n: 14, v: 80, colores: 'wg', t: 2 }); } } }
        e.flores = e.flores.filter((f) => { if (Math.abs(f.x - e.x) < 13 && Math.abs(f.y - e.y) < 13) { k.suma(25); k.sonar.comer(6); k.letrero(f.x, f.y - e.cam - 8, '+25', 'p'); k.chispas.suelta(f.x, f.y - e.cam, { n: 10, v: 60, g: 40, colores: 'ppyl', t: 2 }); return false; } return f.y < e.cam + 330; });
        const c = Math.min(e.cam, e.y - 130), sube = e.cam - c; if (sube > 0) k.chispas.v.forEach((q) => { q.y += sube; }); e.cam = c;
        const alto = Math.floor(-e.cam / 10); if (alto > e.alto) { k.suma(alto - e.alto); if (Math.floor(alto / 200) > Math.floor(e.alto / 200)) { k.letrero(AN / 2, 80, `${Math.floor(alto / 200) * 200} m`, 'w', 3); k.sonar.nivel(); } e.alto = alto; }
        while (ultima > e.cam - 60) pon();
        e.r = e.r.filter((r) => r.y < e.cam + 330); e.bichos = e.bichos.filter((b) => !b.va && b.y < e.cam + 330);
        if (e.y > e.cam + AL + 14) { e.muere = true; k.sonar.caida(); k.chispas.suelta(e.x, AL - 6, { n: 30, v: 160, g: 200, ang: -1.57, abre: 1.4, colores: 'wgW', t: 3 }); k.tiembla(4); k.fin(1); }
      },
      pintar(p, t) {
        const h = limita(-e.cam / 9000, 0, 1), mez = (a, b, f) => a.map((v, i) => Math.round(v + (b[i] - v) * f)), A = mez([88, 170, 226], [16, 14, 52], h), B = mez([206, 232, 236], [96, 62, 128], h);
        for (let y = 0; y < AL; y += 12) p.caja(0, y, AN, 12, `rgb(${mez(A, B, y / AL)})`);
        if (h > 0.35) for (let i = 0; i < 40; i++) p.punto((i * 71) % AN, (i * 43) % AL, 'w');
        for (const [n, col, f, base] of [[0, '#8fb3c9', 0.04, 200], [1, '#6f97a6', 0.09, 236], [2, '#55806a', 0.18, 270]]) for (let x = 0; x < AN; x += 4) { const y = base - e.cam * f - Math.abs(Math.sin(x * 0.021 + n * 2) * 46 + Math.sin(x * 0.063 + n) * 14); if (y < AL) { p.caja(x, y, 4, AL - y, col); if (n === 0) p.caja(x, y, 4, 7, 'w'); } }
        for (const r of e.r) { const y = r.y - e.cam; if (y > AL || y < -20) continue; r.pisa = Math.max(0, (r.pisa || 0) - 0.08); const s = r.tipo === 'n' ? NUBE : r.tipo === 'q' ? QUIEBRA : r.y < -4000 ? NIEVE : ROCA; if (r.seta) p.dibuja(SETA, r.x - 5, y - 6 + r.pisa * 3); p.dibuja(s, r.x - 21, y + r.pisa * 3); }
        for (const f of e.flores) p.dibuja(FLOR, f.x, f.y - e.cam, { centro: true });
        for (const b of e.bichos) p.dibuja(BUITRE[Math.floor(t * 5) % 2], b.x, b.y - e.cam, { centro: true });
        if (!e.muere) { const s = e.vy < -40 ? SALTA : CABRA; for (const o of [0, -AN - 16, AN + 16]) if (e.x + o > -20 && e.x + o < AN + 20) { p.c.save(); p.c.translate(Math.round(e.x + o), Math.round(e.y - e.cam)); if (e.gira) p.c.rotate(-e.dir * e.gira * 6.2832); if (e.dir < 0) p.c.scale(-1, 1); p.c.drawImage(s, -9, -7); p.c.restore(); } }
        p.texto(`${e.alto} m`, AN - 8, 20, 'w', { derecha: true, sombra: 'k' });
      },
    };
  },
  portada(p, t) {
    for (let y = 0; y < AL; y += 12) p.caja(0, y, AN, 12, y < 120 ? '#58aae2' : y < 200 ? '#8fcbe6' : '#cfe9ec');
    for (let i = 0; i < 6; i++) { const y = ((i * 56 + t * 34) % 336) - 20; p.dibuja([ROCA, NUBE, QUIEBRA][i % 3], ((i * 67) % 150) + 4, y, { escala: 1.6 }); }
    const s = Math.abs(Math.sin(t * 3)); p.dibuja(s > 0.4 ? SALTA : CABRA, 66, 206 - s * 60, { escala: 5 });
  },
};
