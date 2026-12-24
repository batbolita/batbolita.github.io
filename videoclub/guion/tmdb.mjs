// Completa cada película con los datos de TMDB: póster, dirección, géneros, países y duración.
const API = "https://api.themoviedb.org/3";
const A_LA_VEZ = 8;

export const normalizar = (texto) =>
  texto
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^\p{L}\p{N}]+/gu, "");

const anioDe = (r) => Number((r.release_date ?? "").slice(0, 4)) || null;

export function crearCliente(clave, pedir = fetch) {
  const esToken = clave.startsWith("eyJ"); // el token largo va en la cabecera; la clave corta, en la dirección
  return async function consultar(ruta, parametros = {}, intento = 1) {
    const url = new URL(API + ruta);
    for (const [k, v] of Object.entries(parametros)) if (v != null) url.searchParams.set(k, v);
    if (!esToken) url.searchParams.set("api_key", clave);
    const respuesta = await pedir(url, { headers: esToken ? { Authorization: `Bearer ${clave}` } : {} });

    if (respuesta.status === 401) throw new Error("TMDB no acepta la clave. Revisa TMDB_CLAVE en el archivo .env.");
    if ((respuesta.status === 429 || respuesta.status >= 500) && intento < 5) {
      const espera = Number(respuesta.headers.get("retry-after")) || intento * 2;
      await new Promise((r) => setTimeout(r, espera * 1000));
      return consultar(ruta, parametros, intento + 1);
    }
    if (respuesta.status === 404) return null;
    if (!respuesta.ok) throw new Error(`TMDB ha contestado ${respuesta.status} en ${ruta}.`);
    return respuesta.json();
  };
}

/**
 * Busca la ficha por título y año exactos. Si no la encuentra, o hay varias iguales,
 * devuelve también las candidatas para poder elegir a mano.
 */
export async function casar(consultar, { titulo, anio }) {
  const buscar = async (year) =>
    (await consultar("/search/movie", { query: titulo, primary_release_year: year, language: "en-US" }))?.results ?? [];

  const buscado = normalizar(titulo);
  const mismoTitulo = (r) => [r.title, r.original_title].some((t) => t && normalizar(t) === buscado);
  const candidata = (r) => ({ tmdb: r.id, titulo: r.title, original: r.original_title, anio: anioDe(r) });

  const resultados = await buscar(anio);
  const iguales = resultados
    .filter((r) => mismoTitulo(r) && (!anio || anioDe(r) === anio))
    .sort((a, b) => (b.vote_count ?? 0) - (a.vote_count ?? 0));

  if (iguales.length === 1) return { ref: `movie/${iguales[0].id}` };
  if (iguales.length > 1 && anio) {
    return { ref: `movie/${iguales[0].id}`, dudosa: true, candidatas: iguales.slice(0, 5).map(candidata) };
  }
  const sueltos = iguales.length ? iguales : resultados.length || !anio ? resultados : await buscar(null);
  return { ref: null, candidatas: sueltos.slice(0, 5).map(candidata) };
}

/** Pide la ficha y se queda solo con los campos que usa la web. */
export async function pedirFicha(consultar, ref) {
  const ficha = await consultar(`/${ref}`, { language: "es-ES", append_to_response: "credits" });
  if (!ficha) return null;
  const direccion = ref.startsWith("tv/")
    ? (ficha.created_by ?? [])
    : (ficha.credits?.crew ?? []).filter((p) => p.job === "Director");
  return {
    tituloEs: ficha.title ?? ficha.name,
    poster: ficha.poster_path ?? null,
    directores: [...new Set(direccion.map((p) => p.name))],
    generos: (ficha.genres ?? []).map((g) => g.name),
    paises: (ficha.production_countries ?? []).map((p) => p.iso_3166_1),
    duracion: ficha.runtime || null,
  };
}

/** Recorre la lista de ocho en ocho para no saturar a TMDB. */
export async function recorrer(lista, tarea, alAvanzar = () => {}) {
  let siguiente = 0;
  let hechas = 0;
  const trabajador = async () => {
    while (siguiente < lista.length) {
      await tarea(lista[siguiente++]);
      alAvanzar(++hechas, lista.length);
    }
  };
  await Promise.all(Array.from({ length: Math.min(A_LA_VEZ, lista.length) }, trabajador));
}
