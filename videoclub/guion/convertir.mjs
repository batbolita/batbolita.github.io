#!/usr/bin/env node
// Convierte la exportación de Letterboxd en web/datos/peliculas.json.
//
//   node --env-file=.env guion/convertir.mjs letterboxd-export.zip
//
//   --con-resenas   publica también tus reseñas (por defecto no salen)
//   --sin-tmdb      no consulta TMDB: sin pósters, dirección, géneros ni duración
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { abrirExportacion, juntarPeliculas, claveDe } from "./letterboxd.mjs";
import { crearCliente, casar, pedirFicha, recorrer } from "./tmdb.mjs";

const RAIZ = new URL("../", import.meta.url);
const DIAS_DE_CACHE = 90; // TMDB no deja guardar sus datos más de 6 meses; aquí se renuevan a los 3
export const LIMITE_TMDB = 180;
export const DIA = 24 * 60 * 60 * 1000;

const leerJson = (ruta, siNoEsta) => (existsSync(ruta) ? JSON.parse(readFileSync(ruta, "utf8")) : siNoEsta);
export const soloFecha = (ms) => new Date(ms).toISOString().slice(0, 10);

/** Pasa los datos de TMDB a la peli; el título en español manda y el de Letterboxd queda debajo. */
export function ponerFicha(peli, { tituloEs, ...datos }) {
  const original = peli.otroTitulo ?? peli.titulo;
  if (tituloEs && tituloEs !== original) {
    peli.otroTitulo = original;
    peli.titulo = tituloEs;
  }
  Object.assign(peli, datos);
}

export async function convertir({
  exportacion,
  conResenas = false,
  clave = null,
  correcciones = {},
  cache = {},
  ahora = Date.now(),
  pedir = fetch,
  alAvanzar,
}) {
  const { peliculas, avisos } = juntarPeliculas(abrirExportacion(exportacion), { conResenas });
  const sinCasar = {};
  const nuevaCache = {};
  let masAntiguo = null;

  const usadas = new Set();
  const correccionDe = (peli) => {
    const llave = [peli.id, claveDe(peli.titulo, peli.anio)].find((k) => k in correcciones);
    if (llave) usadas.add(llave);
    return correcciones[llave] ?? {};
  };
  const conCorreccion = peliculas.map((peli) => [peli, correccionDe(peli)]);
  for (const llave of Object.keys(correcciones)) {
    if (!usadas.has(llave)) avisos.push(`La corrección «${llave}» no corresponde a ninguna película vista.`);
  }

  if (clave) {
    const consultar = crearCliente(clave, pedir);
    await recorrer(conCorreccion, async ([peli, correccion]) => {
      const aMano = correccion.tmdb;
      if (aMano === null) return; // corregida a mano: no está en TMDB
      const refAMano = aMano && (/^\d+$/.test(aMano) ? `movie/${aMano}` : String(aMano));

      let guardada = cache[peli.id];
      const caducada = !guardada || ahora - guardada.pedida > DIAS_DE_CACHE * DIA;
      if (caducada || (refAMano && guardada.ref !== refAMano)) guardada = null;

      if (!guardada) {
        const encontrada = refAMano ? { ref: refAMano } : await casar(consultar, peli);
        const ficha = encontrada.ref && (await pedirFicha(consultar, encontrada.ref));
        if (!ficha) {
          sinCasar[claveDe(peli.titulo, peli.anio)] = {
            motivo: refAMano ? `TMDB no tiene ${refAMano}` : "no casa por título y año",
            candidatas: encontrada.candidatas ?? [],
          };
          return;
        }
        guardada = { ...encontrada, ficha, pedida: ahora };
      }
      nuevaCache[peli.id] = guardada;
      if (guardada.dudosa && !refAMano) {
        sinCasar[claveDe(peli.titulo, peli.anio)] = {
          motivo: `hay varias iguales; he puesto ${guardada.ref}`,
          candidatas: guardada.candidatas,
        };
      }
      masAntiguo = Math.min(masAntiguo ?? Infinity, guardada.pedida);
      peli.tmdb = guardada.ref; // para reconocerla cuando llegue por el RSS
      ponerFicha(peli, guardada.ficha);
    }, alAvanzar);
  }

  for (const [peli, correccion] of conCorreccion) {
    if (!correccion.titulo || correccion.titulo === peli.titulo) continue;
    peli.otroTitulo ??= peli.titulo;
    peli.titulo = correccion.titulo;
  }

  const notas = peliculas.map((p) => p.nota).filter(Boolean);
  const resultado = { generado: soloFecha(ahora) };
  if (masAntiguo) resultado.tmdbHasta = soloFecha(masAntiguo + LIMITE_TMDB * DIA);
  resultado.peliculas = peliculas;

  return {
    resultado,
    avisos,
    sinCasar,
    cache: nuevaCache,
    resumen: {
      total: peliculas.length,
      conNota: notas.length,
      media: notas.length ? notas.reduce((a, b) => a + b, 0) / notas.length : null,
      visionados: peliculas.reduce((n, p) => n + p.vistas.length, 0),
    },
  };
}

