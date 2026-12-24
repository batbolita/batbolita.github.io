import { colocar, elegirFavoritas, existeOrden, filtrar, indexar, laUltima, textoNota, ultimaVez } from "./almacen.js";
import { aspectoDelLomo, dibujarGato, gometDe } from "./dibujos.js";
import { crear, crearCaratula, crearNota, fechaLarga } from "./piezas.js";
import { montarCalle } from "./calle.js";
import { prepararFicha, sacar } from "./ficha.js";

const $ = (id) => document.getElementById(id);
const estanterias = $("estanterias");

// ---------- Lo que se recuerda entre visitas ----------

const CAJON = "videoclub";
const gustos = { orden: "nota", reves: false, lista: false, lluvia: !matchMedia("(prefers-reduced-motion: reduce)").matches };
try {
  const guardado = JSON.parse(localStorage.getItem(CAJON)) ?? {};
  if (existeOrden(guardado.orden)) gustos.orden = guardado.orden;
  gustos.reves = guardado.reves === true;
  gustos.lista = guardado.lista === true;
  if (typeof guardado.lluvia === "boolean") gustos.lluvia = guardado.lluvia;
} catch { /* sin guardado también se puede curiosear */ }

function recordar() {
  try { localStorage.setItem(CAJON, JSON.stringify(gustos)); } catch { /* da igual */ }
}

// ---------- Estado ----------

let peliculas = [];
let enOrden = []; // las cintas a la vista, en el orden en que están colocadas
let botones = new Map(); // id de la peli -> su botón
const ANCHO_LOMO = 36; // el mismo que --ancho en la hoja de estilos
let piezas = []; // carteles, cintas y gato, en orden y con los huecos que ocupan
let huecos = 0; // los que caben en una balda
let fuera = null; // la cinta que está sacada
let favoritas = [];
const botonesVitrina = new Map();
let enVitrina = false; // si la cinta sacada sale de la vitrina y no de una balda

// ---------- Estanterías ----------

/** En el lomo caben dos líneas; lo que sobra se corta por una palabra entera. */
const recortar = (titulo) => (titulo.length <= 30 ? titulo : `${titulo.slice(0, 29).replace(/[\s,;:.]+\S*$/, "")}…`);

/** El cartel de una sección: lo importante en grande y el resto en pequeño. */
function crearCartel({ rotulo, grande, cintas }, i) {
  const titulo = crear("h2", { class: /\S{10}/.test(rotulo) ? "partir" : null }); // «Documental» no cabe entero
  if (grande) {
    const [antes, despues] = rotulo.split(grande);
    titulo.append(antes, crear("b", { class: grande.length > 3 ? "medio" : null }, grande), despues);
  } else titulo.append(rotulo);
  const n = cintas.length;
  return crear("li", { class: "cartel", id: `seccion-${i}` },
    crear("div", {},
      gustos.orden === "genero" && crear("i", { style: `--gomet:${gometDe(rotulo)}` }),
      titulo,
      crear("p", {}, n === 1 ? "1 cinta" : `${n} cintas`)));
}

function crearLomo(peli) {
  const { fondo, letra, detalle, modelo, alto } = aspectoDelLomo(peli);
  const largo = peli.titulo.length;
  const etiqueta = [peli.titulo, peli.anio, peli.nota ? `${textoNota(peli.nota)} de 5` : "sin nota"].filter(Boolean).join(", ");
  const boton = crear("button", {
    type: "button", class: "lomo", tabindex: "-1", "data-id": peli.id, "data-modelo": modelo, "data-alto": alto,
    "aria-label": etiqueta, title: peli.titulo,
    style: `--fondo:${fondo};--letra:${letra};--detalle:${detalle};--gomet:${peli.generos?.length ? gometDe(peli.generos[0]) : "transparent"}`,
  }, crear("span", { class: largo <= 8 ? "corto" : null }, recortar(peli.titulo)));
  botones.set(peli.id, boton);
  return crear("li", {}, boton);
}

function pintarEstanterias(secciones) {
  piezas = secciones.flatMap((seccion, i) => [
    { ocupa: 2, el: crearCartel(seccion, i) },
    ...seccion.cintas.map((p) => ({ ocupa: 1, el: crearLomo(p) })),
  ]);
  piezas.push({ ocupa: 3, el: crear("li", { class: "gato", "aria-hidden": "true" }, dibujarGato()) });
  repartir();
  estanterias.querySelector(".lomo").tabIndex = 0;
}

/** Llena las baldas de izquierda a derecha. Que sean elementos sueltos deja al navegador saltarse las que no se ven. */
function repartir() {
  huecos = Math.max(3, Math.floor(estanterias.clientWidth / ANCHO_LOMO));
  const baldas = [];
  let libres = 0;
  for (const { ocupa, el } of piezas) {
    if (ocupa > libres) {
      baldas.push(crear("ul", { class: "balda", "aria-label": `Balda ${baldas.length + 1}`, "aria-describedby": "ayuda" }));
      libres = huecos;
    }
    baldas.at(-1).append(el);
    libres -= ocupa;
  }
  estanterias.replaceChildren(crear("div", { class: "mueble" }, ...baldas));
}

