// Todo lo que se dibuja a mano: colores de los lomos, carátulas para las pelis sin póster y el gato.

/** Número fijo a partir de un texto: la misma peli tiene siempre el mismo aspecto. */
export function semillaDe(texto) {
  let h = 2166136261;
  for (const c of texto) h = Math.imul(h ^ c.codePointAt(0), 16777619);
  h ^= h >>> 15;
  h = Math.imul(h, 0x2c1b3c6d);
  return (h ^ (h >>> 13)) >>> 0;
}

// fondo, letra, detalle
const COLORES_LOMO = [
  ["#a92c3a", "#fff4dc", "#f2c14e"], ["#22457c", "#fff4dc", "#e9774a"], ["#e3a93a", "#2f1a33", "#a92c3a"],
  ["#efe3cb", "#2f1a33", "#a92c3a"], ["#efe3cb", "#2f1a33", "#22457c"], ["#2c6b4f", "#fff4dc", "#f2c14e"],
  ["#d9693f", "#1d1226", "#efe3cb"], ["#54397c", "#fff4dc", "#e58aa0"], ["#1c1830", "#efe3cb", "#d9693f"],
  ["#1c1830", "#8fd6c4", "#a92c3a"], ["#74a9bf", "#1d1226", "#efe3cb"], ["#176468", "#fff4dc", "#e3a93a"],
];
const MODELOS_DE_LOMO = 4;

export function aspectoDelLomo(peli) {
  const s = semillaDe(peli.id + peli.titulo);
  const [fondo, letra, detalle] = COLORES_LOMO[s % COLORES_LOMO.length];
  return { fondo, letra, detalle, modelo: (s >>> 8) % MODELOS_DE_LOMO, alto: (s >>> 16) % 5 };
}

// El gomet de cada género, como los que se pegaban en las cajas
const GOMETS = {
  Acción: "#ff8a1f", Aventura: "#e0b400", Animación: "#ff7ab0", Bélica: "#7d8a4a", "Ciencia ficción": "#2fa8ff",
  Comedia: "#ffe14a", Crimen: "#8a8f9c", Documental: "#c9a27a", Drama: "#b06be0", Familia: "#7fe08a",
  Fantasía: "#5fe0d0", Historia: "#b5794a", Misterio: "#5a6be0", Música: "#ff5fd2", Romance: "#ff4f6d",
  Suspense: "#e8e8e8", Terror: "#d81f2a", Western: "#d98a4a",
};
export const gometDe = (genero) => GOMETS[genero] ?? "#ffffff";

// ---------- Carátulas ----------

const ANCHO = 48;
const ALTO = 72;
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

/** Un lápiz con las cuatro formas que hacen falta, siempre a píxel entero. */
function crearLapiz(ctx) {
  const punto = (x, y, color, w = 1, h = 1) => {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), w, h);
  };
  return {
    punto,
    /** Degradado de dos colores a base de trama */
    trama(arriba, abajo, y0 = 0, y1 = ALTO) {
      for (let y = y0; y < y1; y++) {
        const mezcla = ((y - y0) / (y1 - y0)) * 16;
        for (let x = 0; x < ANCHO; x++) punto(x, y, BAYER[(y % 4) * 4 + (x % 4)] < mezcla ? abajo : arriba);
      }
    },
    circulo(cx, cy, r, color, rx = r) {
      for (let y = -r; y <= r; y++) {
        const w = Math.round(rx * Math.sqrt(1 - (y / (r + 0.3)) ** 2));
        punto(cx - w, cy + y, color, w * 2 + 1);
      }
    },
    /** Un perfil relleno hasta abajo: montes, dunas, olas */
    monte(altura, color) {
      for (let x = 0; x < ANCHO; x++) {
        const y = Math.round(altura(x));
        punto(x, y, color, 1, ALTO - y);
      }
    },
    triangulo(cx, y, alto, color) {
      for (let i = 0; i < alto; i++) punto(cx - i, y + i, color, i * 2 + 1);
    },
    persona(x, y, color, alto = 12) {
      punto(x + 1, y, color, 3, 3);
      punto(x, y + 3, color, 5, alto - 7);
      punto(x + 1, y + alto - 4, color, 1, 4);
      punto(x + 3, y + alto - 4, color, 1, 4);
    },
  };
}

function rayos(l, a, b, cx, cy, n) {
  for (let y = 0; y < ALTO; y++) {
    for (let x = 0; x < ANCHO; x++) {
      const angulo = (Math.atan2(y - cy, x - cx) / Math.PI + 1) * n;
      l.punto(x, y, Math.floor(angulo) % 2 ? a : b);
    }
  }
}

