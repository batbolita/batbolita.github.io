/* Portfolio msoria.es: el cable que recorre la página, el esquema interactivo y los detalles de la barra */
{
  const $ = (s) => document.querySelector(s);
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ancha = matchMedia('(min-width: 960px)');
  const raiz = document.documentElement;
  const NS = 'http://www.w3.org/2000/svg';
  const nodo = (tipo, attrs = {}, padre) => {
    const n = document.createElementNS(NS, tipo);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (padre) padre.append(n);
    return n;
  };

  /* ---------- Menú en móvil ---------- */
  const botonMenu = $('#abrir-menu');
  const menu = $('#menu');
  const abrirMenu = (on) => {
    botonMenu.setAttribute('aria-expanded', on);
    botonMenu.setAttribute('aria-label', on ? 'Cerrar menú' : 'Abrir menú');
    menu.classList.toggle('abierto', on);
  };
  botonMenu.addEventListener('click', () => abrirMenu(botonMenu.getAttribute('aria-expanded') !== 'true'));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) abrirMenu(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.classList.contains('abierto')) { abrirMenu(false); botonMenu.focus(); } });
  document.addEventListener('click', (e) => { if (!e.target.closest('.barra')) abrirMenu(false); });

  /* ---------- Copiar email ---------- */
  $('#copiar').addEventListener('click', async (e) => {
    const b = e.currentTarget;
    try { await navigator.clipboard.writeText('marcosjsoria@gmail.com'); b.textContent = 'Email copiado'; }
    catch { b.textContent = 'Cópialo a mano'; }
    setTimeout(() => (b.textContent = 'Copiar email'), 2000);
  });
  $('#anio').textContent = new Date().getFullYear();

  /* ---------- Hilos ---------- */
  // Los ocho hilos en orden T568B. El verde va separado a ambos lados del azul, como en un conector real.
  const T568B = [['naranja', 1], ['naranja', 0], ['verde', 1], ['azul', 0], ['azul', 1], ['verde', 0], ['marron', 1], ['marron', 0]];
  const PASO = 5;                                  // separación entre hilos, en unidades del rótulo
  const desvio = (i) => (3.5 - i) * PASO;          // el hilo 1 queda en el lado positivo

  // Recorrido con esquinas redondeadas, desplazado «off» hacia la derecha del sentido de avance.
  // Así los ocho hilos giran en paralelo, cada uno con su radio.
  function pista(pts, radio, off) {
    const dir = pts.slice(1).map((p, i) => {
      const dx = p[0] - pts[i][0], dy = p[1] - pts[i][1], l = Math.hypot(dx, dy) || 1;
      return [dx / l, dy / l];
    });
    const f = (n) => n.toFixed(2);
    let d = `M${f(pts[0][0] - dir[0][1] * off)} ${f(pts[0][1] + dir[0][0] * off)}`;
    for (let i = 1; i < pts.length - 1; i++) {
      const a = dir[i - 1], b = dir[i];
      const giro = Math.sign(a[0] * b[1] - a[1] * b[0]);
      const px = pts[i][0] - (a[1] + b[1]) * off, py = pts[i][1] + (a[0] + b[0]) * off;
      const r = Math.max(radio - off * giro, .1);
      d += `L${f(px - a[0] * r)} ${f(py - a[1] * r)}A${f(r)} ${f(r)} 0 0 ${giro > 0 ? 1 : 0} ${f(px + b[0] * r)} ${f(py + b[1] * r)}`;
    }
    const u = pts.at(-1), v = dir.at(-1);
    return d + `L${f(u[0] - v[1] * off)} ${f(u[1] + v[0] * off)}`;
  }

  const trazo = (padre, d, color, ancho) => {
    const p = nodo('path', { d, 'stroke-width': ancho, pathLength: 1 }, padre);
    p.style.stroke = `var(--${color})`;
    return p;
  };
  // Un hilo: separación del fondo, color y, si es de los blancos, su raya
  function hilo(padre, d, i, paso) {
    const [color, blanco] = T568B[i];
    const l = [trazo(padre, d, 'funda', paso * 1.04), trazo(padre, d, blanco ? 'hilo-blanco' : color, paso * .9)];
    if (blanco) l.push(trazo(padre, d, color, paso * .32));
    return l;
  }
  const revelar = (trazos, p) => trazos.forEach((t) => {
    t.style.visibility = p <= 0 ? 'hidden' : '';
    if (p >= 1) { t.removeAttribute('stroke-dasharray'); t.removeAttribute('stroke-dashoffset'); }
    else { t.setAttribute('stroke-dasharray', '1 1.1'); t.setAttribute('stroke-dashoffset', 1 - p); }
  });

  /* ---------- Rótulo ---------- */
  // Todas las letras de «marcos soria» caben en la altura de la x: H es la altura entre ejes.
  const H = 112, B = H + 20, T = -20;
  const LETRAS = {
    m: { w: 132, t: [[[0, B], [0, 0], [66, 0], [66, B]], [[66, B], [66, 0], [132, 0], [132, B]]] },
    a: { w: 78, t: [[[78, 0], [0, 0], [0, H], [78, H]], [[78, T], [78, B]]] },
    r: { w: 46, t: [[[0, B], [0, 0], [54, 0]]] },
    c: { w: 68, t: [[[72, 0], [0, 0], [0, H], [72, H]]] },
    o: { w: 78, t: [[[39, 0], [78, 0], [78, H], [0, H], [0, 0], [39, 0]]] },
    s: { w: 68, r: 27, t: [[[72, 0], [0, 0], [0, H / 2], [68, H / 2], [68, H], [-4, H]]] },
    i: { w: 0, t: [[[0, B], [0, T]]] },
    // la última a no termina: su trazo de abajo es el cable que sigue por la página
    A: { w: 78, t: [[[78, 0], [0, 0], [0, H], [98, H]], [[78, T], [78, H - 20]]] },
  };
  const LINEAS = ['marcos', 'soriA'];
  const AIRE = 13, SALTO = B + 74;
  const ANCHO = [...LINEAS[0]].reduce((s, l) => s + LETRAS[l].w + 40 + AIRE, -AIRE);
  const ALTO = SALTO + B + 20;

  const svg = $('#cable');
  const rotulo = $('#rotulo');
  let tramos = [], letras = [], avance = 0, meta = 0, cuadro = 0, entrada = false, enchufar = () => {};

  function medidas() {
    const vw = raiz.clientWidth, vh = innerHeight;
    const e = ancha.matches
      ? Math.max(.72, Math.min(1.5, (vw - 136) / (ANCHO + 80), (vh - 420) / ALTO))
      : Math.min(1, (vw - 40) / ANCHO);
    // en tabletas el rótulo puede ser grande sin que el cable se coma el margen
    const esc = ancha.matches ? e : Math.min(e, .8);
    raiz.style.setProperty('--cinta', `${(40 * esc).toFixed(2)}px`);
    raiz.style.setProperty('--rotulo-an', `${(ANCHO * esc).toFixed(1)}px`);
    raiz.style.setProperty('--rotulo-al', `${(ALTO * esc).toFixed(1)}px`);
    return esc;
  }

  function montar() {
    const esc = medidas();
    const paso = PASO * esc, cinta = 40 * esc, radio = 38 * esc;
    const vw = raiz.clientWidth;
    const y0 = scrollY;
    const caja = (s) => { const r = $(s).getBoundingClientRect(); return { x: r.left, y: r.top + y0, w: r.width, h: r.height, d: r.right, b: r.bottom + y0 }; };
    const env = caja('#destacado');
    const xI = ancha.matches ? env.x + 24 + cinta / 2 : 8 + cinta / 2;
    const xD = ancha.matches ? env.d - 24 - cinta / 2 : vw - 10 - cinta / 2;
    const rot = caja('#rotulo');
    const puerto = caja('#puerto');

    svg.replaceChildren();
    svg.setAttribute('width', vw);
    svg.setAttribute('height', Math.round(puerto.y + 40));
    tramos = []; letras = [];

    /* Rótulo */
    const gRot = nodo('g', { transform: `translate(${(rot.x + 20 * esc).toFixed(2)} ${(rot.y + 20 * esc).toFixed(2)}) scale(${esc.toFixed(4)})` }, svg);
    let salida = [0, 0], led;
    LINEAS.forEach((linea, k) => {
      let x = 0;
      for (const l of linea) {
        const def = LETRAS[l], y = k * SALTO;
        const g = nodo('g', { class: 'letra' }, gRot);
        const trazosLetra = def.t.map((pts) => {
          const mov = pts.map(([a, b]) => [a + x, b + y]);
          return T568B.map((_, i) => hilo(g, pista(mov, def.r || 33, desvio(i)), i, PASO));
        });
        letras.push({ g, trazos: trazosLetra });
        if (l === 'i') led = nodo('rect', { x: x - 20, y: y - 56, width: 40, height: 24, rx: 4, fill: 'var(--tinta)' }, gRot);
        if (l === 'A') salida = [rot.x + (20 + x + 96) * esc, rot.y + (20 + y + H) * esc];
        x += def.w + 40 + AIRE;
      }
    });
    letras.led = led;

    /* Tramos del cable por la página */
    const recto = (pts, largo) => {
      const g = nodo('g', {}, svg);
      const t = T568B.flatMap((_, i) => hilo(g, pista(pts, radio, desvio(i) * esc), i, paso));
      const l = pts.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);
      tramos.push({ y0: pts[0][1], y1: pts.at(-1)[1], largo: largo || l, pon: (p) => revelar(t, p) });
    };
    const R = Math.ceil(radio * 1.02);
    let x = xD, y = Math.round(salida[1]) + R;
    recto([salida, [xD, salida[1]], [xD, y]]);
    const baja = (hasta) => { if (hasta > y + 1) { recto([[x, y - 1.5], [x, hasta]]); y = hasta; } };
    const cruza = (id, destino) => {
      const c = caja(id), yc = Math.round(c.y + c.h / 2);
      baja(yc - R);
      recto([[x, y - 1.5], [x, yc], [destino, yc], [destino, yc + R]]);
      x = destino; y = yc + R;
    };

    if (ancha.matches) {
      pares(caja('#pares'));
      cruza('#cruce-1', xD);
      cruza('#cruce-2', xI);
    } else cruza('#cruce-0', xI);

    // Final: hasta el puerto del equipo de contacto
    const px = puerto.x + puerto.w / 2;
    cruza('#cruce-3', px);
    baja(puerto.y - cinta);
    enchufar = conector(px, puerto.y, cinta, paso);

    /* El cable se abre en pares, uno por área, y se vuelve a juntar */
    function pares(c) {
      const yE = Math.round(c.y + cinta / 2), yS = Math.round(c.b - cinta / 2);
      const cols = [...document.querySelectorAll('.par')].map((n) => n.getBoundingClientRect().left + cinta * .4);
      const columna = { naranja: 0, azul: 1, verde: 2, marron: 3 };
      const amp = paso * 1.5, rp = cinta * .5;
      const yT = Math.round(yE + cinta / 2 + rp + 4), yF = Math.round(yS - cinta / 2 - rp - 4);
      baja(yE - R);
      const g1 = nodo('g', {}, svg), g2 = nodo('g', {}, svg), g3 = nodo('g', {}, svg);
      const ent = [], sal = [];
      const f = (n) => n.toFixed(2);
      T568B.forEach(([color], i) => {
        const o = desvio(i) * esc;
        const cx = cols[columna[color]];
        const primero = T568B.findIndex((h) => h[0] === color) === i;     // el de arriba baja por la izquierda
        const xw = cx + (primero ? -amp : amp);
        const r1 = radio - o, r2 = primero ? rp + amp : rp - amp;
        ent.push(...hilo(g1, `M${f(xD - o)} ${f(y - 1.5)}L${f(xD - o)} ${f(yE - o - r1)}A${f(r1)} ${f(r1)} 0 0 1 ${f(xD - o - r1)} ${f(yE - o)}L${f(xw + r2)} ${f(yE - o)}A${f(r2)} ${f(r2)} 0 0 0 ${f(xw)} ${f(yE - o + r2)}L${f(xw)} ${f(yT)}`, i, paso));
        const r3 = primero ? rp - amp : rp + amp, r4 = radio + o;
        sal.push(...hilo(g3, `M${f(xw)} ${f(yF)}L${f(xw)} ${f(yS - o - r3)}A${f(r3)} ${f(r3)} 0 0 1 ${f(xw - r3)} ${f(yS - o)}L${f(xI - o + r4)} ${f(yS - o)}A${f(r4)} ${f(r4)} 0 0 0 ${f(xI - o)} ${f(yS - o + r4)}L${f(xI - o)} ${f(yS + R)}`, i, paso));
      });
      // Trenzado: dos ondas opuestas que se turnan por encima
      const vueltas = 2 * Math.max(1, Math.round((yF - yT) / (paso * 15)));
      const onda = (cx, s, a, b) => {
        let d = '';
        const n = Math.max(6, Math.round((b - a) * 14));
        for (let k = 0; k <= n; k++) {
          const u = a + (b - a) * k / n;
          d += `${k ? 'L' : 'M'}${f(cx + s * amp * Math.cos(u * Math.PI))} ${f(yT - 1 + (yF - yT + 2) * u / vueltas)}`;
        }
        return d;
      };
      Object.entries(columna).forEach(([color, k]) => {
        const [a, b] = T568B.map((h, i) => (h[0] === color ? i : -1)).filter((i) => i >= 0);
        hilo(g2, onda(cols[k], -1, 0, vueltas), a, paso);
        hilo(g2, onda(cols[k], 1, 0, vueltas), b, paso);
        for (let v = 0; v < vueltas; v += 2) hilo(g2, onda(cols[k], -1, v + .14, v + .86), a, paso);
      });
      const clip = nodo('clipPath', { id: 'corte' }, svg);
      const rect = nodo('rect', { x: 0, y: yT - 2, width: vw, height: 0 }, clip);
      g2.setAttribute('clip-path', 'url(#corte)');
      tramos.push({ y0: y, y1: yT, largo: 1200, pon: (p) => revelar(ent, p) });
      tramos.push({ y0: yT, y1: yF, largo: yF - yT, pon: (p) => rect.setAttribute('height', (yF - yT + 4) * p) });
      tramos.push({ y0: yF, y1: yS + R, largo: 1200, pon: (p) => revelar(sal, p) });
      x = xI; y = yS + R;
    }

    tramos.total = tramos.reduce((s, t) => s + t.largo, 0);
    if (quieto) { avance = meta = tramos.total; }
    else if (avance > 0) avance = objetivo();       // al cambiar de tamaño no se vuelve a dibujar desde cero
    meta = Math.max(avance, entrada ? objetivo() : 0);
    pintar();
    arrancar();
  }

  /* Conector RJ45, transparente para que se vean los hilos */
  function conector(px, py, c, paso) {
    const w = c * 1.36, h = c * 1.75, x = px - w / 2;
    const g = nodo('g', {}, svg);
    const pieza = (a) => { const r = nodo('rect', a, g); return r; };
    pieza({ x: px - c * .24, y: py - h - c * .2, width: c * .48, height: c * .5, rx: c * .06, fill: 'var(--placa)', stroke: 'var(--tinta)', 'stroke-width': c * .045 });
    pieza({ x, y: py - h, width: w, height: h + 4, rx: c * .1, fill: 'var(--placa)', stroke: 'var(--tinta)', 'stroke-width': c * .045 });
    T568B.forEach((_, i) => hilo(g, `M${px - desvio(i) / PASO * paso} ${py - h + c * .2}V${py - c * .46}`, i, paso));
    T568B.forEach((_, i) => pieza({ x: px - desvio(i) / PASO * paso - paso * .32, y: py - c * .5, width: paso * .64, height: c * .5, fill: '#d9a520' }));
    pieza({ x: x + c * .1, y: py - h * .56, width: w - c * .2, height: c * .13, fill: 'var(--tinta)', opacity: .22 });
    g.style.transition = 'transform .28s cubic-bezier(.5, 0, .2, 1.35)';
    return (on) => {
      g.style.transform = on ? `translateY(${c * .12}px)` : `translateY(${-c * .22}px)`;
      document.querySelector('.equipo').classList.toggle('enlazado', on);
      $('#estado').textContent = on ? 'Enlace activo' : 'Sin enlace';
    };
  }

  /* ---------- Avance con el desplazamiento ---------- */
  function objetivo() {
    const punta = scrollY + innerHeight * .8;
    if (scrollY + innerHeight >= raiz.scrollHeight - 8) return tramos.total;
    let s = 0;
    for (const t of tramos) {
      const p = Math.min(1, Math.max(0, (punta - t.y0) / Math.max(1, t.y1 - t.y0)));
      s += t.largo * p;
      if (p < 1) break;
    }
    return s;
  }
  function pintar() {
    let s = avance;
    for (const t of tramos) {
      const p = Math.min(1, Math.max(0, s / t.largo));
      if (p !== t.p) { t.pon(p); t.p = p; }
      s -= t.largo;
    }
    enchufar(avance >= tramos.total - 1);
  }
  function paso() {
    cuadro = 0;
    const falta = meta - avance;
    if (falta <= 0) return;
    avance = falta < 2 ? meta : avance + Math.max(2, falta * .085);
    pintar();
    arrancar();
  }
  function arrancar() { if (!cuadro && meta > avance) cuadro = requestAnimationFrame(paso); }
  function seguir() {
    if (!entrada || quieto) return;
    meta = Math.max(meta, objetivo());               // el cable no se recoge al subir
    arrancar();
  }
  addEventListener('scroll', seguir, { passive: true });

  /* ---------- Entrada: el nombre se cablea letra a letra ---------- */
  const animarLetra = (l, espera, dura) => l.trazos.flat(2).forEach((t) => {
    const parte = l.trazos.findIndex((tr) => tr.flat().includes(t));
    const i = l.trazos[parte].findIndex((h) => h.includes(t));
    t.setAttribute('stroke-dasharray', '1 1.1');
    const a = t.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: dura, delay: espera + parte * dura * .35 + i * 22, easing: 'cubic-bezier(.5, 0, .2, 1)', fill: 'backwards' });
    a.onfinish = () => t.removeAttribute('stroke-dasharray');
  });
  function entrar() {
    const fin = letras.length * 85 + 620;
    letras.forEach((l, k) => animarLetra(l, k * 85, 560));
    setTimeout(() => {
      entrada = true;
      letras.led.style.transition = 'none';
      letras.led.animate(
        [{ fill: 'var(--enlace)' }, { fill: 'var(--tinta)' }], { duration: 170, iterations: 4, easing: 'steps(2, jump-none)' },
      ).onfinish = () => letras.led.setAttribute('fill', 'var(--enlace)');
      seguir();
    }, fin);
  }
  // Al pasar el ratón por una letra, sus hilos se vuelven a tender
  svg.addEventListener('pointerover', (e) => {
    const g = e.target.closest('.letra');
    if (!g || quieto || !entrada || g.contains(e.relatedTarget)) return;
    const l = letras.find((o) => o.g === g);
    if (l && !l.ocupada) { l.ocupada = true; animarLetra(l, 0, 480); setTimeout(() => (l.ocupada = false), 1000); }
  });

  montar();
  if (quieto || scrollY > innerHeight / 2) { entrada = true; letras.led.setAttribute('fill', 'var(--enlace)'); seguir(); }
  else entrar();

  // Se vuelve a medir si cambia el ancho o la altura del contenido (fuentes, giro de pantalla…)
  let espera, previo = '';
  const huella = () => `${raiz.clientWidth}x${document.body.offsetHeight}`;
  previo = huella();
  const remedir = () => {
    clearTimeout(espera);
    espera = setTimeout(() => {
      if (huella() === previo) return;
      montar();
      if (entrada) letras.led.setAttribute('fill', 'var(--enlace)');
      previo = huella();
    }, 120);
  };
  new ResizeObserver(remedir).observe(document.body);
  addEventListener('resize', remedir);

  /* ---------- Esquema de Sorolla Arcade ---------- */
  const esquema = $('#esquema');
  const plano = $('#plano');
  const planoAncho = matchMedia('(min-width: 1180px)');
  const hilos = $('#hilos');
  const RUTAS = {
    usuario: { texto: 'El navegador llega por HTTPS a Nginx Proxy Manager, que lo pasa a la aplicación. La base de datos se queda en una red interna.', saltos: [['usuarios', 'web']] },
    admin: { texto: 'No hay SSH abierto. Entro por Teleport con doble factor y desde el bastión llego a cada servidor por el túnel, con la sesión grabada.', saltos: [['admin', 'bastion'], ['bastion', 'web'], ['bastion', 'gestion'], ['bastion', 'copias']] },
    copia: { texto: 'Cada noche Kopia recoge las copias y las sube a S3 con Object Lock. rclone deja una segunda copia cifrada fuera de AWS.', saltos: [['web', 'copias'], ['gestion', 'copias'], ['copias', 's3'], ['copias', 'drive']] },
  };
  function trazarRuta(animar) {
    const ruta = RUTAS[esquema.dataset.ruta];
    const base = plano.getBoundingClientRect();
    const c = (n) => { const r = plano.querySelector(`[data-n=${n}]`).getBoundingClientRect(); return { x: r.left - base.left, y: r.top - base.top, w: r.width, h: r.height }; };
    const activos = new Set(ruta.saltos.flat());
    plano.querySelectorAll('.nodo').forEach((n) => n.classList.toggle('activo', activos.has(n.dataset.n)));
    hilos.replaceChildren();
    let origen;
    ruta.saltos.forEach(([de, a]) => {
      const p = c(de), q = c(a);
      const horizontal = q.x > p.x + p.w || q.x + q.w < p.x;
      const vertical = q.y > p.y + p.h - 2 || q.y + q.h < p.y + 2;
      let d;
      if (horizontal && (!vertical || planoAncho.matches)) {
        const s = q.x > p.x ? 1 : -1;
        const x1 = s > 0 ? p.x + p.w : p.x, x2 = s > 0 ? q.x : q.x + q.w, m = (x1 + x2) / 2;
        const y1 = p.y + p.h / 2, y2 = q.y + q.h / 2;
        d = `M${x1} ${y1}C${m} ${y1} ${m} ${y2} ${x2} ${y2}`;
      } else {
        const s = q.y > p.y ? 1 : -1;
        const y1 = s > 0 ? p.y + p.h : p.y, y2 = s > 0 ? q.y : q.y + q.h, m = (y1 + y2) / 2;
        const x1 = p.x + p.w / 2, x2 = q.x + q.w / 2;
        d = `M${x1} ${y1}C${x1} ${m} ${x2} ${m} ${x2} ${y2}`;
      }
      origen ??= de;
      const t = nodo('path', { d, pathLength: 1, 'stroke-width': 5 }, hilos);
      t.style.stroke = 'var(--ruta)';
      if (animar && !quieto) {
        t.setAttribute('stroke-dasharray', '1 1.1');
        const segundo = ['bastion', 'copias'].includes(de);
        t.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 420, delay: segundo ? 380 : 0, easing: 'ease-in-out', fill: 'backwards' })
          .onfinish = () => t.removeAttribute('stroke-dasharray');
      }
    });
  }
  esquema.querySelectorAll('.rutas button').forEach((b) => b.addEventListener('click', () => {
    esquema.dataset.ruta = b.dataset.ruta;
    esquema.querySelectorAll('.rutas button').forEach((o) => o.setAttribute('aria-pressed', o === b));
    $('#explica').textContent = RUTAS[b.dataset.ruta].texto;
    trazarRuta(true);
  }));
  new ResizeObserver(() => trazarRuta(false)).observe(plano);
}
