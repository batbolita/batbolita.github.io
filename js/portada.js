/* Portfolio msoria.es: red viva, panel de parcheo por módulos y contenido */
{
  const $ = (s) => document.querySelector(s);
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const chips = (l) => `<ul class="chips">${l.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`;

  /* ---------- Datos ---------- */

  // Módulos del ciclo (panel de parcheo)
  const modulos = [
    { nombre: 'ASGBD', color: '#1f5eff', curso: '2º ASIR · Administración de sistemas gestores de bases de datos',
      titulo: 'Administrar un SGBD en producción',
      texto: 'Instalación y puesta a punto de MariaDB Server y todo lo que viene después: red, diagnóstico, copias y control de acceso.',
      tareas: ['Instalación de MariaDB Server', 'Configuración de red del servidor de bases de datos', 'Logs, procesos y diagnóstico', 'Copias de seguridad y restauración', 'Usuarios, autenticación y roles', 'Comparativa de SGBD, licencias y coste total (TCO)'],
      tags: ['MariaDB', 'Linux', 'Backups', 'Seguridad'] },
    { nombre: 'IAW', color: '#7a3cff', curso: '2º ASIR · Implantación de aplicaciones web',
      titulo: 'Del modelo cliente-servidor a PHP con PDO',
      texto: 'Funcionamiento de HTTP, implantación del entorno de servidor y programación en PHP hasta el acceso a bases de datos.',
      tareas: ['Modelo cliente-servidor y protocolo HTTP', 'Implantación del sistema web', 'PHP: condicionales, switch y match, bucles, arrays y funciones', 'Acceso a datos con PDO'],
      tags: ['PHP', 'PDO', 'HTTP', 'Servidor web'] },
    { nombre: 'GBD', color: '#18a058', curso: '1º ASIR · Gestión de bases de datos',
      titulo: 'Diseñar y consultar bases de datos',
      texto: 'Del modelo conceptual al SQL: diseño entidad-relación, paso a tablas, normalización y consultas.',
      tareas: ['Modelo entidad-relación extendido (tienda online)', 'Transformación al modelo relacional', 'Normalización de tablas', 'SQL DDL: creación de estructuras', 'SQL DML: inserciones, JOIN, combinaciones y subconsultas'],
      tags: ['MySQL', 'SQL', 'Modelo E-R', 'Normalización'] },
    { nombre: 'LM', color: '#ff8a00', curso: '1º ASIR · Lenguajes de marcas',
      titulo: 'Web, datos estructurados y APIs',
      texto: 'HTML y CSS desde cero hasta un portfolio propio, lenguajes de intercambio de datos y JavaScript contra una API real.',
      tareas: ['HTML y CSS: listas, tablas, imágenes, fondos y proyecto avanzado', 'Proyecto web: portfolio personal', 'XML validado con DTD y XSD', 'JSON y JavaScript', 'PHP con MySQL', 'Pokédex que consume una API REST', 'Programación asistida con GitHub Copilot y depuración con IA'],
      tags: ['HTML', 'CSS', 'XML', 'JSON', 'JavaScript', 'API REST'] },
    { nombre: 'ABP', color: '#e8341c', curso: '1º y 2º ASIR · Proyectos intermodulares',
      titulo: 'Proyectos en equipo como una empresa',
      texto: 'Cada evaluación, un encargo real resuelto en equipo que junta todos los módulos: redes, sistemas, bases de datos, hardware y presupuesto.',
      tareas: ['Sorolla Arcade: plataforma en producción en AWS (2º, rol de SRE y sistemas)', 'Infraestructura para un centro educativo con dominio Windows, red y presupuesto (1º)', 'Cooperativa: web, servidor, base de datos y red (1º)'],
      tags: ['Trabajo en equipo', 'Documentación', 'Presentación'] },
    { nombre: 'PCT', color: '#9aa0a6', curso: '2º ASIR · Servidores y servicios',
      titulo: 'Prácticas de servidores y servicios',
      texto: 'El módulo con más horas de laboratorio: más de 50 prácticas de instalación y configuración de servidores y servicios, en Linux, Windows, Docker y AWS.',
      tareas: ['Samba AD DC, DHCP, DNS y VLAN', 'Más de 15 servicios en Docker', 'Servidores en AWS con dominio propio', 'pfSense: NAT, proxy, VPN y Suricata', 'SIEM con Wazuh'],
      tags: ['Servidores', 'Servicios', 'Laboratorio'], enlace: '#pct' },
  ];

  // Proyectos intermodulares de 1º
  const proyectos = [
    { tipo: '1º ASIR · 2ª evaluación', titulo: 'Infraestructura para un centro educativo',
      texto: 'Diseño completo para un centro: base de datos académica con roles, dominio Windows Server con DNS, DHCP, GPO y unidades organizativas, recursos compartidos, SNAT, FTPS y HTTPS con balanceo de carga (NLB), RAID 10, virtualización con controlador de dominio adicional y conmutación por error, subredes y VLAN en Packet Tracer, presupuesto de hardware y TCO a 5 años.',
      tags: ['Windows Server', 'Active Directory', 'Packet Tracer', 'MySQL', 'RAID 10', 'TCO'] },
    { tipo: '1º ASIR · 1ª evaluación', titulo: 'Proyecto ABP: Cooperativa',
      texto: 'Creación integral de una cooperativa: desarrollo web, presupuesto, administración de servidor, base de datos y diseño de red en Packet Tracer con selección de hardware.',
      tags: ['Infraestructura', 'Redes', 'Desarrollo web', 'Presupuesto'] },
    { tipo: 'Ciberseguridad · 2025', titulo: 'Ganador del Hackathon INCIBE 2025',
      texto: 'Creación de una empresa de protección contra ransomware. Proyecto ganador del hackathon organizado por INCIBE, enfocado en ciberseguridad y defensa proactiva.',
      tags: ['Ciberseguridad', 'Ransomware', 'INCIBE'] },
  ];

  // Prácticas de PCT por bloques (hasta diciembre de 2026)
  const practicas = [
    { cod: 'PCT.01', titulo: 'Servicios de red e Internet', texto: 'Servicios básicos de red sobre Linux y servidores de comunicación.',
      lista: ['DDNS + DHCP', 'Cortafuegos con nftables', 'Servidor de correo electrónico', 'Mensajería instantánea', 'Streaming de audio', 'Streaming de vídeo'] },
    { cod: 'PCT.02', titulo: 'Samba AD DC y servicios de dominio', texto: 'Controlador de dominio Active Directory sobre Samba, con clientes Windows y Ubuntu, y los servicios que lo rodean.',
      lista: ['Samba AD DC con clientes Windows', 'Ubuntu Desktop unido al dominio', 'Administración con RSAT', 'DHCP para 2 VLAN', 'Administración de usuarios', 'NAS', 'Dominios web', 'RAID 1 en Debian', 'Proxy inverso', 'Nginx con HTTPS', 'Clonezilla', 'Correo con Carbonio', 'Copias con Duplicity'] },
    { cod: 'PCT.03', titulo: 'Docker y servicios en contenedores', texto: 'Despliegue de servicios con Docker Compose, publicados detrás de un proxy inverso y con la DMZ separada por DNAT.',
      lista: ['Instalación de Docker y Docker Compose', 'Apache, LAMP y WordPress', 'Nginx como proxy inverso', 'FTPS y PostgreSQL', 'Mailcow', 'Nextcloud y OnlyOffice', 'Teleport', 'Vaultwarden', 'Odoo', 'GLPI', 'MinIO antiransomware', 'DNAT y DMZ'] },
    { cod: 'PCT.04', titulo: 'Servidores en la nube con AWS', texto: 'Instancias Ubuntu Server en AWS con acceso seguro y servicios publicados con mi propio dominio.',
      lista: ['Ubuntu Server con SSH', 'Usuarios SSH', 'Apache con HTTPS', 'SFTP y FTPS', 'MySQL', 'Docker en AWS', 'WordPress', 'Nginx Proxy Manager', 'Moodle'] },
    { cod: 'PCT.05', titulo: 'Cortafuegos perimetral con pfSense', texto: 'Segmentación de red, NAT, filtrado web, VPN y detección de intrusiones con pfSense.',
      lista: ['Instalación de pfSense', 'LAN y DMZ', 'SNAT y DNAT', 'Squid como proxy transparente', 'SquidGuard', 'OpenVPN', 'OpenVPN con RADIUS', 'Suricata (IDS/IPS)', 'WireGuard'] },
    { cod: 'PCT.06', titulo: 'SIEM con Wazuh', texto: 'Monitorización de seguridad centralizada con Wazuh sobre equipos Linux y Windows. En curso.',
      lista: ['Wazuh Manager', 'Agente en Ubuntu Desktop', 'Suricata integrado', 'Integridad de ficheros (FIM) y YARA', 'Agente en Windows', 'Suricata en Windows', 'FIM y VirusTotal'] },
    { cod: 'ISO · 1º ASIR', titulo: 'Implantación de sistemas operativos', texto: 'Servicios sobre Linux y administración de Windows Server 2025 Server Core desde PowerShell.',
      lista: ['Proxy', 'Apache, HTTPS y LAMP', 'FTP', 'Copias de Samba', 'LDAP y LDAP Account Manager', 'Apache Guacamole', 'Pi-hole', 'Windows Server 2025 Server Core', 'Dominio Active Directory', 'SSH en Windows', 'SNAT con RRAS', 'Storage Pool', 'Copias de seguridad', 'DHCP y DNS en Windows'] },
  ];

  const trayecto = [
    { t: '2026 – 2027', b: '2º CFGS ASIR', s: 'Administración de Sistemas Informáticos en Red. Proyecto Sorolla Arcade como SRE y sistemas.' },
    { t: '2025 – 2026', b: '1º CFGS ASIR', s: 'Bases de datos, lenguajes de marcas, hardware y proyectos intermodulares.' },
    { t: 'Junio 2025', b: 'Soporte IT en empresa', s: 'Resolución de incidencias técnicas y atención a usuarios que necesitaban ayuda.' },
    { t: 'Logros', b: 'Cisco Computer Hardware Basics, 1.º en el Hackathon INCIBE 2025 y 2.º premio Girls4STEM', s: 'Certificación Computer Hardware Basics de Cisco Networking Academy, empresa de protección contra ransomware y vídeo de concienciación sobre la presencia de mujeres en STEM.' },
    { t: 'Antes', b: 'Colegio La Purísima, Valencia', s: 'Donde empezó todo.' },
  ];

  const habilidades = ['Linux', 'Windows Server', 'Active Directory', 'AWS', 'Docker', 'WireGuard', 'Redes y VLAN', 'Packet Tracer', 'MariaDB y MySQL', 'Copias y restauración', 'PHP', 'HTML y CSS', 'JavaScript', 'Soporte IT'];

  /* ---------- Render ---------- */
  const cable = (c, i) => `<svg class="cable" viewBox="0 0 92 74" aria-hidden="true">
      <rect x="32" y="0" width="28" height="18" rx="3" fill="${c}"/>
      <path d="M46 16 C46 44 ${i % 2 ? 70 : 22} 50 ${i % 2 ? 64 : 28} 80" stroke="${c}"/></svg>`;

  $('#puertos').innerHTML = modulos.map((m, i) => `
    <button class="puerto" role="tab" id="puerto-${i}" aria-selected="false" aria-controls="detalle">
      <span class="led"></span>
      <span class="num">P${i + 1}</span>
      <span class="rj45"></span>
      ${cable(m.color, i)}
      <span class="nombre">${esc(m.nombre)}</span>
    </button>`).join('');

  $('#tarjetas').innerHTML = proyectos.map((p) => `
    <article><p class="tipo">${esc(p.tipo)}</p><h3>${esc(p.titulo)}</h3><p>${esc(p.texto)}</p>${chips(p.tags)}</article>`).join('');

  $('#practicas').innerHTML = practicas.map((p) => `
    <article><p class="cod">${esc(p.cod)}</p><h3>${esc(p.titulo)}</h3><p>${esc(p.texto)}</p>
    <ul class="lista-pct">${p.lista.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></article>`).join('');

  $('#trayecto').innerHTML = trayecto.map((e) => `<li><time>${esc(e.t)}</time><b>${esc(e.b)}</b><span>${esc(e.s)}</span></li>`).join('');
  $('#habilidades').innerHTML = habilidades.map((h) => `<li>${esc(h)}</li>`).join('');

  const puertos = [...document.querySelectorAll('.puerto')];
  const detalle = $('#detalle');
  function conectar(i) {
    const m = modulos[i];
    puertos.forEach((b, j) => {
      b.setAttribute('aria-selected', j === i);
      b.tabIndex = j === i ? 0 : -1;
      const svg = b.querySelector('.cable');
      if (window.gsap && !quieto) gsap.to(svg, { y: j === i ? -16 : 0, duration: .35, ease: 'back.out(3)' });
      else svg.style.transform = j === i ? 'translateY(-16px)' : '';
    });
    detalle.setAttribute('aria-labelledby', 'puerto-' + i);
    detalle.innerHTML = `<span class="franja" style="background:${m.color}"></span>
      <p class="tipo">${esc(m.curso)}</p>
      <h3>${esc(m.titulo)}</h3><p>${esc(m.texto)}</p>
      ${m.tareas.length ? `<ul class="tareas">${m.tareas.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
      ${m.enlace ? `<p><a class="enlace" href="${m.enlace}">Ir a las prácticas</a></p>` : ''}
      ${chips(m.tags)}`;
    if (window.gsap && !quieto) gsap.from(detalle.children, { y: 12, opacity: 0, stagger: .04, duration: .3 });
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