function estrellas(l, azar, n, hasta = ALTO) {
  for (let i = 0; i < n; i++) l.punto(azar() * ANCHO, azar() * hasta, "#ffffff");
}

function edificios(l, azar, color, ventana, base) {
  for (let x = -2; x < ANCHO; ) {
    const w = 6 + Math.floor(azar() * 6);
    const y = base - Math.floor(azar() * 20);
    l.punto(x, y, color, w, ALTO - y);
    for (let vy = y + 2; vy < base + 8; vy += 3) {
      for (let vx = x + 1; vx < x + w - 1; vx += 2) if (azar() < 0.3) l.punto(vx, vy, ventana);
    }
    x += w + 1;
  }
}

const ESCENAS = {
  casa(l, azar, [a, b, luz]) {
    l.trama(a, b);
    l.circulo(33, 30, 11, luz);
    l.monte((x) => 60 - 9 * Math.sin((x / ANCHO) * Math.PI), "#120a18");
    l.punto(15, 38, "#120a18", 14, 18);
    l.triangulo(22, 30, 9, "#120a18");
    l.punto(27, 29, "#120a18", 3, 9);
    l.punto(18, 42, luz, 2, 4);
    l.punto(24, 42, luz, 2, 4);
    for (const [x, y] of [[8, 24], [13, 29], [39, 44]]) {
      l.punto(x - 2, y - 1, "#120a18"); l.punto(x - 1, y, "#120a18", 3); l.punto(x + 2, y - 1, "#120a18");
    }
  },
  planeta(l, azar, [a, b, luz]) {
    l.trama(a, b);
    estrellas(l, azar, 45);
    l.circulo(27, 34, 12, luz);
    l.circulo(24, 31, 7, "#ffffff55");
    for (let i = -20; i <= 20; i++) l.punto(27 + i, 34 - i * 0.35 + (Math.abs(i) < 12 ? 3 : 0), "#ffffff");
    l.monte((x) => 62 + 2 * Math.sin(x / 3), "#160f2b");
    l.persona(9, 51, "#160f2b");
    l.punto(10, 52, luz, 3);
  },
  desierto(l, azar, [a, b, luz]) {
    l.trama(a, b);
    l.circulo(24, 40, 13, luz);
    for (let y = 40; y < 54; y += 3) l.punto(10, y, b, 29);
    l.punto(0, 46, "#7a2f2a", 10, 26);
    l.punto(37, 42, "#7a2f2a", 11, 30);
    l.monte((x) => 58 + 2 * Math.sin(x / 7), "#3a1420");
    l.punto(14, 45, "#3a1420", 3, 16);
    l.punto(10, 49, "#3a1420", 2, 5); l.punto(10, 53, "#3a1420", 5, 2);
    l.punto(19, 47, "#3a1420", 2, 5); l.punto(16, 51, "#3a1420", 5, 2);
  },
  cumbres(l, azar, [a, b, luz]) {
    l.trama(a, b);
    l.circulo(12, 28, 6, luz);
    for (const [x, y, c] of [[32, 28, "#3f6f7a"], [12, 38, "#2c5360"], [40, 42, "#2c5360"]]) {
      l.triangulo(x, y, 40, c);
      l.triangulo(x, y, 5, "#ffffff");
    }
    l.monte((x) => 60 + 3 * Math.sin(x / 5), "#143036");
    l.persona(21, 48, "#143036");
    l.punto(27, 46, "#143036", 1, 14);
  },
  castillo(l, azar, [a, b, luz]) {
    l.trama(a, b);
    estrellas(l, azar, 14, 40);
    l.circulo(37, 25, 5, luz);
    const c = "#2a1846";
    l.monte((x) => 60 - 6 * Math.sin((x / ANCHO) * Math.PI), c);
    for (const [x, y] of [[13, 40], [22, 32], [32, 42]]) {
      l.punto(x - 3, y, c, 7, 26);
      l.triangulo(x, y - 6, 6, c);
      l.punto(x, y - 9, luz, 3, 2);
      l.punto(x, y - 9, c, 1, 4);
      l.punto(x, y + 4, luz, 1, 3);
    }
    l.punto(11, 48, c, 24, 14);
  },
  risa(l, azar, [a, b, luz]) {
    rayos(l, a, b, 24, 42, 9);
    l.circulo(24, 42, 14, luz);
    l.punto(18, 37, "#2b1830", 3, 4); l.punto(28, 37, "#2b1830", 3, 4);
    l.punto(16, 45, "#2b1830", 17, 2); l.punto(18, 47, "#c0303c", 13, 3); l.punto(20, 50, "#c0303c", 9, 2);
    l.punto(12, 29, "#2b1830", 25, 3); l.punto(16, 20, "#2b1830", 17, 9); l.punto(16, 26, b, 17, 2);
  },
  farola(l, azar, [a, b, luz]) {
    l.trama(a, b);
    for (let y = 0; y < 34; y++) for (let x = -y / 2.4; x < y / 2.4; x++) if ((x + y) % 2 < 1) l.punto(33 + x, 28 + y, luz);
    l.monte(() => 61, "#1d1426");
    l.punto(33, 26, "#1d1426", 2, 36); l.punto(29, 24, "#1d1426", 10, 3); l.punto(31, 27, luz, 6, 2);
    l.punto(9, 53, "#1d1426", 17, 2); l.punto(9, 48, "#1d1426", 17, 2); l.punto(11, 53, "#1d1426", 2, 8); l.punto(22, 53, "#1d1426", 2, 8);
    l.persona(14, 42, "#1d1426");
    for (let i = 0; i < 9; i++) l.punto(azar() * ANCHO, 22 + azar() * 36, luz, 2);
  },
  ciudad(l, azar, [a, b, luz]) {
    l.trama(a, b);
    edificios(l, azar, "#241b38", luz, 50);
    l.monte(() => 60, "#0f0b18");
    for (let i = 0; i < 14; i++) l.punto(24 - i * 0.8, 60 + i, luz, Math.round(5 + i * 1.6));
    l.persona(24, 46, "#0f0b18", 15);
    l.punto(22, 47, "#0f0b18", 9); l.punto(24, 44, "#0f0b18", 5, 3);
  },
  ocaso(l, azar, [a, b, luz]) {
    l.trama(a, b, 0, 50);
    l.circulo(24, 44, 12, luz);
    l.punto(0, 50, "#4a2a63", ANCHO, 22);
    for (let y = 51; y < 62; y += 2) l.punto(24 - (62 - y), y, luz, (62 - y) * 2);
    l.monte((x) => 63 + Math.sin(x / 4), "#24122f");
    l.persona(17, 52, "#24122f"); l.persona(25, 52, "#24122f");
    l.punto(21, 57, "#24122f", 5);
    l.punto(34, 27, "#ff4f6d", 3, 3); l.punto(38, 27, "#ff4f6d", 3, 3); l.punto(34, 29, "#ff4f6d", 7, 2); l.punto(35, 31, "#ff4f6d", 5); l.punto(36, 32, "#ff4f6d", 3); l.punto(37, 33, "#ff4f6d");
    for (let i = 0; i < 22; i++) l.punto(37 - i * 0.4, 34 + i, "#24122f");
  },
  golpe(l, azar, [a, b, luz]) {
    rayos(l, a, b, 24, 40, 14);
    for (let i = 0; i < 26; i++) {
      const t = (i / 26) * Math.PI * 2;
      const r = 12 + (i % 2) * 8;
      for (let k = 0; k < r; k++) l.punto(24 + Math.cos(t) * k, 40 + Math.sin(t) * k, luz, 3, 3);
    }
    l.circulo(24, 40, 8, "#ffffff");
    edificios(l, azar, "#1d1426", luz, 66);
    l.persona(21, 48, "#1d1426", 18);
    l.punto(17, 51, "#1d1426", 13, 2);
  },
  colinas(l, azar, [a, b, luz]) {
    l.trama(a, b);
    ["#ff5d6d", "#ffb03d", "#fff07a", "#6fd68a", "#5aa8ff"].forEach((c, i) => l.circulo(24, 60, 30 - i * 2, c));
    l.circulo(24, 60, 20, b);
    for (const [x, y] of [[10, 27], [37, 32]]) { l.circulo(x, y, 3, "#ffffff", 6); l.circulo(x + 1, y - 3, 3, "#ffffff"); }
    l.monte((x) => 58 - 6 * Math.sin(x / 9), "#3fa35a");
    l.monte((x) => 63 - 4 * Math.cos(x / 8), "#28704a");
    l.punto(9, 54, "#ffffff", 9, 9); l.triangulo(13, 48, 7, "#c0303c"); l.punto(12, 58, luz, 3, 5);
  },
  focos(l, azar, [a, b, luz]) {
    l.trama(a, b);
    for (const [x, dir] of [[8, 0.45], [40, -0.5]]) {
      for (let y = 0; y < 50; y++) for (let w = 0; w < 2 + y * 0.28; w++) if ((w + y) % 2) l.punto(x + dir * y + w - y * 0.14, 60 - y, luz);
    }
    for (const [x, y] of [[14, 30], [30, 25], [24, 38]]) { l.punto(x, y, "#141a1c", 9, 2); l.punto(x + 4, y - 3, "#141a1c", 2, 8); l.punto(x + 8, y - 1, "#141a1c", 1, 2); }
    l.monte((x) => 61 + 2 * Math.sin(x * 1.7), "#141a1c");
  },
  bobina(l, azar, [a, b, luz]) {
    rayos(l, a, b, 24, 42, 6);
    l.circulo(24, 42, 18, "#2b1830");
    l.circulo(24, 42, 15, luz);
    for (let i = 0; i < 5; i++) l.circulo(24 + Math.cos(i * 1.257 - 1.57) * 9, 42 + Math.sin(i * 1.257 - 1.57) * 9, 3, "#2b1830");
    l.circulo(24, 42, 2, "#2b1830");
  },
};

