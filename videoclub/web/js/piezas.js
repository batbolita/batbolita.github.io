// Piezas que se repiten: elementos, notas, fechas y carátulas.
import { dibujarCaratula } from "./dibujos.js";
import { textoNota } from "./almacen.js";

/** crear("p", { class: "x" }, "texto", otroElemento) */
export function crear(etiqueta, atributos = {}, ...hijos) {
  const el = document.createElement(etiqueta);
  for (const [nombre, valor] of Object.entries(atributos)) {
    if (valor === true) el.setAttribute(nombre, "");
    else if (valor !== false && valor != null) el.setAttribute(nombre, valor);
  }
  el.append(...hijos.filter((h) => h != null && h !== false));
  return el;
}

const FECHA_LARGA = new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
export const fechaLarga = (iso) => FECHA_LARGA.format(new Date(`${iso}T00:00:00Z`));

export function crearNota(nota) {
  if (!nota) return crear("span", { class: "sin-nota" }, "Sin nota");
  return crear("span", { class: "nota", role: "img", "aria-label": `${textoNota(nota)} de 5 estrellas`, style: `--n:${nota}` });
}

/** El póster de TMDB o, si no hay o falla, una carátula dibujada con el título. */
export function crearCaratula(peli, tamano = "w342") {
  const caja = crear("div", { class: "caratula" });
  const dibujar = () => {
    const largo = peli.titulo.length > 28 ? "muy-largo" : peli.titulo.length > 14 ? "largo" : null;
    caja.replaceChildren(dibujarCaratula(peli), crear("span", { class: largo, "aria-hidden": "true" }, peli.titulo));
  };
  if (!peli.poster) dibujar();
  else {
    // Si el póster tarda, mientras tanto se ve la carátula dibujada.
    const tarda = setTimeout(dibujar, 800);
    const img = crear("img", { alt: "", width: 342, height: 513, decoding: "async" });
    img.addEventListener("load", () => { clearTimeout(tarda); caja.replaceChildren(img); }, { once: true });
    img.addEventListener("error", () => { clearTimeout(tarda); dibujar(); }, { once: true });
    img.src = `https://image.tmdb.org/t/p/${tamano}${peli.poster}`;
    caja.append(img);
  }
  return caja;
}
