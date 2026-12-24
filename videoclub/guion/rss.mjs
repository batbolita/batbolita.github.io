// Lee el RSS del perfil de Letterboxd y añade lo nuevo a las películas que ya hay.
import { normalizar } from "./tmdb.mjs";

const ENTIDADES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };
const descodificar = (texto) =>
  texto.replace(/&(?:#x([\da-f]+)|#(\d+)|(amp|lt|gt|quot|apos));/gi, (_, hex, dec, nombre) =>
    (nombre ? ENTIDADES[nombre.toLowerCase()] : String.fromCodePoint(hex ? parseInt(hex, 16) : Number(dec))));

/** Saca las entradas del diario. Las listas del perfil también salen en el RSS: esas se saltan. */
export function leerRss(xml) {
  return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].flatMap(([, entrada]) => {
    const campo = (nombre) => {
      const valor = entrada.match(new RegExp(`<${nombre}(?: [^>]*)?>([\\s\\S]*?)</${nombre}>`))?.[1];
      return valor && descodificar(valor.trim());
    };
    const titulo = campo("letterboxd:filmTitle");
    if (!titulo) return [];
    const [peli, serie] = [campo("tmdb:movieId"), campo("tmdb:tvId")];
    return {
      titulo,
      anio: Number(campo("letterboxd:filmYear")) || null,
      nota: Number(campo("letterboxd:memberRating")) || null,
      fecha: campo("letterboxd:watchedDate") ?? null,
      repetida: campo("letterboxd:rewatch") === "Yes",
      tmdb: peli ? `movie/${peli}` : serie ? `tv/${serie}` : null,
      ficha: campo("link")?.match(/\/film\/([^/]+)/)?.[1] ?? null,
    };
  });
}

/** Mete las entradas en la lista, sin repetir las que ya estaban. Cambia `peliculas` y cuenta lo añadido. */
export function anadirEntradas(peliculas, entradas) {
  const cuenta = { peliculas: 0, vistas: 0 };
  const nombre = (titulo, anio) => `${normalizar(titulo)}|${anio}`;
  const buscar = (e) =>
    peliculas.find((p) => (p.tmdb && e.tmdb ? p.tmdb === e.tmdb : nombre(p.otroTitulo ?? p.titulo, p.anio) === nombre(e.titulo, e.anio)));

  // De la más antigua a la más nueva: así la última nota es la que manda.
  for (const e of [...entradas].sort((a, b) => (a.fecha ?? "").localeCompare(b.fecha ?? ""))) {
    let peli = buscar(e);
    if (!peli) {
      peli = { id: `film/${e.ficha}`, titulo: e.titulo, anio: e.anio, nota: null, vistas: [] };
      peliculas.push(peli);
      cuenta.peliculas++;
    }
    if (e.tmdb) peli.tmdb ??= e.tmdb;
    const esLaUltima = !peli.vistas.some((v) => v.fecha > (e.fecha ?? ""));
    if (e.nota && esLaUltima) peli.nota = e.nota;
    if (!e.fecha || peli.vistas.some((v) => v.fecha === e.fecha)) continue;
    const vista = { fecha: e.fecha };
    if (e.nota) vista.nota = e.nota;
    if (e.repetida) vista.repetida = true;
    peli.vistas.push(vista);
    peli.vistas.sort((a, b) => a.fecha.localeCompare(b.fecha));
    cuenta.vistas++;
  }
  return cuenta;
}
