// Operación salida: 1 de agosto, todo el mundo a la playa. Llega a cada peaje a tiempo.

import { AN, AL, crearLapiz, sprite, limita, azar, entero } from '../pantalla.js';

const SEG = 60, VISTA = 90, HOR = 112, ANCHO = 900, CAM = 420;
const COCHE = sprite('.....mmmmbbbbbmmmmm.....\n.....MMMMbbbbbMMMMM.....\n....gggggggggggggggg....\n...rrrrrrrrrrrrrrrrrr...\n..rrccccccccccccccccrr..\n..rcccsscccccccssccccr..\n.rrcckkkkcccckkkkcccrrr.\nrrrrrrrrrrrrrrrrrrrrrrrr\nrRRrrrrrrrrrrrrrrrrrrRRr\nryyRrrrrwwwwwwwwrrrrRyyr\nrooRrrrrwkkwkkkwrrrrRoor\nrRRrrrrrwwwwwwwwrrrrrRRr\ngggggggggggggggggggggggg\nkkkkkkk..........kkkkkkk\nkkkkkkk..........kkkkkkk\n.kkkkk............kkkkk.');
const cambia = (a, b) => { const l = document.createElement('canvas'); l.width = COCHE.width; l.height = COCHE.height; const c = l.getContext('2d'); c.drawImage(COCHE, 0, 0); const d = c.getImageData(0, 0, l.width, l.height); for (let i = 0; i < d.data.length; i += 4) { const r = d.data[i], g = d.data[i + 1], z = d.data[i + 2]; if (r === 255 && g === 59 && z === 59) [d.data[i], d.data[i + 1], d.data[i + 2]] = a; if (r === 163 && g === 20) [d.data[i], d.data[i + 1], d.data[i + 2]] = b; } c.putImageData(d, 0, 0); return l; };
const OTROS = [cambia([255, 224, 58], [209, 154, 18]), cambia([240, 240, 245], [154, 160, 181]), cambia([47, 107, 255], [28, 42, 134]), cambia([123, 234, 60], [31, 143, 58])];
const PALMERA = sprite('...ll...lll.....\n.lllll.lllll....\nll..lllllL..l...\nl.lllllllLLll...\n.lLLlmmlLLLlll..\nlLL.lmmLL..LLl..\nlL..mmm.L...Ll..\nL...mM..L....L..\n....mm..........\n....mM..........\n....mm..........\n...mM...........\n...mm...........\n...mM...........\n...mm...........\n...mM...........\n..mmmm..........');
const PINO = sprite('....LLLLLL....\n..LLLlLLLLLL..\n.LLllLLLlLLLL.\nLLLLLLLlLLLLLL\nLLLLlLLLLLLLLL\n.TLLLLLLLLLTT.\n...TTmmmTT....\n......mm......\n......mm......\n......mm......\n......mm......\n......mm......\n.....mmmm.....');
const CARTEL = (() => { // señal de carretera
  const p = crearLapiz(Object.assign(document.createElement('canvas'), { width: 38, height: 28 }), {}), c = p.c;
  c.clearRect(0, 0, 38, 28); p.caja(5, 14, 3, 14, 'g'); p.caja(30, 14, 3, 14, 'g'); p.caja(0, 0, 38, 15, 'B'); p.caja(1, 1, 36, 13, 'w'); p.texto('Playa', 5, 4, 'B'); return p.lienzo;
})();
const curva = (i) => Math.sin(i * 0.013) * 2.2 * (Math.sin(i * 0.0037) > -0.2 ? 1 : 0) + Math.sin(i * 0.031) * 0.9;
const cota = (i) => Math.sin(i * 0.021) * 620 + Math.sin(i * 0.008 + 1) * 900;

