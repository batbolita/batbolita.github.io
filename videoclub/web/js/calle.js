// La calle: el bajo donde está el videoclub, la noche, la acera mojada y la lluvia.
// La página coloca el rótulo, el escaparate, la puerta y la pizarra; aquí se dibuja el edificio a su alrededor.

const P = 3; // píxeles de pantalla por cada píxel dibujado
const FOTOGRAMAS = 18; // por segundo: suficiente para la lluvia y con aire de máquina antigua
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

const C = {
  noche: "#18213c", noche2: "#26365c", noche3: "#46547f", bruma: "#7f7696",
  bloque: "#141b33", bloqueCerca: "#1c2544", ventana: "#ffd277",
  ladrillo: "#8f4c3e", ladrilloLuz: "#a55c49", ladrilloSombra: "#6e3733",
  cemento: "#aaa6a8", cementoSombra: "#77747f", azulejo: "#1d5a50", azulejoLuz: "#2f7a69", azulejoSombra: "#143f3b",
  toldo: "#2c7358", toldoLuz: "#3f9470", persiana: "#d8cfc0", persianaSombra: "#a99f98",
  hierro: "#1a1626", tinta: "#1d1226", aluminio: "#c3c9d4", aluminioSombra: "#838b9e",
  luz: "#ffe79a", ambar: "#ffcb6b", brasa: "#e9954f", rotulo: "#f4f14e",
  acera: "#4a5270", aceraLuz: "#626b8c", junta: "#363d59", tierra: "#4b2f33", tierraLuz: "#6a443f",
  butano: "#ff8a2b", geranio: "#e8395a", hoja: "#3f8a4d", neon: "#ff5a4f", lluvia: "#b8cdf0",
};

const $ = (id) => document.getElementById(id);

export function montarCalle() {
  const calle = $("calle");
  const fondo = $("fachada").getContext("2d");
  const capa = $("lluvia").getContext("2d");
  let medidas = null;

  function dibujar() {
    medidas = medir(calle);
    for (const ctx of [fondo, capa]) {
      ctx.canvas.width = medidas.W;
      ctx.canvas.height = medidas.H;
      ctx.canvas.style.width = `${medidas.W * P}px`;
      ctx.canvas.style.height = `${medidas.H * P}px`;
    }
    dibujarFachada(crearPincel(fondo), medidas);
    lluvia.preparar(medidas);
  }

  const lluvia = crearLluvia(capa);
  new ResizeObserver(dibujar).observe(calle);
  document.fonts?.ready.then(dibujar);
  // Si la calle no se ve, no llueve: así no gasta batería.
  new IntersectionObserver(([e]) => lluvia.mirar(e.isIntersecting)).observe(calle);
  return { redibujar: dibujar, llover: lluvia.poner };
}

/** Lee dónde ha quedado cada pieza de la página, en píxeles de dibujo. */
function medir(calle) {
  const base = calle.getBoundingClientRect();
  const caja = (el) => {
    const r = el.getBoundingClientRect();
    const x = Math.round((r.left - base.left) / P);
    const y = Math.round((r.top - base.top) / P);
    return { x, y, w: Math.round(r.width / P), h: Math.round(r.height / P), get x2() { return x + this.w; }, get y2() { return y + this.h; } };
  };
  const W = Math.ceil(base.width / P);
  const escaparate = caja($("vitrina"));
  const puerta = caja(calle.querySelector(".puerta"));
  const pizarra = caja(calle.querySelector(".pizarra"));
  const rotulo = caja(calle.querySelector(".rotulo"));
  const conCalle = pizarra.x > rotulo.x2; // en pantallas anchas, el edificio hace esquina
  return {
    W, H: Math.ceil(base.height / P), escaparate, puerta, pizarra, conCalle,
    esquina: conCalle ? puerta.x2 + 10 : W,
    rotulo,
    acera: caja(calle.querySelector(".acera")),
    corte: caja(calle.querySelector(".corte")),
    huecos: [...calle.querySelectorAll("#favoritas button, #tele button")].map(caja),
  };
}

