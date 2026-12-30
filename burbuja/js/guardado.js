// Lo que se recuerda entre visitas: los cinco mejores de cada juego, tus
// iniciales y si quieres sonido. Si localStorage falla, se juega igual.

const CLAVE = 'recreativos:v1';
export const estado = { sonido: true, letras: 'AAA', ultimo: '', records: {} };

const cuenta = (v) => (Number.isFinite(v) && v > 0 ? Math.min(Math.floor(v), 9999999) : 0);
const letras = (v) => (/^[A-ZÑ]{3}$/.test(v) ? v : 'AAA');

function aplicar(d) {
  if (!d || typeof d !== 'object') return;
  estado.sonido = d.sonido !== false;
  estado.letras = letras(d.letras);
  estado.ultimo = typeof d.ultimo === 'string' ? d.ultimo.slice(0, 20) : '';
  if (!d.records || typeof d.records !== 'object') return;
  for (const [id, lista] of Object.entries(d.records)) {
    if (!/^[a-z]{1,20}$/.test(id) || !Array.isArray(lista)) continue;
    estado.records[id] = lista.map((r) => ({ n: letras(r?.n), p: cuenta(r?.p) })).filter((r) => r.p).sort((a, b) => b.p - a.p).slice(0, 5);
  }
}

export function cargar() {
  try { aplicar(JSON.parse(localStorage.getItem(CLAVE))); } catch { /* se empieza de cero */ }
}

export function guardar() {
  try { localStorage.setItem(CLAVE, JSON.stringify(estado)); } catch { /* sin guardado */ }
}

export const records = (id) => estado.records[id] || [];
export const mejor = (id) => records(id)[0]?.p || 0;
export const entra = (id, p) => p > 0 && (records(id).length < 5 || p > records(id)[4].p);

// Devuelve el puesto conseguido, empezando en 0
export function apuntar(id, n, p) {
  // Otra pestaña puede haber guardado algo entretanto
  try { const d = JSON.parse(localStorage.getItem(CLAVE)); if (d?.records) aplicar({ ...estado, records: d.records }); } catch { /* nada */ }
  const nuevo = { n: letras(n), p: cuenta(p) };
  estado.records[id] = [...records(id), nuevo].sort((a, b) => b.p - a.p).slice(0, 5);
  guardar();
  return estado.records[id].indexOf(nuevo);
}
