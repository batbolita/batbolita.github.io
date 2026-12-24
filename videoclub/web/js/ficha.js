// Sacar una cinta: la caja sale de la estantería, gira y enseña la carátula y la ficha.
import { crear, crearCaratula, crearNota, fechaLarga } from "./piezas.js";
import { aspectoDelLomo, gometDe } from "./dibujos.js";
import { textoNota } from "./almacen.js";

const $ = (id) => document.getElementById(id);
const dialogo = $("ficha");
const sinAnimaciones = matchMedia("(prefers-reduced-motion: reduce)");
const PAISES = new Intl.DisplayNames("es", { type: "region", fallback: "code" });

let cintas = [];
let actual = -1;
let esMuestra = false;
let origenDe = () => null;
let alCambiar = () => {};

/** `origen(peli)` devuelve el lomo del que sale la cinta; `cambio(peli | null)` avisa de cuál está fuera. */
export function prepararFicha({ muestra, origen, cambio }) {
  esMuestra = muestra;
  origenDe = origen;
  alCambiar = cambio;
}

export function sacar(peli, lista) {
  cintas = lista;
  actual = lista.indexOf(peli);
  const desde = origenDe(peli)?.getBoundingClientRect();
  mostrar();
  dialogo.showModal();
  dialogo.scrollTop = 0;
  $("devolver").focus({ preventScroll: true });
  animarSalida(desde);
}

function mostrar() {
  const peli = cintas[actual];
  $("caja").replaceChildren(crearLomoDeCaja(peli), crearCaratula(peli));
  $("carton").replaceChildren(...rellenarCarton(peli));
  $("anterior").disabled = actual <= 0;
  $("siguiente").disabled = actual >= cintas.length - 1;
  alCambiar(peli);
}

function pasar(paso) {
  if (!cintas[actual + paso]) return;
  actual += paso;
  mostrar();
  // Si el botón pulsado se apaga al llegar al final, el foco no puede perderse.
  if (document.activeElement?.disabled || document.activeElement === document.body) $("devolver").focus();
}

function crearLomoDeCaja(peli) {
  const { fondo } = aspectoDelLomo(peli);
  return crear("div", { class: "canto", "aria-hidden": "true", style: `--fondo:${fondo}` });
}

const enHoras = (min) => (min < 60 ? `${min} min` : `${Math.floor(min / 60)} h${min % 60 ? ` ${min % 60} min` : ""}`);
/** Algunos países de TMDB ya no existen y el navegador no siempre los sabe nombrar. */
const nombrePais = (codigo) => {
  const antiguos = { SU: "Unión Soviética", XC: "Checoslovaquia", XG: "Alemania Oriental", YU: "Yugoslavia" };
  try { return antiguos[codigo] ?? PAISES.of(codigo); } catch { return codigo; }
};

/** Las de la exportación traen un código corto; las del RSS, el nombre de su página. */
const enlaceDe = ({ id }) => (id.startsWith("film/") ? `https://letterboxd.com/${encodeURI(id)}/` : `https://boxd.it/${encodeURIComponent(id)}`);

function rellenarCarton(peli) {
  const datos = [
    ["Año", peli.anio],
    [peli.directores?.length > 1 ? "Dirigen" : "Dirige", peli.directores?.join(", ")],
    ["Género", peli.generos?.length && crear("span", { class: "generos" }, ...peli.generos.map((g) =>
      crear("span", {}, crear("i", { style: `--gomet:${gometDe(g)}` }), g)))],
    ["País", peli.paises?.map(nombrePais).join(", ")],
    ["Dura", peli.duracion && enHoras(peli.duracion)],
  ].filter(([, valor]) => valor);

  const veces = peli.vistas.length;
  return [
    crear("h2", { id: "ficha-titulo", class: peli.titulo.length > 18 ? "largo" : null }, peli.titulo),
    peli.otroTitulo && crear("p", { class: "otro-titulo" }, peli.otroTitulo),
    crear("div", { class: "mi-nota" }, crearNota(peli.nota), peli.nota && crear("b", { "aria-hidden": "true" }, textoNota(peli.nota))),
    crear("h3", {}, veces > 1 ? `La he visto ${veces} veces` : "Cuándo la vi"),
    veces
      ? crear("ul", { class: "sellos" }, ...peli.vistas.map((v) => crear("li", {},
          crear("time", { datetime: v.fecha }, fechaLarga(v.fecha)),
          v.nota && v.nota !== peli.nota && crear("small", {}, `Entonces le puse un ${textoNota(v.nota)}`))))
      : crear("p", {}, "No apunté la fecha."),
    peli.resena && crear("h3", {}, "Lo que escribí"),
    peli.resena && crear("p", { class: "resena" }, peli.resena),
    datos.length && crear("dl", {}, ...datos.map(([nombre, valor]) => crear("div", {}, crear("dt", {}, nombre), crear("dd", {}, valor)))),
    !esMuestra && crear("p", {}, crear("a", { href: enlaceDe(peli) }, "Ver en Letterboxd")),
  ].filter(Boolean);
}

/** La caja viaja desde el hueco del lomo, de canto, y se gira hasta enseñar la carátula. */
function animarSalida(desde) {
  if (!desde || sinAnimaciones.matches) return;
  const caja = $("caja");
  const hasta = caja.getBoundingClientRect();
  const x = desde.left + desde.width / 2 - (hasta.left + hasta.width / 2);
  const y = desde.top + desde.height / 2 - (hasta.top + hasta.height / 2);
  const escala = desde.height / hasta.height;
  caja.animate(
    [
      { transform: `translate(${x}px, ${y}px) scale(${escala}) rotateY(88deg)` },
      { transform: `translate(${x * 0.45}px, ${y * 0.45 - 30}px) scale(${(1 + escala) / 2}) rotateY(75deg)`, offset: 0.45 },
      { transform: "none" },
    ],
    { duration: 520, easing: "steps(14, end)" },
  );
  $("carton").animate([{ opacity: 0 }, { opacity: 0, offset: 0.6 }, { opacity: 1 }], { duration: 560 });
}

$("anterior").addEventListener("click", () => pasar(-1));
$("siguiente").addEventListener("click", () => pasar(1));
$("devolver").addEventListener("click", () => dialogo.close());
dialogo.addEventListener("click", (e) => { if (e.target === dialogo) dialogo.close(); });
dialogo.addEventListener("keydown", (e) => {
  if (e.key === "ArrowLeft") pasar(-1);
  else if (e.key === "ArrowRight") pasar(1);
  else return;
  e.preventDefault();
});
dialogo.addEventListener("close", () => {
  const peli = cintas[actual];
  alCambiar(null);
  origenDe(peli)?.focus();
});