function crearPincel(ctx) {
  const rect = (x, y, w, h, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  };
  return {
    rect,
    /** Rellena con trama: `densidad(x, y)` va de 0 (nada) a 1 (todo). */
    trama(x, y, w, h, color, densidad) {
      ctx.fillStyle = color;
      for (let j = Math.max(0, y); j < y + h; j++) {
        for (let i = Math.max(0, x); i < x + w; i++) {
          if (BAYER[(j % 4) * 4 + (i % 4)] < densidad(i, j) * 16) ctx.fillRect(i, j, 1, 1);
        }
      }
    },
  };
}

/** Azar con semilla: el edificio es siempre el mismo. */
function crearAzar(s = 7) {
  return () => (s = (Math.imul(s, 1103515245) + 12345) >>> 0) / 4294967296;
}

function dibujarFachada(p, m) {
  const azar = crearAzar();
  dibujarNoche(p, m, azar);
  dibujarLadrillo(p, m, azar);
  dibujarPrimerPiso(p, m);
  dibujarBajo(p, m);
  dibujarEscaparate(p, m);
  dibujarPuerta(p, m);
  if (m.conCalle) dibujarFarola(p, m);
  dibujarAcera(p, m, azar);
  dibujarCorte(p, m, azar);
}

function dibujarNoche(p, { W, acera }, azar) {
  const alto = acera.y;
  p.rect(0, 0, W, alto, C.noche);
  p.trama(0, 0, W, alto, C.noche2, (x, y) => (y / alto) * 2);
  p.trama(0, alto * 0.4 | 0, W, alto, C.noche3, (x, y) => ((y / alto) - 0.4) * 1.7);
  p.trama(0, alto * 0.7 | 0, W, alto, C.bruma, (x, y) => ((y / alto) - 0.72) * 2);
  // Dos filas de bloques a lo lejos, con alguna luz encendida
  for (const [color, base, luces] of [[C.bloqueCerca, 0.52, 0.12], [C.bloque, 0.3, 0.2]]) {
    for (let x = W; x > -30;) {
      const w = 20 + Math.floor(azar() * 22);
      const h = Math.floor(alto * (1 - base) * (0.62 + azar() * 0.38));
      x -= w;
      if (color === C.bloque && azar() < 0.45) continue;
      p.rect(x, alto - h, w, h, color);
      p.rect(x + 4, alto - h - 7, 1, 7, color);
      p.rect(x + 2, alto - h - 6, 5, 1, color);
      for (let y = alto - h + 5; y < alto - 8; y += 7) {
        for (let v = x + 3; v < x + w - 3; v += 6) if (azar() < luces) p.rect(v, y, 3, 3, C.ventana);
      }
    }
  }
}

function dibujarLadrillo(p, { esquina, acera, rotulo }, azar) {
  p.rect(0, 0, esquina, acera.y, C.ladrillo);
  for (let y = 0; y < acera.y; y += 4) {
    p.rect(0, y + 3, esquina, 1, C.ladrilloSombra);
    for (let x = (y / 4) % 2 ? 0 : -5; x < esquina; x += 10) {
      const tono = azar();
      if (tono < 0.16) p.rect(Math.max(0, x), y, Math.min(9, esquina - x), 3, C.ladrilloLuz);
      else if (tono > 0.9) p.rect(Math.max(0, x), y, Math.min(9, esquina - x), 3, C.ladrilloSombra);
      p.rect(x + 9, y, x + 9 < esquina ? 1 : 0, 3, C.ladrilloSombra);
    }
  }
  // Arriba llega menos luz
  p.trama(0, 0, esquina, rotulo.y, C.tinta, (x, y) => 0.3 - (y / rotulo.y) * 0.4);
}

/** Balcones con toldo verde, persianas a medio bajar, la bombona y el aire acondicionado. */
function dibujarPrimerPiso(p, { esquina, rotulo }) {
  const suelo = rotulo.y - 9;
  p.rect(0, suelo, esquina, 5, C.cemento);
  p.rect(0, suelo + 4, esquina, 1, C.cementoSombra);
  const modulo = 88;
  const n = Math.max(1, Math.floor((esquina - 10) / modulo));
  const margen = Math.floor((esquina - n * modulo) / 2);
  for (let i = 0; i < n; i++) {
    const x = margen + i * modulo;
    if (i % 2 === 0) dibujarBalcon(p, x + 14, suelo, i % 4 === 0);
    else dibujarVentana(p, x + 24, suelo);
  }
}

