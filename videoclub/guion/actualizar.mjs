#!/usr/bin/env node
// Añade lo último del diario de Letterboxd a web/datos/peliculas.json.
//
//   node --env-file=.env guion/actualizar.mjs batbolita
//
// Sin clave de TMDB también funciona, pero las nuevas van sin póster, dirección ni género.
import { readFileSync, writeFileSync } from "node:fs";
import { escribirJson, ponerFicha, soloFecha, LIMITE_TMDB, DIA } from "./convertir.mjs";
import { leerRss, anadirEntradas } from "./rss.mjs";
import { crearCliente, pedirFicha, recorrer } from "./tmdb.mjs";

const DATOS = new URL("../web/datos/peliculas.json", import.meta.url);

async function principal() {
  const usuario = process.argv[2];
  if (!/^\w+$/.test(usuario ?? "")) throw new Error("Dime tu usuario de Letterboxd: node guion/actualizar.mjs batbolita");

  const respuesta = await fetch(`https://letterboxd.com/${usuario}/rss/`);
  if (!respuesta.ok) {
    throw new Error(`Letterboxd ha contestado ${respuesta.status}. Si sigue así, actualiza con la exportación (guion/convertir.mjs).`);
  }
  const entradas = leerRss(await respuesta.text());

  const anterior = JSON.parse(readFileSync(DATOS, "utf8"));
  // Sobre las cintas de muestra no se añade nada: se empieza de cero y se avisa de que faltan pelis.
  const { peliculas, ...cabecera } = anterior.muestra ? { parcial: true, peliculas: [] } : anterior;
  const cuenta = anadirEntradas(peliculas, entradas);

  const ahora = Date.now();
  const clave = process.env.TMDB_CLAVE?.trim();
  const sinFicha = peliculas.filter((p) => p.tmdb && p.poster === undefined);
  if (clave && sinFicha.length) {
    const consultar = crearCliente(clave);
    await recorrer(sinFicha, async (peli) => {
      const ficha = await pedirFicha(consultar, peli.tmdb);
      if (ficha) ponerFicha(peli, ficha);
    });
    cabecera.tmdbHasta ??= soloFecha(ahora + LIMITE_TMDB * DIA);
  }

  writeFileSync(DATOS, escribirJson({ ...cabecera, generado: soloFecha(ahora), peliculas }));
  console.log(`Entradas en el RSS: ${entradas.length}. Películas nuevas: ${cuenta.peliculas}. Fechas nuevas: ${cuenta.vistas}. Total: ${peliculas.length}.`);
  if (!clave && sinFicha.length) console.log(`Sin clave de TMDB: ${sinFicha.length} se quedan sin póster.`);
  if (cabecera.tmdbHasta < soloFecha(ahora)) console.log("Los datos de TMDB han caducado: vuelve a pasar guion/convertir.mjs.");
}

principal().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
