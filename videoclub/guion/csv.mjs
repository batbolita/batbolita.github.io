/** Lee un CSV con cabecera (comillas, comas y saltos de línea dentro de un campo incluidos). */
export function leerCsv(texto) {
  const filas = [];
  let fila = [];
  let campo = "";
  let entreComillas = false;
  const limpio = texto.replace(/^\uFEFF/, "");

  for (let i = 0; i < limpio.length; i++) {
    const c = limpio[i];
    if (entreComillas) {
      if (c !== '"') campo += c;
      else if (limpio[i + 1] === '"') { campo += '"'; i++; }
      else entreComillas = false;
    } else if (c === '"') entreComillas = true;
    else if (c === ",") { fila.push(campo); campo = ""; }
    else if (c === "\n") { fila.push(campo); filas.push(fila); fila = []; campo = ""; }
    else if (c !== "\r") campo += c;
  }
  if (campo || fila.length) { fila.push(campo); filas.push(fila); }

  const [cabecera = [], ...resto] = filas;
  return resto
    .filter((f) => f.some(Boolean))
    .map((f) => Object.fromEntries(cabecera.map((nombre, i) => [nombre.trim(), f[i] ?? ""])));
}