function dibujarBalcon(p, x, suelo, conToldo) {
  const w = 60;
  const arriba = Math.max(-20, suelo - 58);
  p.rect(x + 10, arriba, 40, suelo - arriba, C.tinta);
  p.rect(x + 12, arriba, 36, suelo - arriba, C.ambar);
  p.trama(x + 12, arriba, 36, suelo - arriba, C.luz, () => 0.4);
  p.rect(x + 29, arriba, 2, suelo - arriba, C.tinta);
  // Alguien ha dejado una lámpara junto a la ventana
  p.rect(x + 35, suelo - 24, 9, 5, C.brasa); p.rect(x + 39, suelo - 19, 1, 19, C.brasa);
  for (let y = arriba; y < suelo - 34; y += 3) { p.rect(x + 12, y, 36, 2, C.persiana); p.rect(x + 12, y + 2, 36, 1, C.persianaSombra); }
  if (conToldo) {
    for (let y = 0; y < 26; y++) {
      const abre = Math.floor(y / 5);
      p.rect(x + 4 - abre, arriba + y, w - 8 + abre * 2, 1, C.toldo);
      for (let s = x + 8; s < x + w - 6; s += 12) p.rect(s, arriba + y, 5, 1, C.toldoLuz);
    }
    for (let s = x - 1; s < x + w + 1; s += 6) p.rect(s, arriba + 26, 4, 3, C.toldo);
  }
  // Barandilla
  p.rect(x, suelo - 21, w, 2, C.hierro);
  for (let b = x; b < x + w; b += 4) p.rect(b, suelo - 21, 1, 21, C.hierro);
  // La bombona de butano y los geranios
  if (conToldo) {
    p.rect(x + 5, suelo - 14, 9, 14, C.butano); p.rect(x + 6, suelo - 16, 7, 2, C.butano);
    p.rect(x + 8, suelo - 18, 3, 2, C.cementoSombra); p.rect(x + 5, suelo - 9, 9, 1, C.tinta); p.rect(x + 6, suelo - 14, 1, 12, "#ffb36b");
  }
  for (const g of conToldo ? [34, 45] : [6, 17, 28]) {
    p.rect(x + g, suelo - 25, 9, 5, C.brasa); p.rect(x + g, suelo - 26, 9, 1, C.ladrilloLuz);
    p.rect(x + g - 1, suelo - 30, 11, 4, C.hoja);
    for (const [fx, fy] of [[0, -32], [4, -33], [8, -31], [2, -29], [6, -30]]) p.rect(x + g + fx, suelo + fy, 2, 2, C.geranio);
  }
}

function dibujarVentana(p, x, suelo) {
  const y = suelo - 52;
  p.rect(x - 2, y - 20, 34, 58, C.cemento);
  p.rect(x, y - 20, 30, 55, C.tinta);
  p.rect(x + 1, y - 20, 28, 54, C.noche2);
  // Persiana echada casi del todo, con la luz por las rendijas
  for (let i = -18; i < 27; i += 3) { p.rect(x + 1, y + i, 28, 2, C.persiana); p.rect(x + 1, y + i + 2, 28, 1, C.brasa); }
  p.rect(x + 1, y + 28, 28, 6, C.ambar);
  p.rect(x - 4, y + 36, 38, 3, C.cemento); p.rect(x - 4, y + 39, 38, 1, C.ladrilloSombra);
  // Aire acondicionado
  p.rect(x + 40, suelo - 28, 22, 15, C.persiana); p.rect(x + 40, suelo - 14, 22, 1, C.persianaSombra);
  p.rect(x + 43, suelo - 26, 11, 11, C.cementoSombra); p.rect(x + 45, suelo - 24, 7, 7, C.tinta); p.rect(x + 48, suelo - 24, 1, 7, C.cementoSombra); p.rect(x + 45, suelo - 21, 7, 1, C.cementoSombra);
  p.rect(x + 41, suelo - 13, 2, 4, C.hierro); p.rect(x + 59, suelo - 13, 2, 4, C.hierro);
}