export default {
  id: 'salida', nombre: 'Operación salida', corto: 'La salida', lema: 'Uno de agosto, siete de la mañana', color: 'y', mando: 'lados', emblema: COCHE,
  ayuda: ['Adelanta sin chocar y llega al peaje.', '{A} acelera. {B} frena.'],
  ayudaTactil: ['Adelanta sin chocar y llega al peaje.', 'Acelera solo. Tú giras y frenas.'],
  botones: ['Acelera', 'Frena'],
  crear(k) {
    const e = { z: 0, x: 0, v: 0, tiempo: 42, etapa: 1, otros: [], mar: 0, tope: 0, giro: 0, sale: 3.2 };
    const MAX = 3300, LARGO = 780; // tramo entre peajes, en segmentos
    for (let i = 0; i < 14; i++) e.otros.push({ z: 1800 + i * 1100 + azar(0, 500), x: [-0.62, 0, 0.62][entero(3)], v: azar(900, 1700), s: entero(4) });
    return {
      e,
      avanzar(dt, m) {
        if (e.sale > 0) { const a = Math.ceil(e.sale); e.sale -= dt; if (Math.ceil(e.sale) !== a && a <= 4) k.sonar.semaforo(e.sale <= 0); if (e.sale > 0) return; }
        if (e.acaba) { e.v = Math.max(0, e.v - 1800 * dt); e.z += e.v * dt; return; }
        const gas = m.a || m.raton.abajo || (m.tactil && !m.b);
        let tira = m.x; if (m.raton.abajo) tira = limita((m.raton.x - AN / 2) / 50, -1, 1);
        const c = curva(e.z / SEG), r = e.v / MAX;
        e.v += (gas && !m.b ? 1150 * (1 - r * 0.75) : -900) * dt; if (m.b) e.v -= 2600 * dt;
        e.giro += (tira - e.giro) * Math.min(1, dt * 9);
        e.x += (tira * 1.75 * Math.min(1, r * 2) - c * r * r * 0.62) * dt;
        if (Math.abs(e.x) > 1) { if (e.v > 1100) e.v -= 2600 * dt; if (Math.random() < r) k.chispas.suelta(AN / 2 + azar(-20, 20), 264, { n: 2, v: 60, g: 120, colores: ['#c9a45c', '#8f7236'], t: 2 }); }
        e.x = limita(e.x, -1.9, 1.9); e.v = limita(e.v, 0, MAX); e.tope = Math.max(0, e.tope - dt);
        const antes = Math.floor(e.z / SEG / LARGO); e.z += e.v * dt; e.mar += c * r * dt * 60;
        k.motorCoche(r);
        k.suma(e.v * dt * 0.01);
        if (Math.floor(e.z / SEG / LARGO) > antes) { e.etapa += 1; const b = Math.max(14, 34 - e.etapa * 2); e.tiempo += b; k.suma(500); k.letrero(AN / 2, 80, `Peaje ${e.etapa - 1}`, 'y', 2); k.letrero(AN / 2, 102, `+${b} segundos`, 'w'); k.sonar.nivel(); }
        for (const o of e.otros) {
          o.z += o.v * dt;
          if (o.z < e.z - 600) { o.z = e.z + VISTA * SEG + azar(0, 8000); o.x = [-0.62, 0, 0.62][entero(3)]; o.v = azar(900, 1500 + e.etapa * 90); o.s = entero(4); k.suma(20); }
          const d = o.z - e.z - 200;
          if (d > -60 && d < 150 && Math.abs(o.x - e.x) < 0.46 && e.v > o.v) { e.v = o.v * 0.45; o.z += 260; if (!e.tope) { e.tope = 0.5; k.sonar.golpe(); k.tiembla(5); k.chispas.suelta(AN / 2, 236, { n: 18, v: 110, colores: 'ywg', t: 2 }); } }
        }
        e.tiempo -= dt; if (e.tiempo <= 0) { e.tiempo = 0; e.acaba = true; k.motorCoche(0); k.fin(2); }
      },
      pintar(p, t) {
        for (let y = 0; y < HOR + 40; y += 8) p.caja(0, y, AN, 8, ['#2a6fd6', '#3f86e2', '#5fa2ea', '#8bbff0', '#bcdcf2', '#f5e3b8'][Math.min(5, Math.floor(y / 22))]);
        p.disco(150, 78, 13, 'y'); p.disco(150, 78, 10, 'w');
        const z0 = Math.floor(e.z / SEG), res = (e.z % SEG) / SEG, h0 = cota(e.z / SEG), base = HOR + 6 - (cota(e.z / SEG + 14) - h0) * 0.02;
        for (let i = 0; i < 9; i++) { const x = ((((i * 60 - e.mar * 0.6) % 420) + 420) % 420) - 100, h = 14 + ((i * 29) % 22); for (let j = 0; j < h; j++) p.caja(x - j * 1.6 + 30, base - h + j, j * 3.2, 1, '#7d8fc0'); }
        p.caja(0, base, AN, 40, '#2f86c4'); for (let i = 0; i < 8; i++) p.caja((i * 31 + t * 5) % AN, base + 2 + (i % 4) * 2, 9, 1, '#9fd8f0');
        // La carretera, de cerca a lejos
        let dx = -curva(z0) * res, x = 0, tope = AL; const cosas = [];
        const pr = (i, ox) => { const zz = i * SEG - e.z + z0 * SEG + 0; const d = Math.max(20, zz + 200), s = CAM / d; return { y: HOR - (cota(z0 + i) - h0 - 520) * s * 0.26, w: ANCHO * s * 0.24, x: AN / 2 + (ox - e.x * ANCHO * 0.24 / 1) * s, s }; };
        let a = pr(0, 0);
        for (let i = 1; i < VISTA; i++) {
          dx += curva(z0 + i); x += dx;
          const b = pr(i, x * 0.42), n = z0 + i;
          b.i = i; cosas.push({ n, b, corte: tope });
          if (b.y < tope) {
            const claro = Math.floor(n / 16) % 2, y0 = Math.max(0, b.y), y1 = Math.min(tope, a.y + 1);
            for (let y = Math.floor(y1); y >= y0; y--) {
              const f = limita((y - b.y) / Math.max(1, a.y - b.y), 0, 1), cx = b.x + (a.x - b.x) * f, w = b.w + (a.w - b.w) * f;
              p.caja(0, y, AN, 1, claro ? '#d9b765' : '#cda956');
              p.caja(cx - w * 1.12, y, w * 2.24, 1, claro ? 'r' : 'w'); p.caja(cx - w, y, w * 2, 1, claro ? '#5a5c6b' : '#535564');
              if (claro) for (const l of [-0.32, 0.32]) p.caja(cx + l * w - w * 0.012, y, Math.max(1, w * 0.028), 1, 'w');
            }
            tope = Math.min(tope, b.y);
          }
          a = b;
        }
        const pon = (s, cx, y, e2, corte) => { const w = s.width * e2, h = s.height * e2; if (w < 2 || w > 420) return; const ver = Math.min(h, corte - (y - h)); if (ver <= 0) return; p.c.drawImage(s, 0, 0, s.width, (s.height * ver) / h, Math.round(cx - w / 2), Math.round(y - h), Math.round(w), Math.round(ver)); };
        for (let i = cosas.length - 1; i > 0; i--) {
          const { n, b, corte } = cosas[i];
          if (n % LARGO === 0) { const w = b.w; p.caja(b.x - w * 1.2, b.y - w * 1.0, w * 2.4, w * 0.3, 'r'); p.caja(b.x - w * 1.2, b.y - w * 0.95, w * 2.4, w * 0.06, 'w'); for (const l of [-1.2, -0.03, 1.12]) p.caja(b.x + w * l, b.y - w * 0.8, w * 0.08, w * 0.8, 'g'); if (w > 40) p.texto('Peaje', b.x, b.y - w * 0.9, 'w', { centro: true, escala: Math.max(1, Math.round(w / 45)) }); }
          else if (n % 15 === 0) { const l = (n / 15) % 2 ? 1 : -1; pon((n / 15) % 7 === 3 ? CARTEL : (n / 15) % 3 ? PALMERA : PINO, b.x + l * b.w * (1.5 + ((n * 13) % 7) * 0.12), b.y, b.w * 0.05, corte); }
          for (const o of e.otros) if (Math.floor(o.z / SEG) === n) pon(OTROS[o.s], b.x + o.x * b.w, b.y, b.w * 0.0215, corte);
        }
        const bote = e.v > 200 ? (Math.sin(t * 16) > 0.75 ? 1 : 0) : 0;
        p.caja(AN / 2 - 32, 268, 64, 3, '#2d2e38');
        p.c.save(); p.c.translate(AN / 2, 270 + bote); p.c.transform(1, 0, -e.giro * 0.12, 1, 0, 0); p.c.drawImage(COCHE, -34, -46, 68, 46); p.c.restore();
        p.caja(6, 17, 74, 20, 'k'); p.texto('Tiempo', 10, 19, 'W'); p.texto(Math.ceil(e.tiempo), 52, 20, e.tiempo < 10 ? 'r' : 'y', { escala: 2 });
        p.texto(`${Math.round(e.v / 24)} km/h`, AN - 8, 20, 'w', { derecha: true, sombra: 'k' });
        p.caja(AN - 72, 31, 64, 4, 'k'); p.caja(AN - 71, 32, (62 * ((e.z / SEG) % LARGO)) / LARGO, 2, 'l');
        if (e.sale > 0) for (let i = 0; i < 3; i++) p.disco(82 + i * 30, 150, 10, e.sale < 3 - i ? 'r' : 'G'); else if (e.sale > -1 && e.z < 1600) p.texto('¡Vamos!', AN / 2, 144, 'l', { centro: true, escala: 3, sombra: 'k' });
      },
    };
  },
  portada(p, t) {
    for (let y = 0; y < 170; y += 10) p.caja(0, y, AN, 10, ['#2a1f66', '#5a2a8a', '#b03c86', '#f0644e', '#ffa648', '#ffd66e'][Math.min(5, Math.floor(y / 28))]);
    p.disco(112, 150, 34, 'y'); p.caja(0, 164, AN, 30, '#2f5fa8'); for (let i = 0; i < 9; i++) p.caja(112 - 26 + i * 2 + Math.sin(t * 3 + i) * 3, 166 + i * 3, 52 - i * 4, 1, 'y');
    for (let y = 190; y < AL; y++) { const f = (y - 190) / 98, z = 1 / (f + 0.05), cl = Math.floor(z * 3 + t * 6) % 2; p.caja(0, y, AN, 1, cl ? '#d9b765' : '#cda956'); const w = 10 + f * 110; p.caja(112 - w * 1.1, y, w * 2.2, 1, cl ? 'r' : 'w'); p.caja(112 - w, y, w * 2, 1, '#535564'); if (cl) p.caja(111, y, 1 + f * 4, 1, 'w'); }
    p.dibuja(PALMERA, 6, 118, { escala: 4 }); p.dibuja(PALMERA, 172, 132, { escala: 3 }); p.dibuja(COCHE, 64, 212 + Math.round(Math.sin(t * 20)), { escala: 4 });
  },
};
