// Lector de ZIP mínimo: lo justo para sacar los CSV de Letterboxd sin instalar nada.
import { inflateRawSync } from "node:zlib";

const FIN_DEL_DIRECTORIO = 0x06054b50;
const ENTRADA = 0x02014b50;

/** Devuelve un Map con el nombre de cada archivo y una función que lee su texto. */
export function abrirZip(datos) {
  let fin = datos.length - 22;
  while (fin >= 0 && datos.readUInt32LE(fin) !== FIN_DEL_DIRECTORIO) fin--;
  if (fin < 0) throw new Error("El archivo no es un ZIP o está cortado.");

  const total = datos.readUInt16LE(fin + 10);
  let pos = datos.readUInt32LE(fin + 16);
  const archivos = new Map();

  for (let i = 0; i < total; i++) {
    if (datos.readUInt32LE(pos) !== ENTRADA) throw new Error("El índice del ZIP está dañado.");
    const metodo = datos.readUInt16LE(pos + 10);
    const comprimido = datos.readUInt32LE(pos + 20);
    const largoNombre = datos.readUInt16LE(pos + 28);
    const largoExtra = datos.readUInt16LE(pos + 30);
    const largoComentario = datos.readUInt16LE(pos + 32);
    const cabecera = datos.readUInt32LE(pos + 42);
    const nombre = datos.toString("utf8", pos + 46, pos + 46 + largoNombre);

    archivos.set(nombre, () => {
      const inicio =
        cabecera + 30 + datos.readUInt16LE(cabecera + 26) + datos.readUInt16LE(cabecera + 28);
      const trozo = datos.subarray(inicio, inicio + comprimido);
      if (metodo === 0) return trozo.toString("utf8");
      if (metodo === 8) return inflateRawSync(trozo).toString("utf8");
      throw new Error(`No sé descomprimir ${nombre} (método ${metodo}).`);
    });
    pos += 46 + largoNombre + largoExtra + largoComentario;
  }
  return archivos;
}