/** El bajo va forrado de azulejo verde, como tantos locales de los setenta. */
function dibujarBajo(p, { esquina, acera, rotulo, escaparate }) {
  const y0 = rotulo.y2 - 6;
  p.rect(0, y0, esquina, acera.y - y0, C.azulejo);
  for (let y = y0; y < acera.y; y += 8) {
    p.rect(0, y, esquina, 1, C.azulejoSombra);
    for (let x = 0; x < esquina; x += 8) {
      p.rect(x, y, 1, 8, C.azulejoSombra);
      p.rect(x + 2, y + 2, Math.min(2, esquina - x), 1, C.azulejoLuz);
    }
  }
  p.rect(0, acera.y - 5, esquina, 5, C.cementoSombra);
  p.rect(0, acera.y - 5, esquina, 1, C.cemento);
  // El rótulo ilumina la pared de arriba y de abajo
  const cx = rotulo.x + rotulo.w / 2;
  const brillo = (x, y) => {
    const dx = Math.max(0, Math.abs(x - cx) - rotulo.w / 2);
    const dy = y < rotulo.y ? rotulo.y - y : Math.max(0, y - rotulo.y2);
    return 0.32 - Math.hypot(dx, dy) / 48;
  };
  p.trama(Math.max(0, rotulo.x - 18), rotulo.y - 5, Math.min(esquina, rotulo.x2 + 18) - Math.max(0, rotulo.x - 18), rotulo.h + 24, C.rotulo, brillo);
  p.rect(escaparate.x - 3, escaparate.y2, escaparate.w + 6, 4, C.cemento);
}

function dibujarMarco(p, { x, y, w, h }) {
  p.rect(x - 4, y - 4, w + 8, h + 8, C.tinta);
  p.rect(x - 3, y - 3, w + 6, h + 6, C.aluminio);
  p.rect(x - 3, y + h + 2, w + 6, 1, C.aluminioSombra);
  p.rect(x + w + 2, y - 3, 1, h + 6, C.aluminioSombra);
  p.rect(x - 1, y - 1, w + 2, h + 2, C.tinta);
}

function dibujarEscaparate(p, { escaparate: e, huecos }) {
  dibujarMarco(p, e);
  p.rect(e.x, e.y, e.w, e.h, C.brasa);
  p.trama(e.x, e.y, e.w, e.h, C.ambar, (x, y) => 1.5 - ((y - e.y) / e.h) * 1.7);
  p.trama(e.x, e.y, e.w, e.h, C.luz, (x, y) => 0.75 - ((y - e.y) / e.h) * 1.6);
  if (!huecos.length) return;
  // La repisa donde se apoyan las cajas, y la sombra que dejan detrás
  const base = Math.max(...huecos.map((h) => h.y2));
  p.rect(e.x, base, e.w, e.y2 - base, C.tierraLuz);
  p.rect(e.x, base, e.w, 1, C.luz);
  p.rect(e.x, base + 1, e.w, 1, C.brasa);
  for (const h of huecos) p.trama(h.x2, h.y + 4, 4, h.h - 4, C.tierraLuz, () => 0.55);
}

function dibujarPuerta(p, { puerta: d, acera }) {
  dibujarMarco(p, { ...d, h: acera.y - d.y - 1 });
  const h = acera.y - d.y;
  p.rect(d.x, d.y, d.w, h, C.tierra);
  // Al otro lado del cristal, la escalera que baja al sótano
  const arranque = d.y + Math.floor(h * 0.42);
  p.trama(d.x, d.y, d.w, arranque - d.y, C.brasa, (x, y) => 0.3 + ((y - d.y) / (arranque - d.y)) * 0.6);
  for (let i = 0; arranque + i * 6 < acera.y; i++) {
    const y = arranque + i * 6;
    const mete = Math.max(0, 12 - i * 2);
    p.rect(d.x + mete, y, d.w - mete * 2, 2, i < 5 ? C.ambar : C.brasa);
    p.rect(d.x + mete, y + 2, d.w - mete * 2, 4, i < 5 ? C.brasa : C.tierraLuz);
  }
  p.rect(d.x + d.w - 7, d.y + h * 0.4, 2, 18, C.aluminio);
  p.rect(d.x, acera.y - 4, d.w, 4, C.aluminioSombra);
}

