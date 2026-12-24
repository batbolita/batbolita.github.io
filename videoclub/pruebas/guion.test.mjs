import test from "node:test";
import assert from "node:assert/strict";
import { deflateRawSync } from "node:zlib";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { leerCsv } from "../guion/csv.mjs";
import { convertir, escribirJson, ponerFicha } from "../guion/convertir.mjs";
import { leerRss, anadirEntradas } from "../guion/rss.mjs";

// --- Una exportación de mentira, con las mismas columnas que la de Letterboxd ---

const EXPORTACION = {
  "profile.csv":
    "Date Joined,Username,Given Name,Family Name,Email Address,Location,Website,Bio,Pronoun,Favorite Films\n" +
    '2020-01-01,alguien,Nombre,Apellido,correo@example.com,Aquí,,,They,"https://boxd.it/aaa, https://boxd.it/ccc"\n',
  "watched.csv":
    "Date,Name,Year,Letterboxd URI\n" +
    "2021-01-01,Jaws,1975,https://boxd.it/aaa\n" +
    '2021-01-02,"Good, the Bad and the ""Ugly"", The",1966,https://boxd.it/bbb\n' +
    "2021-01-03,Volver,2006,https://boxd.it/ccc\n" +
    "2021-01-04,Una rara,2010,https://boxd.it/ddd\n" +
    "2021-01-05,Miniserie,2015,https://boxd.it/eee\n",
  "ratings.csv":
    "Date,Name,Year,Letterboxd URI,Rating\n" +
    "2021-01-01,Jaws,1975,https://boxd.it/aaa,4.5\n" +
    "2021-01-03,Volver,2006,https://boxd.it/ccc,4\n",
  "diary.csv":
    "Date,Name,Year,Letterboxd URI,Rating,Rewatch,Tags,Watched Date\n" +
    "2023-08-02,Jaws,1975,https://boxd.it/entrada2,4.5,Yes,verano,2023-08-01\n" +
    "2021-01-01,Jaws,1975,https://boxd.it/entrada1,4,,,2020-12-31\n",
  "reviews.csv":
    "Date,Name,Year,Letterboxd URI,Rating,Rewatch,Review,Tags,Watched Date\n" +
    '2021-01-01,Jaws,1975,https://boxd.it/entrada1,4,,"Un <b>bicho</b> enorme.\nY una &quot;barca&quot;.",,2020-12-31\n',
};

function crearZip(archivos) {
  const locales = [];
  const indice = [];
  let pos = 0;
  for (const [nombre, texto] of Object.entries(archivos)) {
    const n = Buffer.from(nombre);
    const datos = deflateRawSync(Buffer.from(texto));
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(8, 8);
    local.writeUInt16LE(n.length, 26);
    const entrada = Buffer.alloc(46);
    entrada.writeUInt32LE(0x02014b50, 0);
    entrada.writeUInt16LE(8, 10);
    entrada.writeUInt32LE(datos.length, 20);
    entrada.writeUInt16LE(n.length, 28);
    entrada.writeUInt32LE(pos, 42);
    locales.push(local, n, datos);
    indice.push(entrada, n);
    pos += 30 + n.length + datos.length;
  }
  const fin = Buffer.alloc(22);
  fin.writeUInt32LE(0x06054b50, 0);
  fin.writeUInt16LE(Object.keys(archivos).length, 10);
  fin.writeUInt32LE(pos, 16);
  return Buffer.concat([...locales, ...indice, fin]);
}

function conZip(archivos, tarea) {
  const carpeta = mkdtempSync(join(tmpdir(), "videoclub-"));
  const ruta = join(carpeta, "exportacion.zip");
  writeFileSync(ruta, crearZip(archivos));
  return tarea(ruta).finally(() => rmSync(carpeta, { recursive: true }));
}

// --- Un TMDB de mentira ---

