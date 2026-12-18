/* Portfolio msoria.es: red viva en la cabecera y contenido */
{
  const $ = (s) => document.querySelector(s);
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const chips = (l) => `<ul class="chips">${l.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`;

  /* ---------- Datos ---------- */

  const proyectos = [
    { tipo: 'Proyecto en equipo', titulo: 'Infraestructura para un centro educativo',
      texto: 'Diseño completo de la infraestructura de un centro: dominio Windows Server con DNS, DHCP y GPO, recursos compartidos, publicación de servicios con balanceo de carga, RAID 10, virtualización con controlador de dominio de respaldo, VLAN, base de datos académica y presupuesto de hardware.',
      tags: ['Windows Server', 'Active Directory', 'Packet Tracer', 'MySQL', 'RAID 10'] },
    { tipo: 'Proyecto en equipo', titulo: 'Cooperativa',
      texto: 'Creación integral de una cooperativa: desarrollo web, presupuesto, administración de servidor, base de datos y diseño de red con selección de hardware.',
      tags: ['Infraestructura', 'Redes', 'Desarrollo web', 'Presupuesto'] },
  ];

  const puestos = [
    { fecha: 'Abril a junio de 2025', empresa: 'ATI Valencia · Prácticas · Híbrido', puesto: 'Auxiliar de TI',
      texto: 'Soporte técnico a usuarios, diagnóstico de averías de hardware, instalación de equipos y componentes y reparación de ordenadores. Aprendí a explicar cada incidencia a quien tiene menos experiencia en informática.',
      tags: ['Soporte técnico', 'Diagnóstico de hardware', 'Instalación de hardware', 'Reparación de equipos'] },
  ];

  const montajes = [
    { area: 'Redes y seguridad', color: '#18a058', titulo: 'Red de empresa segmentada con pfSense',
      texto: 'Separé la red en LAN y DMZ, publiqué servicios con NAT, filtré la navegación con un proxy transparente y monté acceso remoto con OpenVPN autenticado por RADIUS y con WireGuard.',
      resultado: 'La DMZ no llega a la red interna y Suricata avisa de los intentos de intrusión.',
      tags: ['pfSense', 'Suricata', 'OpenVPN', 'RADIUS'] },
    { area: 'Detección', color: '#e8341c', titulo: 'Vigilancia centralizada con Wazuh',
      texto: 'Instalé el servidor de Wazuh y agentes en equipos Ubuntu y Windows, con Suricata integrado, control de integridad de ficheros, reglas YARA y consulta a VirusTotal.',
      resultado: 'Las alertas de red, archivos y malware llegan a una sola consola.',
      tags: ['Wazuh', 'Suricata', 'YARA', 'VirusTotal'] },
    { area: 'Continuidad', color: '#ff8a00', titulo: 'Copias que resisten un ransomware',
      texto: 'Copias nocturnas con Kopia hacia almacenamiento con bloqueo de objetos (S3 Object Lock y MinIO) y una segunda copia cifrada fuera, con restauraciones probadas de verdad.',
      resultado: 'Ni siquiera un administrador puede borrar las copias antes de tiempo.',
      tags: ['Kopia', 'S3 Object Lock', 'MinIO', 'rclone'] },
    { area: 'Sistemas', color: '#1f5eff', titulo: 'Dominio Active Directory desde cero',
      texto: 'Controlador de dominio con Samba y con Windows Server Core administrado por PowerShell, clientes Windows y Ubuntu unidos, usuarios, GPO, DHCP y DNS.',
      resultado: 'Las identidades de toda la red se gestionan desde un único sitio.',
      tags: ['Active Directory', 'Samba', 'PowerShell', 'GPO'] },
    { area: 'Accesos', color: '#7a3cff', titulo: 'Bastión de administración con Teleport',
      texto: 'Un único punto de entrada a los servidores, con doble factor, roles y grabación de sesiones, y el puerto SSH cerrado a Internet.',
      resultado: 'Cada acceso a un servidor queda identificado y registrado.',
      tags: ['Teleport', 'MFA', 'SSH'] },
    { area: 'Cloud', color: '#9aa0a6', titulo: 'Aplicaciones web en AWS',
      texto: 'Instancias Ubuntu Server en AWS con WordPress, Moodle y otros servicios en Docker, publicados detrás de Nginx Proxy Manager con mi propio dominio.',
      resultado: 'Todo se sirve por HTTPS con certificados válidos.',
      tags: ['AWS EC2', 'Docker', 'Nginx Proxy Manager', 'HTTPS'] },
  ];

  const credenciales = [
    { tipo: 'Certificación', org: 'Cisco Networking Academy', titulo: 'Computer Hardware Basics', texto: 'Hardware, mantenimiento preventivo y trabajo seguro con equipos.' },
    { tipo: 'Ganador · 2025', org: 'INCIBE', titulo: 'Hackathon de Ciberseguridad', texto: 'Propuesta ganadora en equipo: una empresa de protección contra ransomware.' },
    { tipo: '2.º premio', org: 'Girls4STEM', titulo: 'Concurso Girls4STEM', texto: 'Vídeo de concienciación sobre la poca presencia de mujeres en STEM.' },
  ];

  const stack = [
    { donde: 'En un proyecto real en AWS', l: ['AWS EC2', 'Docker Compose', 'WireGuard', 'Teleport', 'Nginx Proxy Manager', 'Kopia', 'rclone', 'S3 Object Lock', 'MariaDB', 'Odoo', 'Vaultwarden', 'Uptime Kuma'] },
    { donde: 'En el laboratorio', l: ['Windows Server', 'Active Directory', 'Samba', 'PowerShell', 'Ubuntu Server', 'Debian', 'pfSense', 'OpenVPN', 'Wazuh', 'Suricata', 'Apache', 'Nginx', 'MySQL', 'PostgreSQL', 'Nextcloud', 'GLPI', 'Cisco Packet Tracer'] },
    { donde: 'En soporte', l: ['Atención al usuario', 'Windows', 'Diagnóstico de hardware', 'Montaje y reparación de equipos'] },
  ];

  /* ---------- Render ---------- */
  $('#tarjetas').innerHTML = proyectos.map((p) => `
    <article><p class="tipo">${esc(p.tipo)}</p><h3>${esc(p.titulo)}</h3><p>${esc(p.texto)}</p>${chips(p.tags)}</article>`).join('');

  $('#stack').innerHTML = stack.map((g) => `<p class="donde">${esc(g.donde)}</p>${chips(g.l)}`).join('');
  $('#puestos').innerHTML = puestos.map((p) => `
    <article class="puesto"><time>${esc(p.fecha)}</time><div><h3>${esc(p.puesto)}</h3><p class="empresa">${esc(p.empresa)}</p><p>${esc(p.texto)}</p>${chips(p.tags)}</div></article>`).join('');
  $('#rejilla-montajes').innerHTML = montajes.map((m) => `
    <article><span class="franja" style="background:${m.color}"></span><p class="tipo">${esc(m.area)}</p><h3>${esc(m.titulo)}</h3><p>${esc(m.texto)}</p><p class="resultado">${esc(m.resultado)}</p>${chips(m.tags)}</article>`).join('');
  $('#rejilla-cred').innerHTML = credenciales.map((c) => `
    <article><p class="tipo">${esc(c.tipo)}</p><h3>${esc(c.titulo)}</h3><p class="org">${esc(c.org)}</p><p>${esc(c.texto)}</p></article>`).join('');

  /* ---------- Pausar animaciones ---------- */
  // Con «reducir movimiento» activado en el sistema, la web arranca en pausa sola.
  const raiz = document.documentElement;
  const botonPausa = $('#pausa');
  const ponerPausa = (on, guardar = true) => {
    raiz.classList.toggle('pausado', on);
    botonPausa.setAttribute('aria-pressed', on);
    const txt = on ? 'Reanudar animaciones' : 'Pausar animaciones';
    botonPausa.setAttribute('aria-label', txt); botonPausa.title = txt;
    if (guardar) try { localStorage.setItem('ms-pausa', on ? '1' : '0'); } catch {}
  };
  botonPausa.addEventListener('click', () => ponerPausa(!raiz.classList.contains('pausado')));
  let guardada = null;
  try { guardada = localStorage.getItem('ms-pausa'); } catch {}
  if (guardada === '1' || (guardada === null && quieto)) ponerPausa(true, false);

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
    if (visible && !document.documentElement.classList.contains('pausado')) { paso(); dibujar(); }
    requestAnimationFrame(bucle);
  }

  const vigia = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
  vigia.observe(hero);

  hero.addEventListener('pointermove', (e) => {
    const r = hero.getBoundingClientRect();
    raton.x = e.clientX - r.left; raton.y = e.clientY - r.top; raton.activo = e.pointerType === 'mouse';
    if (raiz.classList.contains('pausado')) dibujar();
  });
  hero.addEventListener('pointerleave', () => { raton.activo = false; if (raiz.classList.contains('pausado')) dibujar(); });
  lienzo.addEventListener('click', (e) => {
    const r = hero.getBoundingClientRect();
    ping(e.clientX - r.left, e.clientY - r.top);
    if (raiz.classList.contains('pausado')) { nodos.forEach((n) => (n.brillo = 0)); dibujar(); }
  });

  let espera;
  const medidor = new ResizeObserver(() => { clearTimeout(espera); espera = setTimeout(() => { montar(); dibujar(); }, 120); });
  medidor.observe(hero);
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { tinta = getComputedStyle(hero).color; });
  new MutationObserver(() => { tinta = getComputedStyle(hero).color; }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  montar();
  dibujar();
  for (let k = 0; k < 6; k++) nuevoPaquete();
  bucle();
  if (window.gsap && !raiz.classList.contains('pausado')) {
    gsap.from('.hero h1 .linea', { yPercent: 40, duration: .7, stagger: .1, ease: 'power3.out' });
    gsap.from('.terminal', { y: 20, opacity: 0, duration: .6, delay: .35 });
  }
}