function dibujarFarola(p, { W, acera, esquina, pizarra }) {
  const x = Math.min(W - 16, pizarra.x2 + 8);
  const alto = Math.max(12, acera.y - 176);
  p.trama(x - 58, alto + 6, 96, acera.y - alto - 6, C.luz, (i, j) => {
    const baja = (j - alto) / (acera.y - alto);
    return Math.abs(i - (x - 12)) < 7 + baja * 38 ? 0.2 - baja * 0.14 : 0;
  });
  p.rect(x, alto, 3, acera.y - alto + 4, C.hierro);
  p.rect(x - 2, acera.y - 16, 7, 20, C.hierro);
  p.rect(x - 16, alto, 18, 2, C.hierro);
  p.rect(x - 19, alto + 2, 14, 3, C.hierro);
  p.rect(x - 18, alto + 5, 12, 2, C.luz);
  // La bajante de la esquina
  p.rect(esquina - 4, 0, 3, acera.y - 5, C.cementoSombra);
  p.rect(esquina - 4, 0, 1, acera.y - 5, C.cemento);
  for (let y = 20; y < acera.y; y += 48) p.rect(esquina - 5, y, 5, 2, C.hierro);
}

/** Acera de baldosa mojada: cada luz deja su reflejo en vertical. */
function dibujarAcera(p, m, azar) {
  const { W, acera: a, rotulo, escaparate, puerta } = m;
  p.rect(0, a.y, W, a.h, C.acera);
  p.rect(0, a.y, W, 1, C.aceraLuz);
  for (let y = 0, i = 0; y < a.h; i++) {
    const h = 3 + i * 2;
    p.rect(0, a.y + y + h, W, 1, C.junta);
    for (let x = (i % 2) * (6 + i * 2); x < W; x += 12 + i * 4) p.rect(x, a.y + y, 1, h, C.junta);
    y += h + 1;
  }
  const reflejo = (x0, x1, color, fuerza) => {
    for (let x = Math.max(0, x0); x < Math.min(W, x1); x++) {
      const largo = a.h * (0.45 + azar() * 0.55);
      const tono = fuerza * (0.5 + azar() * 0.7);
      p.trama(x, a.y + 1, 1, a.h - 2, color, (i, j) => (j - a.y < largo ? tono * (1 - (j - a.y) / (a.h * 1.3)) : 0));
    }
  };
  reflejo(escaparate.x, escaparate.x2, C.ambar, 0.75);
  reflejo(puerta.x, puerta.x2, C.brasa, 0.8);
  reflejo(rotulo.x + 8, rotulo.x2 - 8, C.rotulo, 0.2);
  if (m.conCalle) reflejo(m.pizarra.x2 - 32, m.pizarra.x2 + 22, C.luz, 0.4);
}

/** Debajo de la acera se ve el corte del suelo: bordillo, tierra, una tubería y el techo del sótano. */
function dibujarCorte(p, { W, corte: c }, azar) {
  p.rect(0, c.y, W, c.h, C.tierra);
  p.trama(0, c.y, W, c.h, C.tinta, (x, y) => ((y - c.y) / c.h) * 0.5);
  for (let i = 0; i < W / 7; i++) p.rect(azar() * W, c.y + 5 + azar() * (c.h - 10), 1 + azar() * 4, 1 + azar() * 2, azar() < 0.5 ? C.tierraLuz : C.cementoSombra);
  p.rect(0, c.y, W, 3, C.cemento); p.rect(0, c.y + 3, W, 1, C.cementoSombra);
  p.rect(0, c.y2 - 4, W, 4, C.cementoSombra); p.rect(0, c.y2 - 4, W, 1, C.cemento);
}

