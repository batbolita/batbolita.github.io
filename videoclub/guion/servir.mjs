// Servidor para ver la web en local: npm run ver
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, normalize, join } from "node:path";
import { fileURLToPath } from "node:url";

const WEB = fileURLToPath(new URL("../web", import.meta.url));
const PUERTO = Number(process.env.PORT) || 8080;
const TIPOS = {
  ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript",
  ".json": "application/json", ".woff2": "font/woff2", ".svg": "image/svg+xml", ".txt": "text/plain; charset=utf-8",
};

createServer(async (pedido, respuesta) => {
  const ruta = normalize(decodeURIComponent(new URL(pedido.url, "http://x").pathname));
  try {
    const archivo = join(WEB, ruta.endsWith("/") || ruta.endsWith("\\") ? "index.html" : ruta);
    const datos = await readFile(archivo);
    respuesta.writeHead(200, { "Content-Type": TIPOS[extname(archivo)] ?? "application/octet-stream" }).end(datos);
  } catch {
    respuesta.writeHead(404).end("No está");
  }
}).listen(PUERTO, "127.0.0.1", () => console.log(`El videoclub está abierto en http://localhost:${PUERTO}`));