/** Una película por línea: se lee bien y en Git solo cambian las líneas que tocan. */
export function escribirJson({ peliculas, ...cabecera }) {
  const lineas = peliculas.map((p) => "    " + JSON.stringify(p)).join(",\n");
  const inicio = Object.entries(cabecera).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)},\n`).join("");
  return `{\n${inicio}  "peliculas": [\n${lineas}\n  ]\n}\n`;
}

async function principal() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: { "con-resenas": { type: "boolean" }, "sin-tmdb": { type: "boolean" } },
  });
  const exportacion = positionals[0];
  if (!exportacion || !existsSync(exportacion)) {
    throw new Error("Dime dónde está la exportación: node --env-file=.env guion/convertir.mjs letterboxd-export.zip");
  }
  const clave = values["sin-tmdb"] ? null : process.env.TMDB_CLAVE?.trim();
  if (!clave && !values["sin-tmdb"]) {
    throw new Error("Falta la clave de TMDB: ponla en .env (mira .env.ejemplo) o usa --sin-tmdb.");
  }

  const rutaCache = new URL("guion/.cache-tmdb.json", RAIZ);
  const { resultado, avisos, sinCasar, cache, resumen } = await convertir({
    exportacion,
    clave,
    conResenas: values["con-resenas"],
    correcciones: leerJson(new URL("correcciones.json", RAIZ), {}),
    cache: leerJson(rutaCache, {}),
    alAvanzar: (n, total) => {
      if (process.stdout.isTTY) process.stdout.write(`\rConsultando TMDB: ${n} de ${total}`);
      if (process.stdout.isTTY && n === total) process.stdout.write("\n");
    },
  });

  writeFileSync(new URL("web/datos/peliculas.json", RAIZ), escribirJson(resultado));
  if (clave) {
    writeFileSync(rutaCache, JSON.stringify(cache));
    writeFileSync(new URL("guion/sin-casar.json", RAIZ), JSON.stringify(sinCasar, null, 2) + "\n");
  }

  const media = resumen.media?.toLocaleString("es-ES", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  console.log(`\nListo: ${resumen.total} películas en web/datos/peliculas.json.`);
  console.log(`Con nota: ${resumen.conNota}. Media: ${media ?? "sin notas"}. Entradas del diario: ${resumen.visionados}.`);
  console.log("Compara el total y la media con los de tu perfil de Letterboxd.");
  if (resultado.tmdbHasta) console.log(`Los datos de TMDB hay que renovarlos antes del ${resultado.tmdbHasta}.`);
  const dudas = Object.keys(sinCasar);
  if (dudas.length) {
    console.log(`\nPor revisar (${dudas.length}), con candidatas en guion/sin-casar.json:`);
    for (const d of dudas) console.log(`  - ${d}: ${sinCasar[d].motivo}`);
  }
  if (avisos.length) console.log("\nAvisos:\n" + avisos.map((a) => `  - ${a}`).join("\n"));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  principal().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