const FICHAS = {
  "movie/578": { title: "Tiburón", poster_path: "/t.jpg", runtime: 124, genres: [{ name: "Terror" }],
    production_countries: [{ iso_3166_1: "US" }], overview: "no debe salir",
    credits: { crew: [{ job: "Director", name: "Steven Spielberg" }, { job: "Producer", name: "Otro" }] } },
  "movie/219": { title: "Volver", poster_path: null, runtime: 0, genres: [], production_countries: [], credits: { crew: [] } },
  "tv/77": { name: "Miniserie", genres: [], created_by: [{ name: "Alguien" }] },
};
const BUSQUEDAS = {
  Jaws: [
    { id: 999, title: "Jaws of Death", original_title: "Jaws of Death", release_date: "1975-01-01" },
    { id: 578, title: "Jaws", original_title: "Jaws", release_date: "1975-06-20", vote_count: 100 },
  ],
  Volver: [
    { id: 220, title: "Volver", original_title: "Volver", release_date: "2006-05-05", vote_count: 1 },
    { id: 219, title: "Volver", original_title: "Volver", release_date: "2006-03-16", vote_count: 900 },
  ],
  "Una rara": [{ id: 5, title: "Una rara", original_title: "Una rara", release_date: "2011-01-01" }],
};
function tmdbDeMentira() {
  const pedidas = [];
  const pedir = async (url, opciones) => {
    pedidas.push({ url: String(url), opciones });
    const ruta = url.pathname.replace("/3/", "");
    const cuerpo = ruta === "search/movie" ? { results: BUSQUEDAS[url.searchParams.get("query")] ?? [] } : FICHAS[ruta];
    return new Response(JSON.stringify(cuerpo ?? {}), { status: cuerpo ? 200 : 404 });
  };
  return { pedir, pedidas };
}

// --- Pruebas ---

test("el CSV admite comillas, comas y saltos de línea", () => {
  assert.deepEqual(leerCsv('\uFEFFa,b\r\n"x, ""y""","1\n2"\r\n'), [{ a: 'x, "y"', b: "1\n2" }]);
});

test("junta vistas, notas, diario y favoritas sin arrastrar datos de la cuenta", () =>
  conZip(EXPORTACION, async (exportacion) => {
    const { resultado, resumen } = await convertir({ exportacion });
    const [tiburon, bueno, volver] = resultado.peliculas;

    assert.equal(resumen.total, 5);
    assert.equal(resumen.media, 4.25);
    assert.equal(tiburon.nota, 4.5);
    assert.deepEqual(tiburon.vistas, [
      { fecha: "2020-12-31", nota: 4 },
      { fecha: "2023-08-01", nota: 4.5, repetida: true },
    ]);
    assert.equal(bueno.titulo, 'Good, the Bad and the "Ugly", The');
    assert.equal(bueno.nota, null);
    assert.equal(tiburon.favorita, 1);
    assert.equal(volver.favorita, 2);

    const texto = escribirJson(resultado);
    assert.deepEqual(JSON.parse(texto), JSON.parse(JSON.stringify(resultado)));
    for (const privado of ["correo@example.com", "alguien", "Nombre", "Apellido", "verano", "bicho"]) {
      assert.ok(!texto.includes(privado), `se ha colado «${privado}»`);
    }
  }));

test("las reseñas salen solo si se piden, y sin HTML", () =>
  conZip(EXPORTACION, async (exportacion) => {
    const { resultado } = await convertir({ exportacion, conResenas: true });
    assert.equal(resultado.peliculas[0].resena, 'Un bicho enorme.\nY una "barca".');
  }));

test("casa con TMDB por título y año, y apunta lo que no casa", () =>
  conZip(EXPORTACION, async (exportacion) => {
    const { pedir, pedidas } = tmdbDeMentira();
    const { resultado, sinCasar } = await convertir({ exportacion, clave: "clave-corta", pedir });
    const [tiburon, , volver, rara] = resultado.peliculas;

    assert.equal(tiburon.titulo, "Tiburón");
    assert.equal(tiburon.otroTitulo, "Jaws");
    assert.deepEqual(tiburon.directores, ["Steven Spielberg"]);
    assert.equal(tiburon.overview, undefined);
    assert.equal(volver.poster, null);
    assert.equal(volver.duracion, null);
    assert.equal(rara.poster, undefined);

    assert.deepEqual(Object.keys(sinCasar).sort(), [
      'Good, the Bad and the "Ugly", The (1966)', "Miniserie (2015)", "Una rara (2010)", "Volver (2006)",
    ]);
    assert.match(sinCasar["Volver (2006)"].motivo, /movie\/219/);
    assert.equal(sinCasar["Una rara (2010)"].candidatas[0].tmdb, 5);
    assert.ok(!escribirJson(resultado).includes("clave-corta"));
    assert.ok(pedidas.every((p) => p.url.includes("api_key=clave-corta")));
  }));