// ---------- Lluvia ----------

function crearLluvia(ctx) {
  let m = null;
  let gotas = [];
  let enCristal = [];
  let salpicaduras = [];
  let llueve = false;
  let seVe = true;
  let reloj = 0;
  let ultima = 0;

  const nueva = (g = {}) => Object.assign(g, {
    x: Math.random() * (m.W + 40), y: -Math.random() * m.H, largo: 4 + Math.random() * 6, v: 9 + Math.random() * 6,
    suelo: m.acera.y + 2 + Math.random() * (m.acera.h - 4),
  });
  const nuevaEnCristal = (g = {}) => Object.assign(g, {
    x: m.escaparate.x + Math.floor(Math.random() * m.escaparate.w), y: m.escaparate.y + Math.random() * m.escaparate.h * 0.6, v: 0.2 + Math.random() * 0.6,
  });
  // Lo que hay que leer queda a cubierto.
  const aCubierto = (x, y) => [m.rotulo, m.escaparate, m.puerta, m.pizarra].some((r) => x >= r.x - 2 && x <= r.x2 + 1 && y >= r.y - 2 && y <= r.y2);

  function pintar() {
    ctx.clearRect(0, 0, m.W, m.H);
    ctx.fillStyle = C.lluvia;
    ctx.globalAlpha = 0.5;
    for (const g of gotas) {
      for (let i = 0; i < g.largo; i++) {
        const x = Math.round(g.x - (g.y - i) * 0.18);
        const y = Math.round(g.y - i);
        if (y < g.suelo && !aCubierto(x, y)) ctx.fillRect(x, y, 1, 1);
      }
    }
    ctx.globalAlpha = 0.8;
    for (const s of salpicaduras) {
      if (s.edad < 1) ctx.fillRect(s.x, s.y - 1, 1, 1);
      else { ctx.fillRect(s.x - 2, s.y - 1, 1, 1); ctx.fillRect(s.x + 2, s.y - 1, 1, 1); ctx.fillRect(s.x - 1, s.y, 3, 1); }
    }
    ctx.globalAlpha = 0.65;
    ctx.fillStyle = "#ffffff";
    for (const g of enCristal) ctx.fillRect(g.x, Math.round(g.y), 1, 2);
    ctx.globalAlpha = 1;
  }

  function avanzar() {
    salpicaduras = salpicaduras.filter((s) => ++s.edad < 4);
    for (const g of gotas) {
      g.y += g.v;
      if (g.y < g.suelo) continue;
      const x = Math.round(g.x - g.suelo * 0.18);
      if (!aCubierto(x, g.suelo)) salpicaduras.push({ x, y: Math.round(g.suelo), edad: 0 });
      nueva(g);
    }
    for (const g of enCristal) {
      if (Math.random() < 0.35) g.y += g.v * 3;
      if (g.y > m.escaparate.y2 - 3) { nuevaEnCristal(g); g.y = m.escaparate.y; }
    }
  }

  function tic(ahora) {
    reloj = requestAnimationFrame(tic);
    if (ahora - ultima < 1000 / FOTOGRAMAS) return;
    ultima = ahora;
    avanzar();
    pintar();
  }
  function arrancarOParar() {
    cancelAnimationFrame(reloj);
    if (llueve && seVe && m) reloj = requestAnimationFrame(tic);
    else if (!llueve && m) ctx.clearRect(0, 0, m.W, m.H);
  }

  return {
    preparar(medidas) {
      m = medidas;
      gotas = Array.from({ length: Math.min(420, Math.round((m.W * m.H) / 420)) }, () => {
        const g = nueva();
        g.y = Math.random() * m.H;
        return g;
      });
      enCristal = Array.from({ length: Math.round(m.escaparate.w / 12) }, () => nuevaEnCristal());
      salpicaduras = [];
      arrancarOParar();
    },
    mirar(visible) { seVe = visible; arrancarOParar(); },
    poner(si) { llueve = si; arrancarOParar(); },
  };
}
