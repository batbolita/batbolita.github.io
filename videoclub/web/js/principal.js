import { colocar, elegirFavoritas, existeOrden, filtrar, indexar, textoNota, ultimaVez } from "./almacen.js";
import { aspectoDelLomo, dibujarGato, gometDe } from "./dibujos.js";
import { crear, crearCaratula, crearNota, fechaLarga } from "./piezas.js";
import { prepararFicha, sacar } from "./ficha.js";

const $ = (id) => document.getElementById(id);
const estanterias = $("estanterias");

// ---------- Lo que se recuerda entre visitas ----------

const CAJON = "videoclub";
const gustos = { orden: "nota", reves: false, lista: false };
try {
  const guardado = JSON.parse(localStorage.getItem(CAJON)) ?? {};
  if (existeOrden(guardado.orden)) gustos.orden = guardado.orden;
  gustos.reves = guardado.reves === true;
  gustos.lista = guardado.lista === true;
} catch { /* sin guardado también se puede curiosear */ }

function recordar() {
  try { localStorage.setItem(CAJON, JSON.stringify(gustos)); } catch { /* da igual */ }
}

// ---------- Estado ----------

let peliculas = [];
let enOrden = []; // las cintas a la vista, en el orden en que están colocadas
let botones = new Map(); // id de la peli -> su botón
let fuera = null; // la cinta que está sacada
let favoritas = [];
const botonesVitrina = new Map();
let enVitrina = false; // si la cinta sacada sale de la vitrina y no de una balda

// ---------- Estanterías ----------

/** En el lomo caben dos líneas; lo que sobra se corta por una palabra entera. */
const recortar = (titulo) => (titulo.length <= 32 ? titulo : `${titulo.slice(0, 31).replace(/[\s,;:.]+\S*$/, "")}…`);

const tallaDeCartel = ({ length: n }) => (n > 19 ? "muy-largo" : n > 16 ? "largo" : n > 12 ? "medio" : null);

function crearLomo(peli) {
  const { fondo, letra, detalle, modelo, alto } = aspectoDelLomo(peli);
  const largo = peli.titulo.length;
  const etiqueta = [peli.titulo, peli.anio, peli.nota ? `${textoNota(peli.nota)} de 5` : "sin nota"].filter(Boolean).join(", ");
  const boton = crear("button", {
    type: "button", class: "lomo", tabindex: "-1", "data-id": peli.id, "data-modelo": modelo, "data-alto": alto,
    "aria-label": etiqueta, title: peli.titulo,
    style: `--fondo:${fondo};--letra:${letra};--detalle:${detalle};--gomet:${gometDe(peli.generos?.[0])}`,
  }, crear("span", { class: largo > 15 ? "largo" : largo > 12 ? "medio" : null }, recortar(peli.titulo)));
  botones.set(peli.id, boton);
  return crear("li", {}, boton);
}

function pintarEstanterias(secciones) {
  const mueble = crear("ul", { class: "mueble", "aria-label": "Estanterías", "aria-describedby": "ayuda" });
  secciones.forEach((seccion, i) => {
    mueble.append(crear("li", { class: "separador", id: `seccion-${i}`, "data-color": i % 3 },
      crear("h2", { class: tallaDeCartel(seccion.rotulo) }, seccion.rotulo),
      crear("span", { "aria-label": `${seccion.cintas.length} cintas` }, String(seccion.cintas.length))));
    mueble.append(...seccion.cintas.map(crearLomo));
  });
  mueble.append(crear("li", { class: "gato", "aria-hidden": "true" }, dibujarGato()));
  estanterias.replaceChildren(crear("div", { class: "armazon" }, mueble));
  mueble.querySelector(".lomo").tabIndex = 0;
}

// Las estanterías son una sola parada del tabulador; dentro se anda con las flechas.
estanterias.addEventListener("keydown", (e) => {
  const lomo = e.target.closest(".lomo");
  if (!lomo || e.ctrlKey || e.metaKey || e.altKey) return;
  const todos = [...botones.values()];
  const i = todos.indexOf(lomo);
  const destino = {
    ArrowRight: () => todos[i + 1],
    ArrowLeft: () => todos[i - 1],
    ArrowDown: () => vecinoDeBalda(todos, lomo, 1),
    ArrowUp: () => vecinoDeBalda(todos, lomo, -1),
    Home: () => todos[0],
    End: () => todos.at(-1),
  }[e.key];
  if (!destino) return;
  e.preventDefault();
  destino()?.focus();
});
estanterias.addEventListener("focusin", (e) => {
  if (!e.target.matches(".lomo")) return;
  estanterias.querySelector('.lomo[tabindex="0"]')?.setAttribute("tabindex", "-1");
  e.target.tabIndex = 0;
});

/** La cinta más cercana de la balda de arriba o de abajo. */
function vecinoDeBalda(todos, lomo, paso) {
  const sitio = lomo.parentElement;
  let mejor = null;
  let balda = null;
  for (let i = todos.indexOf(lomo) + paso; todos[i]; i += paso) {
    const otro = todos[i].parentElement;
    if (otro.offsetTop === sitio.offsetTop) continue;
    balda ??= otro.offsetTop;
    if (otro.offsetTop !== balda) break;
    const distancia = Math.abs(otro.offsetLeft - sitio.offsetLeft);
    if (!mejor || distancia < mejor.distancia) mejor = { boton: todos[i], distancia };
  }
  return mejor?.boton;
}

// ---------- Lista ----------