const NOCHE = [["#1a1440", "#6a2f6e", "#f7e59a"], ["#0e2a3a", "#2f7a78", "#f2f0c0"], ["#2a0f1e", "#a02c3a", "#ffd07a"]];
const TARDE = [["#ff9a4a", "#ffe08a", "#fff6cf"], ["#e0567a", "#ffb87a", "#ffe9a0"], ["#6a4aa8", "#f08aa0", "#ffd98a"]];
const VIVOS = [["#ffd23d", "#ff9d2e", "#fff3b0"], ["#5fd0c0", "#2fa8a8", "#ffe14a"], ["#ff8fb0", "#f0608a", "#fff07a"], ["#8ac4ff", "#5a96e8", "#ffe14a"]];

const PORTADA_DE = {
  Terror: ["casa", NOCHE], "Ciencia ficción": ["planeta", NOCHE], Western: ["desierto", TARDE], Aventura: ["cumbres", TARDE],
  Fantasía: ["castillo", TARDE], Comedia: ["risa", VIVOS], Drama: ["farola", NOCHE], Crimen: ["ciudad", NOCHE],
  Suspense: ["ciudad", NOCHE], Misterio: ["ciudad", NOCHE], Romance: ["ocaso", TARDE], Acción: ["golpe", VIVOS],
  Animación: ["colinas", VIVOS], Familia: ["colinas", VIVOS], Bélica: ["focos", NOCHE], Historia: ["focos", NOCHE],
};