new ResizeObserver(() => {
  if (gustos.lista || !piezas.length || !enOrden.length) return;
  if (Math.max(3, Math.floor(estanterias.clientWidth / ANCHO_LOMO)) === huecos) return;
  const conFoco = document.activeElement;
  repartir();
  if (botones.get(conFoco?.dataset?.id) === conFoco) conFoco.focus();
}).observe(estanterias);

// Las estanterías son una sola parada del tabulador; dentro se anda con las flechas.
estanterias.addEventListener("keydown", (e) => {
  const lomo = e.target.closest(".lomo");
  if (!lomo || e.ctrlKey || e.metaKey || e.altKey) return;
  const todos = [...botones.values()];
  const i = todos.indexOf(lomo);
  const destino = {
    ArrowRight: () => todos[i + 1],
    ArrowLeft: () => todos[i - 1],
    ArrowDown: () => vecinoDeBalda(lomo, 1),
    ArrowUp: () => vecinoDeBalda(lomo, -1),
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
function vecinoDeBalda(lomo, paso) {
  const balda = lomo.closest(".balda");
  const otra = paso > 0 ? balda.nextElementSibling : balda.previousElementSibling;
  const x = lomo.getBoundingClientRect().left;
  const lejos = (el) => Math.abs(el.getBoundingClientRect().left - x);
  return [...(otra?.querySelectorAll(".lomo") ?? [])].sort((a, b) => lejos(a) - lejos(b))[0];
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
      ? `No tengo nada con «${texto}». Prueba con otra cosa: ${$("buscar").placeholder.toLowerCase()}.`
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
  if (favoritas.length && !favoritas[0].favorita) $("titulo-vitrina").textContent = "Las que más me han gustado";
  $("favoritas").replaceChildren(...favoritas.map((p) => {
    const boton = crear("button", { type: "button", "aria-label": [p.titulo, p.anio].filter(Boolean).join(", ") }, crearCaratula(p));
    boton.addEventListener("click", () => {
      enVitrina = true;
      sacar(p, favoritas);
    });
    botonesVitrina.set(p.id, boton);
    return crear("li", {}, boton, crearNota(p.nota));
  }));
  const ultima = laUltima(peliculas);
  if (ultima) {
    const boton = crear("button", { type: "button" }, crear("span", { class: "pantalla" }, crearCaratula(ultima)), crear("span", { class: "pie-tele" }, "Lo último que he visto"));
    boton.setAttribute("aria-label", `Lo último que he visto: ${ultima.titulo}`);
    boton.addEventListener("click", () => {
      enVitrina = true;
      sacar(ultima, [ultima]);
    });
    if (!botonesVitrina.has(ultima.id)) botonesVitrina.set(ultima.id, boton);
    $("tele").replaceChildren(boton);
  }
  calle.redibujar();
  if (favoritas.length || ultima) $("vitrina").classList.add("abierto"); // sube la persiana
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

function ponerTiempo() {
  $("tiempo").textContent = gustos.lluvia ? "Parar la lluvia" : "Que llueva";
  calle.llover(gustos.lluvia);
}
$("tiempo").addEventListener("click", () => { gustos.lluvia = !gustos.lluvia; recordar(); ponerTiempo(); });

// El mostrador se queda pegado arriba: al saltar o moverse con el teclado, que no tape las cintas.
new ResizeObserver(() => {
  document.documentElement.style.setProperty("--mostrador", `${$("mostrador").offsetHeight}px`);
}).observe($("mostrador"));

// ---------- Abrir ----------

const calle = montarCalle();
ponerTiempo();

async function abrir() {
  const respuesta = await fetch("datos/peliculas.json");
  if (!respuesta.ok) throw new Error(`peliculas.json: ${respuesta.status}`);
  const datos = await respuesta.json();
  peliculas = datos.peliculas;
  indexar(peliculas);

  const aviso = datos.muestra
    ? "Ahora hay cintas de muestra: las pelis existen, pero las notas y las fechas son inventadas."
    : datos.parcial ? "De momento solo han llegado las últimas que he apuntado. Las demás están en camino." : "";
  $("aviso").textContent = aviso;
  $("aviso").hidden = !aviso;
  if (!datos.muestra) $("actualizado").textContent = `Puestas al día el ${fechaLarga(datos.generado)}.`;
  $("credito-tmdb").hidden = !datos.tmdbHasta;

  // Sin los datos de TMDB no hay director ni género por los que ordenar o buscar.
  const hayFichas = peliculas.some((p) => p.directores?.length || p.generos?.length);
  if (!hayFichas) {
    for (const orden of ["director", "genero"]) $("orden").querySelector(`[value="${orden}"]`).remove();
    if (["director", "genero"].includes(gustos.orden)) gustos.orden = "nota";
    $("buscar").placeholder = "Título o año";
  }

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
