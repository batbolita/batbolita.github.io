// Junta los CSV de la exportación de Letterboxd en una lista de películas.
// Del perfil solo se lee la columna de favoritas: ni nombre, ni correo, ni nada más.
import { readFileSync, statSync, existsSync } from "node:fs";
import { join } from "node:path";
import { abrirZip } from "./zip.mjs";
import { leerCsv } from "./csv.mjs";

export const claveDe = (titulo, anio) => (anio ? `${titulo} (${anio})` : titulo);

/** Abre el ZIP (o la carpeta ya descomprimida) y devuelve una función que lee cada CSV. */
export function abrirExportacion(ruta) {
  if (statSync(ruta).isDirectory()) {
    return (nombre) => {
      const archivo = join(ruta, nombre);
      return existsSync(archivo) ? leerCsv(readFileSync(archivo, "utf8")) : [];
    };
  }
  const archivos = abrirZip(readFileSync(ruta));
  // Algunos programas meten todo dentro de una carpeta al volver a comprimir.
  const prefijo = [...archivos.keys()].find((n) => /^([^/]+\/)?watched\.csv$/.test(n))?.replace("watched.csv", "");
  return (nombre) => {
    const leer = archivos.get((prefijo ?? "") + nombre);
    return leer ? leerCsv(leer()) : [];
  };
}

const idDe = (uri) => uri.trim().replace(/\/+$/, "").split("/").pop();
const notaDe = (texto) => (Number(texto) > 0 ? Number(texto) : null);

const ENTIDADES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", "#39": "'", nbsp: " " };
const quitarHtml = (texto) =>
  texto
    .replace(/<br\s*\/?>|<\/p>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&(amp|lt|gt|quot|apos|#39|nbsp);/g, (_, e) => ENTIDADES[e])
    .trim();

/**
 * @returns {{ peliculas: object[], avisos: string[] }}
 * La lista manda `watched.csv`, que es lo que Letterboxd cuenta como total.
 */
export function juntarPeliculas(leer, { conResenas = false } = {}) {
  const avisos = [];
  const porId = new Map();
  const porClave = new Map();

  for (const fila of leer("watched.csv")) {
    const id = idDe(fila["Letterboxd URI"]);
    if (porId.has(id)) continue;
    const peli = {
      id,
      titulo: fila.Name,
      anio: Number(fila.Year) || null,
      nota: null,
      vistas: [],
    };
    porId.set(id, peli);
    const clave = claveDe(peli.titulo, peli.anio);
    if (porClave.has(clave)) avisos.push(`Hay dos películas llamadas «${clave}»: revisa a cuál van sus fechas.`);
    else porClave.set(clave, peli);
  }
  if (!porId.size) throw new Error("No encuentro películas en watched.csv. ¿Es la exportación de Letterboxd?");

  // En el diario y las reseñas la dirección es la de la entrada, no la de la peli: ahí se busca por título y año.
  const buscar = (fila) =>
    porId.get(idDe(fila["Letterboxd URI"])) ?? porClave.get(claveDe(fila.Name, Number(fila.Year) || null));

  for (const fila of leer("ratings.csv")) {
    const peli = buscar(fila);
    if (peli) peli.nota = notaDe(fila.Rating);
    else avisos.push(`«${claveDe(fila.Name, fila.Year)}» tiene nota, pero no está entre las vistas.`);
  }

  for (const fila of leer("diary.csv")) {
    const peli = buscar(fila);
    if (!peli) {
      avisos.push(`«${claveDe(fila.Name, fila.Year)}» está en el diario, pero no entre las vistas.`);
      continue;
    }
    const vista = { fecha: fila["Watched Date"] || fila.Date };
    if (notaDe(fila.Rating)) vista.nota = notaDe(fila.Rating);
    if (fila.Rewatch === "Yes") vista.repetida = true;
    peli.vistas.push(vista);
  }
  for (const peli of porId.values()) peli.vistas.sort((a, b) => a.fecha.localeCompare(b.fecha));

  if (conResenas) {
    const resenas = leer("reviews.csv").sort((a, b) => a.Date.localeCompare(b.Date));
    for (const fila of resenas) {
      const peli = buscar(fila);
      if (peli && fila.Review) peli.resena = quitarHtml(fila.Review);
    }
  }

  const favoritas = (leer("profile.csv")[0]?.["Favorite Films"] ?? "").split(",").filter((u) => u.trim()).map(idDe);
  favoritas.forEach((id, i) => {
    const peli = porId.get(id);
    if (peli) peli.favorita = i + 1;
    else avisos.push(`Una de tus favoritas (boxd.it/${id}) no está entre las vistas.`);
  });

  return { peliculas: [...porId.values()], avisos };
}
