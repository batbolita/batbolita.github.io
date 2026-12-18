/* Portada msoria.es: red viva, panel de parcheo y contenido */
{
  const $ = (s) => document.querySelector(s);
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- Datos ---------- */
  const proyectos = [
    { nombre: 'Hackathon INCIBE', color: '#e8341c', tipo: 'Ciberseguridad · 2025', premio: 'Proyecto ganador',
      titulo: 'Ganador Hackathon INCIBE 2025',
      texto: 'Creación de una empresa de protección contra ransomware. Proyecto ganador del hackathon organizado por INCIBE, enfocado en ciberseguridad y defensa proactiva.',
      tags: ['Ciberseguridad', 'INCIBE', 'Ransomware'] },
    { nombre: 'Windows Server', color: '#1f5eff', tipo: 'Sistemas',
      titulo: 'Implementación de Windows Server',
      texto: 'Despliegue y configuración integral de servicios en Windows Server: Active Directory, DNS, DHCP, GPO y gestión de usuarios.',
      tags: ['Windows Server', 'SysAdmin', 'Active Directory'] },
    { nombre: 'Web con IA', color: '#7a3cff', tipo: 'Desarrollo web',
      titulo: 'Desarrollo web con IA',
      texto: 'Desarrollo web potenciado por herramientas de inteligencia artificial como Gemini, OpenAI, Perplexity y Claude para optimizar y escribir código eficiente.',
      tags: ['IA generativa', 'Desarrollo web', 'Prompt engineering'] },
    { nombre: 'Packet Tracer', color: '#18a058', tipo: 'Redes',
      titulo: 'Diseño de redes en Packet Tracer',
      texto: 'Diseño, organización y configuración de topologías de red complejas con Cisco Packet Tracer, incluyendo routing y switching.',
      tags: ['Cisco', 'Packet Tracer', 'Redes'] },
    { nombre: 'ABP Cooperativa', color: '#ff8a00', tipo: 'Proyecto integral',
      titulo: 'Proyecto ABP: Cooperativa',
      texto: 'Creación integral de una cooperativa: desarrollo web, presupuesto, administración de servidor, base de datos y diseño de red en Packet Tracer con selección de hardware.',
      tags: ['Gestión de proyectos', 'Infraestructura', 'Emprendimiento'] },
    { nombre: 'Girls4STEM', color: '#9aa0a6', tipo: 'Divulgación', premio: '2º premio',
      titulo: '2º premio Girls4STEM',
      texto: 'Actividad de concienciación sobre la poca presencia de mujeres en ámbitos STEM, con la realización de un vídeo para visibilizar el problema.',
      tags: ['Igualdad', 'STEM', 'Edición de vídeo'] },
  ];

  const ico = {
    web: '<path d="M4 6h16v12H4z"/><path d="m9 10-2 2 2 2m6-4 2 2-2 2"/>',
    hw: '<rect x="6" y="6" width="12" height="12" rx="1"/><path d="M9 2v4m6-4v4M9 18v4m6-4v4M2 9h4m-4 6h4m12-6h4m-4 6h4"/>',
    red: '<rect x="9" y="2" width="6" height="5"/><rect x="2" y="17" width="6" height="5"/><rect x="16" y="17" width="6" height="5"/><path d="M12 7v5M5 17v-5h14v5"/>',
    so: '<rect x="3" y="4" width="18" height="13" rx="1"/><path d="M8 21h8m-4-4v4M7 9l2 2-2 2m4 0h4"/>',
    soporte: '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="14" width="4" height="6" rx="1"/><rect x="17" y="14" width="4" height="6" rx="1"/>',
    seg: '<path d="M12 2 4 5v6c0 5 3.4 9.5 8 11 4.6-1.5 8-6 8-11V5z"/><path d="m9 12 2 2 4-4"/>',
  };
  const habilidades = [
    { n: 'Desarrollo web', d: 'HTML5, CSS3 y diseño responsive.', i: 'web', c: '#7a3cff' },
    { n: 'Hardware', d: 'Montaje, diagnóstico y reparación de equipos.', i: 'hw', c: '#ff8a00' },
    { n: 'Redes', d: 'Configuración LAN/WLAN y administración básica.', i: 'red', c: '#18a058' },
    { n: 'Sistemas operativos', d: 'Administración de Windows y Linux.', i: 'so', c: '#1f5eff' },
    { n: 'Soporte IT', d: 'Resolución de incidencias y atención al usuario.', i: 'soporte', c: '#111111' },
    { n: 'Ciberseguridad', d: 'Buenas prácticas y seguridad básica.', i: 'seg', c: '#e8341c' },
  ];

  const subredes = [
    { s: 'lab', d: 'Experimentos visuales y pruebas raras.' },
    { s: 'games', d: 'Minijuegos hechos en el navegador.' },
    { s: '3d', d: 'Escenas y objetos en Three.js.' },
    { s: 'tools', d: 'Herramientas pequeñas y útiles.' },
  ];

  /* ---------- Render ---------- */
  const cable = (c, i) => `<svg class="cable" viewBox="0 0 92 74" aria-hidden="true">
      <rect x="32" y="0" width="28" height="18" fill="${c}"/>
      <path d="M46 16 C46 44 ${i % 2 ? 70 : 22} 50 ${i % 2 ? 64 : 28} 80" stroke="${c}"/></svg>`;

  $('#puertos').innerHTML = proyectos.map((p, i) => `
    <button class="puerto" role="tab" id="puerto-${i}" aria-selected="false" aria-controls="detalle" data-i="${i}">
      <span class="led"></span>
      <span class="num">P${i + 1}</span>
      <span class="rj45"></span>
      ${cable(p.color, i)}
      <span class="nombre">${esc(p.nombre)}</span>
    </button>`).join('');

  $('#capas').innerHTML = habilidades.map((h) => `
    <li><span class="icono" style="background:${h.c}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ico[h.i]}</svg></span>
    <div><h3>${esc(h.n)}</h3><p>${esc(h.d)}</p></div></li>`).join('');

  $('#subredes').innerHTML = subredes.map((s) => `
    <li><b>${esc(s.s)}.</b><code>${esc(s.s)}.msoria.es</code><span>${esc(s.d)} Próximamente.</span></li>`).join('');

  const puertos = [...document.querySelectorAll('.puerto')];
  const detalle = $('#detalle');
  function conectar(i) {
    const p = proyectos[i];
    puertos.forEach((b, j) => {
      b.setAttribute('aria-selected', j === i);
      b.tabIndex = j === i ? 0 : -1;
      const svg = b.querySelector('.cable');
      if (window.gsap && !quieto) gsap.to(svg, { y: j === i ? -16 : 0, duration: .35, ease: 'back.out(3)' });
      else svg.style.transform = j === i ? 'translateY(-16px)' : '';
    });
    detalle.setAttribute('aria-labelledby', 'puerto-' + i);
    detalle.innerHTML = `<span class="franja" style="background:${p.color}"></span>
      <p class="tipo">Puerto ${i + 1} · ${esc(p.tipo)}</p>
      ${p.premio ? `<span class="premio">${esc(p.premio)}</span>` : ''}
      <h3>${esc(p.titulo)}</h3><p>${esc(p.texto)}</p>
      <ul class="etiquetas">${p.tags.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`;
    if (window.gsap && !quieto) gsap.from(detalle.children, { y: 12, opacity: 0, stagger: .05, duration: .3 });
  }
  puertos.forEach((b, i) => {
    b.addEventListener('click', () => conectar(i));
    b.addEventListener('keydown', (e) => {
      const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!d) return;
      e.preventDefault();
      const n = (i + d + puertos.length) % puertos.length;
      conectar(n); puertos[n].focus();
    });
  });
  conectar(0);

  /* ---------- Copiar email ---------- */
  $('#copiar').addEventListener('click', async () => {
    const aviso = $('#copiado');
    try { await navigator.clipboard.writeText('marcosjsoria@gmail.com'); aviso.textContent = '¡Copiado!'; }
    catch { aviso.textContent = 'Cópialo a mano'; }
    setTimeout(() => (aviso.textContent = 'Copiar email'), 2000);
  });
  $('#anio').textContent = new Date().getFullYear();

  /* ---------- Red viva en el hero ---------- */
  const lienzo = $('#red');
  const ctx = lienzo.getContext('2d');
  const hero = $('.hero');
  const log = $('#log');
  const coloresPaquete = ['#1f5eff', '#e8341c', '#18a058', '#7a3cff'];
  let W = 0, H = 0, dpr = 1, nodos = [], enlaces = [], paquetes = [], ondas = [];
  const raton = { x: -999, y: -999, activo: false };
  let tinta = '#111';
  let seq = 0;

  const ip = () => `10.0.${1 + Math.floor(Math.random() * 9)}.${2 + Math.floor(Math.random() * 250)}`;

  function montar() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = hero.clientWidth; H = hero.clientHeight;
    lienzo.width = W * dpr; lienzo.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    tinta = getComputedStyle(hero).color;
    const total = Math.round(Math.min(70, Math.max(22, (W * H) / 22000)));
    nodos = Array.from({ length: total }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      vx: (Math.random() - .5) * .15, vy: (Math.random() - .5) * .15,
      r: Math.random() < .15 ? 6 : 3, ip: ip(), brillo: 0,
    }));
    enlaces = [];
    nodos.forEach((a, i) => {
      nodos.map((b, j) => ({ j, d: (a.x - b.x) ** 2 + (a.y - b.y) ** 2 }))
        .filter((o) => o.j !== i).sort((p, q) => p.d - q.d).slice(0, 2)
        .forEach(({ j }) => { if (!enlaces.some(([p, q]) => (p === j && q === i))) enlaces.push([i, j]); });
    });
    paquetes = [];
  }

  function vecinos(i) {
    return enlaces.filter(([a, b]) => a === i || b === i).map(([a, b]) => (a === i ? b : a));
  }

  function nuevoPaquete() {
    const [a, b] = enlaces[Math.floor(Math.random() * enlaces.length)] || [];
    if (a === undefined) return;
    paquetes.push({ de: a, a: b, t: 0, v: .006 + Math.random() * .01, c: coloresPaquete[Math.floor(Math.random() * 4)], saltos: 3 + Math.floor(Math.random() * 4) });
  }

  function escribir(linea) {
    const lineas = log.textContent.split('\n').concat(linea).slice(-6);
    log.textContent = lineas.join('\n');
  }

  function cercano(x, y) {
    let mejor = 0, dm = Infinity;
    nodos.forEach((n, i) => { const d = (n.x - x) ** 2 + (n.y - y) ** 2; if (d < dm) { dm = d; mejor = i; } });
    return mejor;
  }

  function ping(x, y) {
    const origen = cercano(x, y);
    ondas.push({ x, y, r: 0 });
    // Recorrido en anchura: cada salto se ilumina un poco más tarde
    const dist = new Map([[origen, 0]]);
    const cola = [origen];
    while (cola.length) {
      const i = cola.shift();
      vecinos(i).forEach((v) => { if (!dist.has(v)) { dist.set(v, dist.get(i) + 1); cola.push(v); } });
    }
    dist.forEach((d, i) => setTimeout(() => { nodos[i].brillo = 1; }, d * 90));
    const lejanos = [...dist.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3);
    if (seq === 0) log.textContent = `$ ping ${nodos[origen].ip}`;
    lejanos.forEach(([i, d], k) => setTimeout(() => {
      seq++;
      escribir(`64 bytes de ${nodos[i].ip}: icmp_seq=${seq} ttl=${64 - d} tiempo=${(d * 1.7 + Math.random()).toFixed(1)} ms`);
    }, 250 + k * 220));
    for (let k = 0; k < 4; k++) nuevoPaquete();
  }

  function dibujar() {
    ctx.clearRect(0, 0, W, H);
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = tinta;
    ctx.globalAlpha = .28;
    ctx.beginPath();
    enlaces.forEach(([a, b]) => { ctx.moveTo(nodos[a].x, nodos[a].y); ctx.lineTo(nodos[b].x, nodos[b].y); });
    ctx.stroke();

    // El ratón se conecta a los nodos cercanos
    if (raton.activo) {
      ctx.globalAlpha = .7;
      ctx.setLineDash([4, 5]);
      ctx.beginPath();
      nodos.forEach((n) => { if ((n.x - raton.x) ** 2 + (n.y - raton.y) ** 2 < 160 ** 2) { ctx.moveTo(raton.x, raton.y); ctx.lineTo(n.x, n.y); } });
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.globalAlpha = 1;
    nodos.forEach((n) => {
      ctx.fillStyle = tinta;
      if (n.r > 4) ctx.fillRect(n.x - n.r, n.y - n.r, n.r * 2, n.r * 2);
      else { ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, 7); ctx.fill(); }
      if (n.brillo > .02) {
        ctx.globalAlpha = n.brillo;
        ctx.strokeStyle = '#e8341c'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(n.x, n.y, n.r + 6 + (1 - n.brillo) * 10, 0, 7); ctx.stroke();
        ctx.globalAlpha = 1; ctx.strokeStyle = tinta; ctx.lineWidth = 1.2;
      }
    });

    paquetes.forEach((p) => {
      const a = nodos[p.de], b = nodos[p.a];
      const x = a.x + (b.x - a.x) * p.t, y = a.y + (b.y - a.y) * p.t;
      ctx.fillStyle = p.c;
      ctx.fillRect(x - 4, y - 4, 8, 8);
    });

    ondas.forEach((o) => {
      ctx.globalAlpha = Math.max(0, 1 - o.r / 260);
      ctx.strokeStyle = tinta; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(o.x, o.y, o.r, 0, 7); ctx.stroke();
    });
    ctx.globalAlpha = 1;

    if (raton.activo) {
      ctx.fillStyle = '#e8341c';
      ctx.fillRect(raton.x - 5, raton.y - 5, 10, 10);
      ctx.font = '12px "JetBrains Mono", monospace';
      ctx.fillStyle = tinta;
      ctx.fillText('tú · 10.0.0.1', raton.x + 12, raton.y - 10);
    }
  }

  function paso() {
    nodos.forEach((n) => {
      n.x += n.vx; n.y += n.vy;
      if (n.x < 0 || n.x > W) n.vx *= -1;
      if (n.y < 0 || n.y > H) n.vy *= -1;
      n.brillo *= .95;
    });
    paquetes.forEach((p) => {
      p.t += p.v;
      if (p.t >= 1) {
        p.saltos--;
        const opciones = vecinos(p.a).filter((v) => v !== p.de);
        if (p.saltos > 0 && opciones.length) { p.de = p.a; p.a = opciones[Math.floor(Math.random() * opciones.length)]; p.t = 0; }
        else p.fin = true;
      }
    });
    paquetes = paquetes.filter((p) => !p.fin);
    ondas.forEach((o) => (o.r += 6));
    ondas = ondas.filter((o) => o.r < 260);
    if (paquetes.length < 12 && Math.random() < .05) nuevoPaquete();
  }

  let visible = true;
  function bucle() {
    if (visible) { paso(); dibujar(); }
    requestAnimationFrame(bucle);
  }

  const vigia = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
  vigia.observe(hero);

  hero.addEventListener('pointermove', (e) => {
    const r = hero.getBoundingClientRect();
    raton.x = e.clientX - r.left; raton.y = e.clientY - r.top; raton.activo = e.pointerType === 'mouse';
    if (quieto) dibujar();
  });
  hero.addEventListener('pointerleave', () => { raton.activo = false; if (quieto) dibujar(); });
  lienzo.addEventListener('click', (e) => {
    const r = hero.getBoundingClientRect();
    ping(e.clientX - r.left, e.clientY - r.top);
    if (quieto) { nodos.forEach((n) => (n.brillo = 0)); dibujar(); }
  });

  let espera;
  const medidor = new ResizeObserver(() => { clearTimeout(espera); espera = setTimeout(() => { montar(); dibujar(); }, 120); });
  medidor.observe(hero);
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { tinta = getComputedStyle(hero).color; });
  new MutationObserver(() => { tinta = getComputedStyle(hero).color; }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  montar();
  if (quieto) dibujar();
  else {
    for (let k = 0; k < 6; k++) nuevoPaquete();
    bucle();
    if (window.gsap) {
      gsap.from('.hero h1 .linea', { yPercent: 60, opacity: 0, duration: .8, stagger: .12, ease: 'power3.out' });
      gsap.from(['.saludo', '.rol', '.acciones', '.terminal'], { y: 20, opacity: 0, duration: .6, stagger: .1, delay: .35 });
    }
  }
}
