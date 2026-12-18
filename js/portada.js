/* Portfolio msoria.es: red viva, panel de parcheo por áreas y contenido */
{
  const $ = (s) => document.querySelector(s);
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const chips = (l) => `<ul class="chips">${l.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`;

  /* ---------- Datos ---------- */

  // Áreas técnicas (panel de parcheo)
  const areas = [
    { nombre: 'Sistemas', color: '#1f5eff', sub: 'Linux y Windows Server',
      titulo: 'Sistemas y servicios de directorio',
      texto: 'Servidores Linux y Windows Server, dominios Active Directory y los servicios básicos de cualquier red de empresa.',
      tareas: ['Controlador de dominio Active Directory con Samba y con Windows Server', 'Windows Server Core administrado con PowerShell y RSAT', 'Clientes Windows y Ubuntu unidos al dominio, usuarios y GPO', 'LDAP y LDAP Account Manager', 'DHCP, DNS y DDNS', 'RAID, Storage Pool y NAS', 'Copias con Duplicity y clonado con Clonezilla'],
      tags: ['Linux', 'Windows Server', 'Active Directory', 'PowerShell'] },
    { nombre: 'Redes', color: '#18a058', sub: 'Perímetro y VPN',
      titulo: 'Redes y seguridad perimetral',
      texto: 'Segmentación, cortafuegos y acceso remoto seguro, en laboratorio y sobre diseños de red completos.',
      tareas: ['Cortafuegos pfSense con LAN y DMZ', 'SNAT y DNAT, también con nftables y RRAS', 'Proxy transparente con Squid y filtrado con SquidGuard', 'VPN con OpenVPN (con RADIUS) y WireGuard', 'Subredes y VLAN, diseñadas en Packet Tracer', 'Filtrado DNS con Pi-hole'],
      tags: ['pfSense', 'VLAN', 'NAT', 'OpenVPN', 'WireGuard', 'Cisco Packet Tracer'] },
    { nombre: 'Seguridad', color: '#e8341c', sub: 'SIEM y detección',
      titulo: 'Monitorización y detección',
      texto: 'Visibilidad sobre lo que pasa en los equipos y en la red para detectar ataques a tiempo.',
      tareas: ['SIEM Wazuh con agentes en Linux y Windows', 'Detección de intrusiones con Suricata', 'Integridad de ficheros (FIM), reglas YARA y VirusTotal', 'Gestor de contraseñas Vaultwarden y bastión Teleport con MFA', 'Almacenamiento antiransomware con MinIO'],
      tags: ['Wazuh', 'Suricata', 'YARA', 'Teleport', 'MFA'] },
    { nombre: 'Cloud', color: '#ff8a00', sub: 'AWS y Docker',
      titulo: 'Cloud y contenedores',
      texto: 'Servicios desplegados con Docker Compose, en local y en instancias de AWS, publicados detrás de un proxy inverso con HTTPS.',
      tareas: ['Instancias Ubuntu Server en AWS con acceso SSH seguro', 'Nginx Proxy Manager y Nginx como proxy inverso', 'WordPress, Moodle y pila LAMP', 'Nextcloud y OnlyOffice', 'Odoo y GLPI', 'Correo con Mailcow y Carbonio'],
      tags: ['AWS', 'Docker', 'Docker Compose', 'Nginx', 'HTTPS'] },
    { nombre: 'Bases de datos', color: '#7a3cff', sub: 'MariaDB y MySQL',
      titulo: 'Bases de datos',
      texto: 'Desde el diseño del modelo hasta la administración del servidor en producción.',
      tareas: ['Instalación y configuración de MariaDB Server', 'Usuarios, autenticación y roles', 'Logs, procesos y diagnóstico', 'Copias de seguridad y restauración', 'Modelado entidad-relación y normalización', 'Consultas SQL: JOIN, combinaciones y subconsultas', 'PostgreSQL en contenedores'],
      tags: ['MariaDB', 'MySQL', 'PostgreSQL', 'SQL'] },
    { nombre: 'Web', color: '#9aa0a6', sub: 'Servidores y desarrollo',
      titulo: 'Servidores web y desarrollo',
      texto: 'Servidores web y de ficheros, y desarrollo de páginas y aplicaciones sencillas.',
      tareas: ['Apache y Nginx con HTTPS', 'FTP, SFTP y FTPS', 'Escritorio remoto web con Apache Guacamole', 'PHP con acceso a datos mediante PDO', 'HTML, CSS y JavaScript', 'XML, JSON y consumo de APIs REST'],
      tags: ['Apache', 'Nginx', 'PHP', 'HTML', 'CSS', 'JavaScript'] },
  ];

  const proyectos = [
    { tipo: 'Proyecto en equipo', titulo: 'Infraestructura para un centro educativo',
      texto: 'Diseño completo de la infraestructura de un centro: dominio Windows Server con DNS, DHCP y GPO, recursos compartidos, publicación de servicios con balanceo de carga, RAID 10, virtualización con controlador de dominio de respaldo, VLAN, base de datos académica y presupuesto de hardware.',
      tags: ['Windows Server', 'Active Directory', 'Packet Tracer', 'MySQL', 'RAID 10'] },
    { tipo: 'Proyecto en equipo', titulo: 'Cooperativa',
      texto: 'Creación integral de una cooperativa: desarrollo web, presupuesto, administración de servidor, base de datos y diseño de red con selección de hardware.',
      tags: ['Infraestructura', 'Redes', 'Desarrollo web', 'Presupuesto'] },
  ];

  const trayecto = [
    { t: 'En formación', b: 'Técnico superior en Administración de Sistemas Informáticos en Red', s: 'Servidores, redes, seguridad, bases de datos y servicios en la nube.' },
    { t: 'Base', b: 'Colegio La Purísima, Valencia', s: 'Donde empezó el interés por la informática.' },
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
    { donde: 'En proyectos en producción', l: ['AWS EC2', 'Docker Compose', 'WireGuard', 'Teleport', 'Nginx Proxy Manager', 'Kopia', 'S3 Object Lock', 'MariaDB', 'Odoo', 'Vaultwarden', 'Uptime Kuma'] },
    { donde: 'En el laboratorio', l: ['Windows Server', 'Active Directory', 'Samba', 'PowerShell', 'Ubuntu Server', 'Debian', 'pfSense', 'OpenVPN', 'Wazuh', 'Suricata', 'Apache', 'Nginx', 'MySQL', 'LDAP'] },
    { donde: 'En soporte', l: ['Atención al usuario', 'Windows', 'Diagnóstico de hardware', 'Montaje y reparación de equipos'] },
  ];

  /* ---------- Render ---------- */
  const cable = (c, i) => `<svg class="cable" viewBox="0 0 92 74" aria-hidden="true">
      <rect x="32" y="0" width="28" height="18" rx="3" fill="${c}"/>
      <path d="M46 16 C46 44 ${i % 2 ? 70 : 22} 50 ${i % 2 ? 64 : 28} 80" stroke="${c}"/></svg>`;

  $('#puertos').innerHTML = areas.map((m, i) => `
    <button class="puerto" role="tab" id="puerto-${i}" aria-selected="false" aria-controls="detalle">
      <span class="led"></span>
      <span class="num">P${i + 1}</span>
      <span class="rj45"></span>
      ${cable(m.color, i)}
      <span class="nombre">${esc(m.nombre)}</span>
    </button>`).join('');

  $('#tarjetas').innerHTML = proyectos.map((p) => `
    <article><p class="tipo">${esc(p.tipo)}</p><h3>${esc(p.titulo)}</h3><p>${esc(p.texto)}</p>${chips(p.tags)}</article>`).join('');

  $('#trayecto').innerHTML = trayecto.map((e) => `<li><time>${esc(e.t)}</time><b>${esc(e.b)}</b><span>${esc(e.s)}</span></li>`).join('');
  $('#stack').innerHTML = stack.map((g) => `<p class="donde">${esc(g.donde)}</p>${chips(g.l)}`).join('');
  $('#puestos').innerHTML = puestos.map((p) => `
    <article class="puesto"><time>${esc(p.fecha)}</time><div><h3>${esc(p.puesto)}</h3><p class="empresa">${esc(p.empresa)}</p><p>${esc(p.texto)}</p>${chips(p.tags)}</div></article>`).join('');
  $('#rejilla-montajes').innerHTML = montajes.map((m) => `
    <article><span class="franja" style="background:${m.color}"></span><p class="tipo">${esc(m.area)}</p><h3>${esc(m.titulo)}</h3><p>${esc(m.texto)}</p><p class="resultado">${esc(m.resultado)}</p>${chips(m.tags)}</article>`).join('');
  $('#rejilla-cred').innerHTML = credenciales.map((c) => `
    <article><p class="tipo">${esc(c.tipo)}</p><h3>${esc(c.titulo)}</h3><p class="org">${esc(c.org)}</p><p>${esc(c.texto)}</p></article>`).join('');

  /* ---------- Pausar animaciones ---------- */
  const raiz = document.documentElement;
  const botonPausa = $('#pausa');
  const ponerPausa = (on) => {
    raiz.classList.toggle('pausado', on);
    botonPausa.setAttribute('aria-pressed', on);
    botonPausa.textContent = on ? 'Reanudar animaciones' : 'Pausar animaciones';
    try { localStorage.setItem('ms-pausa', on ? '1' : '0'); } catch {}
  };
  botonPausa.addEventListener('click', () => ponerPausa(!raiz.classList.contains('pausado')));
  try { if (localStorage.getItem('ms-pausa') === '1') ponerPausa(true); } catch {}

  const puertos = [...document.querySelectorAll('.puerto')];
  const detalle = $('#detalle');
  function conectar(i) {
    const m = areas[i];
    puertos.forEach((b, j) => {
      b.setAttribute('aria-selected', j === i);
      b.tabIndex = j === i ? 0 : -1;
      const svg = b.querySelector('.cable');
      if (window.gsap && !quieto) gsap.to(svg, { y: j === i ? -16 : 0, duration: .35, ease: 'back.out(3)' });
      else svg.style.transform = j === i ? 'translateY(-16px)' : '';
    });
    detalle.setAttribute('aria-labelledby', 'puerto-' + i);
    detalle.innerHTML = `<span class="franja" style="background:${m.color}"></span>
      <p class="tipo">${esc(m.sub)}</p>
      <h3>${esc(m.titulo)}</h3><p>${esc(m.texto)}</p>
      <ul class="tareas">${m.tareas.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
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
    if (visible && !document.documentElement.classList.contains('pausado')) { paso(); dibujar(); }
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