/** Carátula inventada para las pelis sin póster: una escena según el género. */
export function dibujarCaratula(peli) {
  const lienzo = document.createElement("canvas");
  lienzo.width = ANCHO;
  lienzo.height = ALTO;
  lienzo.setAttribute("aria-hidden", "true");
  let s = semillaDe(peli.id + peli.titulo);
  // Si no se sabe el género, le toca una escena cualquiera, pero siempre la misma.
  const todas = Object.values(PORTADA_DE);
  const [escena, paletas] = PORTADA_DE[peli.generos?.[0]] ?? (peli.generos ? ["bobina", VIVOS] : todas[(s >>> 4) % todas.length]);
  const paleta = paletas[s % paletas.length];
  const azar = () => (s = (Math.imul(s, 1103515245) + 12345) >>> 0) / 4294967296;
  ESCENAS[escena](crearLapiz(lienzo.getContext("2d")), azar, paleta);
  return lienzo;
}

/** El gato del videoclub, dormido en el hueco de la última balda. */
export function dibujarGato() {
  const mapa = [
    "......................o...o...",
    ".....................ooo.ooo..",
    "........oooooooo.....oooooooo.",
    "......ooooOooOooooo.oooooooooo",
    "....oooooOooOooOoooooooooooooo",
    "...ooooooOooOooOoooooo--ooo--o",
    "..oooooooooooooooooooooooppooo",
    "..oooooooooooooooooooowwwwwwoo",
    ".oooooooooooooooooooooowwwwoo.",
    ".ooooooooooooooooooooooooooo..",
    ".OoooooooooooooooowwwwowwwwO..",
    "OOoOooOooOooOooOoowwwwowwwwOO.",
    ".OOOOOOOOOOOOOOOOOOOOOOOOOO...",
  ];
  const colores = { o: "#ee8344", O: "#b8552a", "-": "#3b1f3a", p: "#ff5d8f", w: "#f6f0e4" };
  const lienzo = document.createElement("canvas");
  lienzo.width = mapa[0].length;
  lienzo.height = mapa.length;
  const ctx = lienzo.getContext("2d");
  mapa.forEach((fila, y) => [...fila].forEach((c, x) => {
    if (!colores[c]) return;
    ctx.fillStyle = colores[c];
    ctx.fillRect(x, y, 1, 1);
  }));
  return lienzo;
}
