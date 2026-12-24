// Ordenar, agrupar y buscar. Aquí no se toca la página.

const DECIMAL = new Intl.NumberFormat("es-ES", { maximumFractionDigits: 1 });
export const textoNota = (nota) => DECIMAL.format(nota);

const alfabetico = new Intl.Collator("es", { sensitivity: "base", numeric: true }).compare;
export const porTitulo = (a, b) => alfabetico(a.titulo, b.titulo);
export const ultimaVez = (p) => p.vistas.at(-1)?.fecha ?? "";
const masReciente = (a, b) => ultimaVez(b).localeCompare(ultimaVez(a)) || porTitulo(a, b);

export const normalizar = (texto) =>
  texto.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();

/**
 * Cada orden dice en qué sección va una cinta y cómo se colocan dentro.
 * `grande` es la parte del rótulo que se escribe en grande en el cartel.
 * Una sección sin `valor` (sin nota, sin fecha…) va siempre al final.
 */
const ORDENES = {
  nota: {
    seccion: (p) => (p.nota ? { valor: -p.nota, rotulo: p.nota === 1 ? "1 estrella" : `${textoNota(p.nota)} estrellas`, grande: textoNota(p.nota) } : { rotulo: "Sin nota" }),
    dentro: masReciente,
  },
  fecha: {
    seccion: (p) => {
      const anio = ultimaVez(p).slice(0, 4);
      return anio ? { valor: -anio, rotulo: `Vistas en ${anio}`, grande: anio } : { rotulo: "Sin fecha" };
    },
    dentro: masReciente,
  },
  anio: {
    seccion: (p) => {
      if (!p.anio) return { rotulo: "Sin año" };
      const decada = Math.floor(p.anio / 10) * 10;
      const grande = String(decada < 2000 ? decada % 100 : decada);
      return { valor: -decada, rotulo: `Años ${grande}`, grande };
    },
    dentro: (a, b) => b.anio - a.anio || porTitulo(a, b),
  },
  director: {
    // Quien tiene tres cintas o más se gana su propio cartel; primero, los más repetidos.
    preparar: (peliculas) => {
      const cuantas = new Map();
      for (const p of peliculas) {
        const quien = p.directores?.[0];
        if (quien) cuantas.set(quien, (cuantas.get(quien) ?? 0) + 1);
      }
      return cuantas;
    },
    seccion: (p, cuantas) => {
      const quien = p.directores?.[0];
      if (!quien) return { rotulo: "Sin director" };
      const n = cuantas.get(quien);
      if (n >= 3) return { valor: -n, rotulo: quien };
      return { valor: -n, rotulo: n === 2 ? "Con dos cintas" : "Con una cinta" };
    },
    dentro: (a, b) => alfabetico(a.directores?.[0] ?? "", b.directores?.[0] ?? "") || (a.anio ?? 0) - (b.anio ?? 0),
  },
  genero: {
    seccion: (p) => (p.generos?.length ? { valor: 0, rotulo: p.generos[0] } : { rotulo: "Sin género" }),
    dentro: porTitulo,
  },
};
export const existeOrden = (orden) => Object.hasOwn(ORDENES, orden);

/** Devuelve [{ rotulo, grande, cintas }] según el orden elegido. */
export function colocar(peliculas, orden, alReves = false) {
  const { preparar, seccion, dentro } = ORDENES[orden];
  const contexto = preparar?.(peliculas);
  const secciones = new Map();
  for (const p of peliculas) {
    const { valor, rotulo, grande } = seccion(p, contexto);
    if (!secciones.has(rotulo)) secciones.set(rotulo, { valor, rotulo, grande, cintas: [] });
    secciones.get(rotulo).cintas.push(p);
  }
  const conValor = [...secciones.values()].filter((s) => s.valor !== undefined);
  const sinValor = [...secciones.values()].filter((s) => s.valor === undefined);
  conValor.sort((a, b) => a.valor - b.valor || alfabetico(a.rotulo, b.rotulo));
  for (const s of secciones.values()) s.cintas.sort(dentro);
  if (alReves) {
    conValor.reverse();
    for (const s of conValor) s.cintas.reverse();
  }
  return [...conValor, ...sinValor];
}

/** Prepara una vez el texto por el que se busca cada peli. */
export function indexar(peliculas) {
  for (const p of peliculas) {
    p.vistas ??= [];
    p.buscable = normalizar([p.titulo, p.otroTitulo, p.anio, ...(p.directores ?? []), ...(p.generos ?? [])].filter(Boolean).join(" "));
  }
}

/** Todas las palabras tienen que aparecer, en cualquier orden y sin mirar tildes. */
export function filtrar(peliculas, texto) {
  const palabras = normalizar(texto).split(" ").filter(Boolean);
  return palabras.length ? peliculas.filter((p) => palabras.every((palabra) => p.buscable.includes(palabra))) : peliculas;
}

/** La última cinta que entró por la puerta. */
export const laUltima = (peliculas) => peliculas.filter(ultimaVez).sort(masReciente)[0];

/** Las favoritas del perfil; si no hay, las cuatro mejor puntuadas más recientes. */
export function elegirFavoritas(peliculas) {
  const elegidas = peliculas.filter((p) => p.favorita).sort((a, b) => a.favorita - b.favorita);
  if (elegidas.length) return elegidas;
  return peliculas.filter((p) => p.nota >= 4).sort((a, b) => b.nota - a.nota || masReciente(a, b)).slice(0, 4);
}
