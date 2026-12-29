// Hace los retratos de los peces (peces/*-mini.webp) y la foto fija que se ve sin WebGL 2 (img/respaldo.webp).
// Uso: con la web servida en local, node retratos.js http://localhost:8123 ..
const { chromium } = require('playwright');
const fs = require('fs');
const [,, web, raiz] = process.argv;

(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1600, height: 1000 } });
  await p.goto(`${web}/?calidad=2#isla-20`);
  await p.waitForTimeout(12000);
  await p.addStyleTag({ content: 'body > *:not(#fondo) { display: none !important; }' });
  const foto = await p.screenshot({ type: 'png' });
  const guardar = async (nombre, url) => fs.writeFileSync(`${raiz}/${nombre}`, Buffer.from(url.split(',')[1], 'base64'));
  await guardar('img/respaldo.webp', await p.evaluate(async (d) => {
    const im = new Image(); im.src = `data:image/png;base64,${d}`; await im.decode();
    const l = Object.assign(document.createElement('canvas'), { width: 1440, height: 900 });
    l.getContext('2d').drawImage(im, 0, 0, 1440, 900);
    return l.toDataURL('image/webp', 0.72);
  }, foto.toString('base64')));

  // El agua del juego: la misma escena, más a fondo y sin peces
  await guardar('img/fondo-juego.webp', await p.evaluate(async () => {
    const { crearEscena } = await import('./js/escena.js');
    const l = Object.assign(document.createElement('canvas'), { width: 1, height: 1 });
    const E = crearEscena(l);
    const [w, h] = [800, 1056];
    E.medir(w, h, 1, 1);
    await E.listo();
    const m = w * 2.1;
    E.pintar({ horizonte: -460, nivel: -330, sol: { x: 520, y: -700 }, isla: { x: 0, base: -900, ancho: 100 }, marino: [w * 0.5 - m * 0.44, h - m / 2.56, m, m / 2.56] }, 8, { gotas: 20, peces: [], pompas: [] });
    const s = Object.assign(document.createElement('canvas'), { width: w, height: h });
    const c = s.getContext('2d');
    c.drawImage(l, 0, 0);
    c.fillStyle = 'rgba(0, 30, 90, .30)';   // más oscuro, para que las bolas destaquen
    c.fillRect(0, 0, w, h);
    return s.toDataURL('image/webp', 0.78);
  }));

  for (const id of ['mandarino', 'celeste', 'limon', 'farolillo', 'menta', 'globo', 'cometa']) {
    await guardar(`peces/${id}-mini.webp`, await p.evaluate(async (especie) => {
      const { crearPeces3d } = await import('./js/peces3d.js');
      const l = Object.assign(document.createElement('canvas'), { width: 768, height: 560 });
      const gl = l.getContext('webgl2', { alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true });
      const P = crearPeces3d(gl);
      await P.cargar(especie).promesa;
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const largo = { celeste: 600, farolillo: 470, limon: 540 }[especie] || 570;
      P.pintar([{ especie, x: 418, y: 285, largo, giro: 0.35, fase: 1.2, fuerza: 0.7, inclina: 0.04 }], { ancho: 768, alto: 560, sol: { x: 520, y: -200 }, t: 3 });
      const s = Object.assign(document.createElement('canvas'), { width: 256, height: 187 });
      const c = s.getContext('2d');
      const g = c.createLinearGradient(0, 0, 0, 187);
      g.addColorStop(0, '#35c3e6'); g.addColorStop(1, '#07568f');
      c.fillStyle = g; c.fillRect(0, 0, 256, 187);
      c.imageSmoothingQuality = 'high';
      c.drawImage(l, 0, 0, 256, 187);
      return s.toDataURL('image/webp', 0.86);
    }, id));
  }
  await b.close();
})();