test("las correcciones mandan y la caché evita volver a preguntar", () =>
  conZip(EXPORTACION, async (exportacion) => {
    const { pedir, pedidas } = tmdbDeMentira();
    const correcciones = {
      "Miniserie (2015)": { tmdb: "tv/77" },
      ddd: { tmdb: null },
      "Volver (2006)": { tmdb: 219, titulo: "Volver, la de Almodóvar" },
      "No existe (1900)": { tmdb: 1 },
    };
    const datos = { exportacion, clave: "eyJtoken", correcciones, pedir, ahora: Date.UTC(2026, 0, 1) };
    const primera = await convertir(datos);
    const serie = primera.resultado.peliculas[4];
    assert.deepEqual(serie.directores, ["Alguien"]);
    assert.equal(primera.resultado.peliculas[2].titulo, "Volver, la de Almodóvar");
    assert.deepEqual(Object.keys(primera.sinCasar), ['Good, the Bad and the "Ugly", The (1966)']);
    assert.ok(primera.avisos.some((a) => a.includes("No existe (1900)")));
    assert.equal(primera.resultado.tmdbHasta, "2026-06-30");
    assert.equal(pedidas[0].opciones.headers.Authorization, "Bearer eyJtoken");
    assert.ok(!pedidas[0].url.includes("eyJ"));

    pedidas.length = 0;
    await convertir({ ...datos, cache: primera.cache });
    assert.ok(pedidas.every((p) => p.url.includes("query=Good")), "solo repite la que no casó");

    pedidas.length = 0;
    await convertir({ ...datos, cache: primera.cache, ahora: Date.UTC(2026, 5, 1) });
    assert.ok(pedidas.some((p) => p.url.includes("movie/578")), "a los tres meses se renueva");
  }));

test("si TMDB no acepta la clave, lo dice claro", () =>
  conZip(EXPORTACION, async (exportacion) => {
    const pedir = async () => new Response("{}", { status: 401 });
    await assert.rejects(convertir({ exportacion, clave: "mala", pedir }), /TMDB_CLAVE/);
  }));

const entradaRss = (titulo, anio, fecha, nota, tmdb, rewatch = "No") => `<item><title>x</title>
  <link>https://letterboxd.com/alguien/film/${titulo.toLowerCase()}/1/</link>
  <letterboxd:watchedDate>${fecha}</letterboxd:watchedDate><letterboxd:rewatch>${rewatch}</letterboxd:rewatch>
  <letterboxd:filmTitle>${titulo}</letterboxd:filmTitle><letterboxd:filmYear>${anio}</letterboxd:filmYear>
  ${nota ? `<letterboxd:memberRating>${nota}</letterboxd:memberRating>` : ""}<tmdb:movieId>${tmdb}</tmdb:movieId>
  <description><![CDATA[<p>Una reseña que no debe salir</p>]]></description></item>`;

test("el RSS añade lo nuevo sin repetir y sin arrastrar reseñas ni listas", () => {
  const xml = "<rss><channel><item><title>Una lista</title><link>x</link></item>" +
    entradaRss("Jaws", 1975, "2026-05-02", "5.0", 578, "Yes") + entradaRss("Tom &amp; Jerry", 2021, "2026-05-01", "", 9) + "</channel></rss>";
  const entradas = leerRss(xml);
  assert.equal(entradas.length, 2);
  assert.equal(entradas[1].titulo, "Tom & Jerry");

  const peliculas = [{ id: "aaa", titulo: "Tiburón", otroTitulo: "Jaws", anio: 1975, nota: 4.5, vistas: [{ fecha: "2020-12-31", nota: 4 }] }];
  assert.deepEqual(anadirEntradas(peliculas, entradas), { peliculas: 1, vistas: 2 });
  assert.equal(peliculas[0].nota, 5);
  assert.equal(peliculas[0].tmdb, "movie/578");
  assert.deepEqual(peliculas[0].vistas[1], { fecha: "2026-05-02", nota: 5, repetida: true });
  assert.equal(peliculas[1].nota, null);
  assert.ok(!JSON.stringify(peliculas).includes("reseña"));
  assert.deepEqual(anadirEntradas(peliculas, entradas), { peliculas: 0, vistas: 0 }, "la segunda vez no cambia nada");
});

test("una vista antigua que llega tarde no pisa la nota de ahora", () => {
  const peliculas = [{ id: "a", titulo: "Jaws", anio: 1975, nota: 5, vistas: [{ fecha: "2026-05-02" }] }];
  anadirEntradas(peliculas, leerRss(entradaRss("Jaws", 1975, "2019-01-01", "2.0", 578)));
  assert.equal(peliculas[0].nota, 5);
  assert.equal(peliculas[0].vistas.length, 2);
});

test("poner la ficha dos veces no pierde el título de Letterboxd", () => {
  const peli = { titulo: "Jaws" };
  ponerFicha(peli, { tituloEs: "Tiburón" });
  ponerFicha(peli, { tituloEs: "Tiburón" });
  assert.deepEqual(peli, { titulo: "Tiburón", otroTitulo: "Jaws" });
});