function pintarLista(secciones) {
  const tabla = crear("table", { class: "lista" },
    crear("thead", {}, crear("tr", {}, ...["Título", "Año", "Dirección", "Nota", "Vista"].map((t) => crear("th", { scope: "col" }, t)))));
  secciones.forEach((seccion, i) => {
    const cuerpo = crear("tbody", {}, crear("tr", { class: "seccion", id: `seccion-${i}` },
      crear("th", { scope: "rowgroup", colspan: 5 }, `${seccion.rotulo} (${seccion.cintas.length})`)));
    for (const p of seccion.cintas) {
      const boton = crear("button", { type: "button", "data-id": p.id }, p.titulo);
      botones.set(p.id, boton);
      const fecha = ultimaVez(p);
      cuerpo.append(crear("tr", {},
        crear("td", {}, boton),
        crear("td", {}, p.anio ? String(p.anio) : ""),
        crear("td", {}, p.directores?.join(", ") ?? ""),
        crear("td", {}, p.nota ? textoNota(p.nota) : "Sin nota"),
        crear("td", {}, fecha ? fechaLarga(fecha) : "")));
    }
    tabla.append(cuerpo);
  });
  estanterias.replaceChildren(tabla);
}

// ---------- Pintar lo que toque ----------

function pintar() {
  const texto = $("buscar").value.trim();
  const secciones = colocar(filtrar(peliculas, texto), gustos.orden, gustos.reves);
  enOrden = secciones.flatMap((s) => s.cintas);
  botones = new Map();

  $("orden").value = gustos.orden;
  $("reves").setAttribute("aria-pressed", gustos.reves);
  $("vista").setAttribute("aria-pressed", gustos.lista);
  $("ir").replaceChildren(crear("option", { value: "" }, "Sección"),
    ...secciones.map((s, i) => crear("option", { value: i }, `${s.rotulo} (${s.cintas.length})`)));
  $("ir").disabled = !enOrden.length;

  const n = enOrden.length;
  const cuantas = n === 1 ? "1 cinta" : `${n.toLocaleString("es-ES")} cintas`;
  if (!n) {
    $("cuenta").textContent = texto
      ? `No tengo nada con «${texto}». Prueba con otro título, un director, un año o un género.`
      : "Las estanterías están vacías: falta pasar el guion con la exportación de Letterboxd.";
    estanterias.replaceChildren();
    return;
  }
  $("cuenta").textContent = texto ? `${cuantas} con «${texto}»` : `${cuantas} en las estanterías`;
  if (gustos.lista) pintarLista(secciones);
  else pintarEstanterias(secciones);
}

function pintarVitrina() {
  favoritas = elegirFavoritas(peliculas);
  if (!favoritas.length) return;
  $("favoritas").replaceChildren(...favoritas.map((p) => {
    const boton = crear("button", { type: "button", "aria-label": [p.titulo, p.anio].filter(Boolean).join(", ") }, crearCaratula(p));
    boton.addEventListener("click", () => {
      enVitrina = true;
      sacar(p, favoritas);
    });
    botonesVitrina.set(p.id, boton);
    return crear("li", {}, boton, crearNota(p.nota));
  }));
  $("vitrina").hidden = false;
}

// ---------- Mandos ----------

let espera;
$("buscar").addEventListener("input", () => {
  clearTimeout(espera);
  espera = setTimeout(pintar, 120);
});
$("mostrador").addEventListener("submit", (e) => {
  e.preventDefault();
  clearTimeout(espera);
  pintar();
});
$("orden").addEventListener("change", (e) => { gustos.orden = e.target.value; recordar(); pintar(); });
$("reves").addEventListener("click", () => { gustos.reves = !gustos.reves; recordar(); pintar(); });
$("vista").addEventListener("click", () => { gustos.lista = !gustos.lista; recordar(); pintar(); });
$("ir").addEventListener("change", (e) => {
  if (e.target.value === "") return;
  document.getElementById(`seccion-${e.target.value}`)?.scrollIntoView({ block: "start" });
  e.target.value = "";
});

estanterias.addEventListener("click", (e) => {
  const boton = e.target.closest("button[data-id]");
  if (!boton) return;
  enVitrina = false;
  sacar(enOrden.find((p) => p.id === boton.dataset.id), enOrden);
});

// El mostrador se queda pegado arriba: al saltar o moverse con el teclado, que no tape las cintas.
new ResizeObserver(() => {
  document.documentElement.style.setProperty("--mostrador", `${$("mostrador").offsetHeight}px`);
}).observe($("mostrador"));

// ---------- Abrir ----------

async function abrir() {
  const respuesta = await fetch("datos/peliculas.json");
  if (!respuesta.ok) throw new Error(`peliculas.json: ${respuesta.status}`);
  const datos = await respuesta.json();
  peliculas = datos.peliculas;
  indexar(peliculas);

  $("aviso-muestra").hidden = !datos.muestra;
  if (!datos.muestra) $("actualizado").textContent = `Puestas al día el ${fechaLarga(datos.generado)}.`;
  $("credito-tmdb").hidden = !datos.tmdbHasta;

  prepararFicha({
    muestra: Boolean(datos.muestra),
    origen: (peli) => (enVitrina ? botonesVitrina : botones).get(peli.id),
    cambio: (peli) => {
      fuera?.classList.remove("sacada");
      fuera = peli && !enVitrina && !gustos.lista ? botones.get(peli.id) : null;
      fuera?.classList.add("sacada");
    },
  });
  pintarVitrina();
  pintar();
}

abrir().catch((error) => {
  console.error(error);
  $("cuenta").textContent = "No he podido traer las cintas. Recarga la página para volver a intentarlo.";
});
