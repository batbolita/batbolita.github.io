// Junta teclado, ratón, dedos y botones de pantalla en un solo mando.

const TECLA = { ArrowLeft: 'izq', KeyA: 'izq', ArrowRight: 'der', KeyD: 'der', ArrowUp: 'arr', KeyW: 'arr', ArrowDown: 'aba', KeyS: 'aba', Space: 'a', KeyZ: 'a', Enter: 'a', KeyJ: 'a', KeyX: 'b', KeyK: 'b', ShiftLeft: 'b', ShiftRight: 'b' };

export function crearMandos() {
  const hundido = { izq: 0, der: 0, arr: 0, aba: 0, a: 0, b: 0 }; // cuántos lo pulsan a la vez
  const toque = {}; let letra = '';
  // x0, y0: donde empezó la pulsación. Un gesto rápido puede caber en un fotograma.
  const raton = { x: 112, y: 144, x0: 112, y0: 144, abajo: false, mueve: false, pulsa: false, suelta: false, derecho: false };
  const M = { tactil: matchMedia('(pointer: coarse)').matches, hundido };

  M.pulsa = (b) => { if (!hundido[b]) toque[b] = true; hundido[b] += 1; };
  M.suelta = (b) => { hundido[b] = Math.max(0, hundido[b] - 1); };
  M.toca = (b) => { toque[b] = true; };
  M.limpia = () => { for (const b in hundido) hundido[b] = 0; for (const b in toque) delete toque[b]; Object.assign(raton, { abajo: false, mueve: false, pulsa: false, suelta: false, derecho: false }); teclas.clear(); letra = ''; };

  const teclas = new Set();
  // Devuelve true si la tecla era del juego
  M.tecla = (e, baja, escribiendo) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return false;
    if (baja && escribiendo && /^[a-zñ]$/i.test(e.key)) { letra = e.key.toUpperCase(); return true; }
    const b = TECLA[e.code]; if (!b) return false;
    if (baja) { if (!teclas.has(e.code)) { teclas.add(e.code); M.pulsa(b); } } else if (teclas.delete(e.code)) M.suelta(b);
    return true;
  };

  // Gestos sobre la pantalla. gesto: 'uno' (uno por toque), 'sigue' (al cambiar
  // de rumbo) o 'paso' (uno cada pocos píxeles, para mover piezas).
  let g = null;
  M.puntero = (tipo, x, y, e, { cruz, gesto = 'uno' }) => {
    if (tipo === 'baja') {
      if (e.button === 2) { raton.x = x; raton.y = y; raton.derecho = true; return; }
      g = { x, y, x0: x, y0: y, t: performance.now(), d: '', n: 0 };
      Object.assign(raton, { x, y, x0: x, y0: y, abajo: true, pulsa: true }); return;
    }
    if (x !== raton.x || y !== raton.y) { raton.x = x; raton.y = y; raton.mueve = true; }
    if (tipo === 'mueve' && g && cruz) {
      const dx = x - g.x, dy = y - g.y, lado = Math.abs(dx) > Math.abs(dy), l = lado ? Math.abs(dx) : Math.abs(dy), d = lado ? (dx < 0 ? 'izq' : 'der') : (dy < 0 ? 'arr' : 'aba');
      if (gesto === 'paso') { if (lado && l > 13) { M.toca(d); g.x = x; g.y = y; g.n += 1; } } else if (l > 12 && (d !== g.d) && !(gesto === 'uno' && g.n)) { M.toca(d); g.d = d; g.n += 1; }
      if (gesto === 'sigue' && l > 12) { g.x = x; g.y = y; }
    }
    if (tipo === 'sube') {
      if (g && cruz) { const q = performance.now() - g.t; if (gesto === 'paso' && y - g.y0 > 34 && !g.n) M.toca(q < 420 ? 'b' : 'aba'); else if (!g.n && q < 350 && Math.hypot(x - g.x0, y - g.y0) < 9) M.toca('a'); }
      g = null; if (raton.abajo) { raton.abajo = false; raton.suelta = true; }
    }
  };

  // Lo que recibe el juego en este fotograma
  M.lee = () => {
    const m = {
      x: Math.sign(hundido.der) - Math.sign(hundido.izq), y: Math.sign(hundido.aba) - Math.sign(hundido.arr),
      a: hundido.a > 0, b: hundido.b > 0, ap: Boolean(toque.a), bp: Boolean(toque.b), tactil: M.tactil, letra,
      toca: { izq: toque.izq, der: toque.der, arr: toque.arr, aba: toque.aba }, raton: { ...raton },
    };
    for (const b in toque) delete toque[b];
    letra = ''; raton.mueve = raton.pulsa = raton.suelta = raton.derecho = false;
    return m;
  };
  // El mismo mando sin las pulsaciones sueltas, para los pasos de más
  M.sostiene = (m) => ({ ...m, ap: false, bp: false, letra: '', toca: {}, raton: { ...m.raton, mueve: false, pulsa: false, suelta: false, derecho: false } });
  return M;
}
