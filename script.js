// Objeto principal que contiene todos los textos traducibles de la web.
// Se organiza por código de idioma ('es' para español, 'en' para inglés).
const translations = {
    es: {
        nav_about: "Sobre mí",
        nav_projects: "Proyectos",
        nav_skills: "Habilidades",
        nav_contact: "Contacto",
        hero_subtitle: "Técnico en Sistemas Informáticos y Redes",
        hero_btn_projects: "Ver proyectos",
        hero_btn_contact: "Contactar",
        about_title: "Sobre mí",
        about_text: "Hola, soy <strong>Marcos Soria</strong>. Estudié en el colegio La Purísima Valencia y actualmente curso un grado superior de <strong>ASIR (Administración de Sistemas Informáticos en Red)</strong>. Estuve durante Junio de 2025 en una empresa de soporte IT, donde pude aprender a resolver problemas técnicos y ayudar a personas que requerían soporte técnico. Me apasiona la informática y ayudar a personas que no tienen tanta experiencia en el campo.",
        about_focus_title: "Lo que busco",
        about_focus_1: "Primeras oportunidades en soporte IT o sistemas.",
        about_focus_2: "Prácticas en empresas con buen ambiente técnico.",
        about_focus_3: "Proyectos donde pueda seguir mejorando.",
        social_linkedin: "LinkedIn",
        social_github: "GitHub",
        social_email: "Email",
        projects_title: "Proyectos y Logros",
        projects_intro: "Algunos de los trabajos realizados durante la realización de mi grado.",
        project_1_title: "Ganador Hackathon INCIBE 2025",
        project_1_desc: "Creación de una empresa de protección contra ransomware. Proyecto ganador organizado por INCIBE, enfocado en ciberseguridad y defensa proactiva.",
        project_2_title: "Implementación Windows Server",
        project_2_desc: "Despliegue y configuración integral de servicios en Windows Server: Active Directory, DNS, DHCP, GPO y gestión de usuarios.",
        project_3_title: "Desarrollo Web con IA",
        project_3_desc: "Desarrollo web avanzado potenciado por herramientas de Inteligencia Artificial como Gemini, OpenAI, Perplexity y Claude para optimización y código eficiente.",
        project_4_title: "Diseño de Redes Packet Tracer",
        project_4_desc: "Diseño, organización y configuración de topologías de red complejas utilizando Cisco Packet Tracer, incluyendo routing y switching.",
        project_5_title: "Proyecto ABP: Cooperativa",
        project_5_desc: "Creación integral de una cooperativa: desarrollo web, presupuesto, administración de servidor, base de datos y diseño de red en Packet Tracer con selección de hardware.",
        project_6_title: "2º Premio Girls4STEM",
        project_6_desc: "Actividad de concienciación sobre la poca presencia de mujeres en ámbitos STEM. Realización de un video para concienciar del problema.",
        skills_title: "Habilidades",
        skills_intro: "Competencias técnicas y áreas de conocimiento.",
        skill_web_title: "Desarrollo Web",
        skill_web_desc: "HTML5, CSS3 y diseño responsive.",
        skill_hardware_title: "Hardware",
        skill_hardware_desc: "Montaje, diagnóstico y reparación de equipos.",
        skill_networks_title: "Redes",
        skill_networks_desc: "Configuración LAN/WLAN y administración básica.",
        skill_os_title: "Sistemas Operativos",
        skill_os_desc: "Administración de Windows y Linux.",
        skill_support_title: "Soporte IT",
        skill_support_desc: "Resolución de incidencias y atención al usuario.",
        skill_cyber_title: "Ciberseguridad",
        skill_cyber_desc: "Buenas prácticas y seguridad básica.",
        contact_title: "Contacto",
        contact_intro: "¿Tienes alguna propuesta o quieres contactar conmigo? Aquí tienes mis redes.",
        contact_email: "Email",
        contact_linkedin: "LinkedIn",
        contact_linkedin_action: "Conectar en LinkedIn",
        contact_github: "GitHub",
        contact_github_action: "Ver repositorio",
        contact_location: "Ubicación",
        contact_location_val: "Valencia, España",
        form_name: "Nombre",
        form_name_placeholder: "Tu nombre",
        form_email: "Correo electrónico",
        form_email_placeholder: "tucorreo@ejemplo.com",
        form_message: "Mensaje",
        form_message_placeholder: "¿En qué puedo ayudarte?",
        form_submit: "Enviar mensaje",
        form_success: "¡Mensaje enviado con éxito! Te responderé pronto.",
        cookies_text: "Utilizamos cookies para mejorar tu experiencia.",
        cookies_accept: "Aceptar",
        tag_cybersecurity: "Ciberseguridad",
        tag_generative_ai: "IA Generativa",
        tag_web_dev: "Desarrollo Web",
        tag_networks: "Redes",
        tag_project_management: "Gestión de Proyectos",
        tag_global_infra: "Infraestructura Global",
        tag_entrepreneurship: "Emprendimiento",
        tag_equality: "Igualdad",
        tag_video_editing: "Edición de Video"
    },
    en: {
        nav_about: "About Me",
        nav_projects: "Projects",
        nav_skills: "Skills",
        nav_contact: "Contact",
        hero_subtitle: "System Administration & Network Technician",
        hero_btn_projects: "View Projects",
        hero_btn_contact: "Contact Me",
        about_title: "About Me",
        about_text: "Hi, I'm <strong>Marcos Soria</strong>. I studied at La Purísima Valencia school and I am currently studying a higher degree in <strong>ASIR (Administration of Networked Computer Systems)</strong>. During June 2025, I worked at an IT support company, where I learned to solve technical problems and help people requiring technical support. I am passionate about computing and helping people with less experience in the field.",
        about_focus_title: "What I'm looking for",
        about_focus_1: "First opportunities in IT support or systems.",
        about_focus_2: "Internships in companies with a good technical environment.",
        about_focus_3: "Projects where I can keep improving.",
        social_linkedin: "LinkedIn",
        social_github: "GitHub",
        social_email: "Email",
        projects_title: "Projects & Achievements",
        projects_intro: "Some of the work done during my degree.",
        project_1_title: "INCIBE Hackathon Winner 2025",
        project_1_desc: "Creation of a ransomware protection company. Winning project organized by INCIBE, focused on cybersecurity and proactive defense.",
        project_2_title: "Windows Server Implementation",
        project_2_desc: "Comprehensive deployment and configuration of Windows Server services: Active Directory, DNS, DHCP, GPO, and user management.",
        project_3_title: "AI Web Development",
        project_3_desc: "Advanced web development powered by AI tools like Gemini, OpenAI, Perplexity, and Claude for optimization and efficient code.",
        project_4_title: "Packet Tracer Network Design",
        project_4_desc: "Design, organization, and configuration of complex network topologies using Cisco Packet Tracer, including routing and switching.",
        project_5_title: "PBL Project: Cooperative",
        project_5_desc: "Comprehensive creation of a cooperative: web development, budgeting, server administration, database, and network design in Packet Tracer with hardware selection.",
        project_6_title: "2nd Prize Girls4STEM",
        project_6_desc: "Awareness activity about the low presence of women in STEM fields. Creation of a video to raise awareness of the problem.",
        skills_title: "Skills",
        skills_intro: "Technical competencies and areas of knowledge.",
        skill_web_title: "Web Development",
        skill_web_desc: "HTML5, CSS3, and responsive design.",
        skill_hardware_title: "Hardware",
        skill_hardware_desc: "Assembly, diagnosis, and equipment repair.",
        skill_networks_title: "Networks",
        skill_networks_desc: "LAN/WLAN configuration and basic administration.",
        skill_os_title: "Operating Systems",
        skill_os_desc: "Windows and Linux administration.",
        skill_support_title: "IT Support",
        skill_support_desc: "Incident resolution and user support.",
        skill_cyber_title: "Cybersecurity",
        skill_cyber_desc: "Best practices and basic security.",
        contact_title: "Contact",
        contact_intro: "Do you have a proposal or want to contact me? Here are my networks.",
        contact_email: "Email",
        contact_linkedin: "LinkedIn",
        contact_linkedin_action: "Connect on LinkedIn",
        contact_github: "GitHub",
        contact_github_action: "View repository",
        contact_location: "Location",
        contact_location_val: "Valencia, Spain",
        form_name: "Name",
        form_name_placeholder: "Your name",
        form_email: "Email",
        form_email_placeholder: "youremail@example.com",
        form_message: "Mensaje",
        form_message_placeholder: "How can I help you?",
        form_submit: "Send Message",
        form_success: "Message sent successfully! I'll reply soon.",
        cookies_text: "We use cookies to improve your experience.",
        cookies_accept: "Accept",
        tag_cybersecurity: "Cybersecurity",
        tag_generative_ai: "Generative AI",
        tag_web_dev: "Web Development",
        tag_networks: "Networks",
        tag_project_management: "Project Management",
        tag_global_infra: "Global Infrastructure",
        tag_entrepreneurship: "Entrepreneurship",
        tag_equality: "Equality",
        tag_video_editing: "Edición de Video"
    }
};

// Lógica para el menú móvil (hamburguesa)
// Al hacer clic en el botón, se alterna la clase 'show' para mostrar u ocultar el menú.
const navToggle = document.querySelector('.nav-toggle');
const navLinks = document.querySelector('.nav-links');

if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
        navLinks.classList.toggle('show');
    });
}

// Comportamiento de la barra de navegación al hacer scroll
const mainNav = document.querySelector('.main-nav');

if (mainNav) {
    // Función que decide si mostrar u ocultar la barra de navegación
    function handleNavScroll() {
        // Si el scroll es menor a 50px (estamos arriba), mostramos la barra
        if (window.scrollY < 50) {
            mainNav.classList.add('nav-visible');
        } else {
            // Si bajamos más, la ocultamos (o cambiamos su estilo según el CSS)
            mainNav.classList.remove('nav-visible');
        }
    }

    // Escuchamos el evento 'scroll' del navegador
    window.addEventListener('scroll', handleNavScroll);
    handleNavScroll(); // Initial check
}

// Botón para volver arriba
const scrollTopBtn = document.getElementById('scroll-top');

if (scrollTopBtn) {
    // Muestra el botón solo cuando hemos bajado más de 300px
    window.addEventListener('scroll', () => {
        if (window.scrollY > 300) {
            scrollTopBtn.classList.add('show');
        } else {
            scrollTopBtn.classList.remove('show');
        }
    });

    // Al hacer clic, sube suavemente al inicio de la página
    scrollTopBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

// Animación de las barras de habilidades
// Usamos IntersectionObserver para detectar cuándo el usuario ve la sección de habilidades.
const fills = document.querySelectorAll('.metric-fill');
const skillsSection = document.getElementById('habilidades');

if (skillsSection && fills.length) {
    const observer = new IntersectionObserver(
        (entries, obs) => {
            entries.forEach(entry => {
                // Si la sección entra en pantalla (es visible)
                if (entry.isIntersecting) {
                    fills.forEach(fill => {
                        // Leemos el porcentaje guardado en 'data-level' y lo aplicamos al ancho
                        const level = fill.dataset.level;
                        fill.style.width = level + '%';
                    });
                    // Dejamos de observar una vez que la animación se ha disparado
                    obs.disconnect();
                }
            });
        },
        { threshold: 0.3 } // Se activa cuando el 30% de la sección es visible
    );
    observer.observe(skillsSection);
}

// Gestión del aviso de Cookies
// Usamos localStorage para recordar si el usuario ya aceptó las cookies.
const cookiesBar = document.getElementById('cookies');
const aceptarCookies = document.getElementById('aceptar-cookies');

if (cookiesBar && aceptarCookies) {
    // Si NO hay registro en localStorage, mostramos la barra
    if (!localStorage.getItem('cookiesAceptadas')) {
        cookiesBar.classList.remove('hidden');
    }

    // Al aceptar, guardamos la decisión y ocultamos la barra
    aceptarCookies.addEventListener('click', () => {
        localStorage.setItem('cookiesAceptadas', 'true');
        cookiesBar.classList.add('hidden');
    });
}

// Validación del formulario de contacto antes de enviar
const form = document.getElementById('contact-form');
const successMsg = document.querySelector('.form-success');

if (form) {
    form.addEventListener('submit', (e) => {
        e.preventDefault(); // Evita que la página se recargue al enviar
        let valido = true;

        // Recorremos cada grupo de inputs para validarlos
        form.querySelectorAll('.form-group').forEach(group => {
            const input = group.querySelector('input, textarea');
            const error = group.querySelector('.error-msg');

            if (!input || !error) return;

            // Validación: Campo vacío
            if (!input.value.trim()) {
                error.textContent = 'Este campo es obligatorio.';
                valido = false;
                // Validación: Formato de email incorrecto
            } else if (input.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value)) {
                error.textContent = 'Introduce un correo válido.';
                valido = false;
            } else {
                // Si todo está bien, limpiamos el mensaje de error
                error.textContent = '';
            }
        });

        // Si todos los campos son válidos, simulamos el envío exitoso
        if (valido) {
            if (successMsg) {
                successMsg.hidden = false;
                setTimeout(() => (successMsg.hidden = true), 4000); // Ocultar mensaje tras 4s
            }
            form.reset(); // Limpiar formulario
        }
    });
}

// Cambio de Tema (Claro / Oscuro)
const themeToggle = document.getElementById('theme-toggle');
const body = document.body;

// Recuperamos el tema guardado anteriormente por el usuario
const currentTheme = localStorage.getItem('theme');
if (currentTheme === 'light') {
    body.classList.add('light-mode');
    if (themeToggle) themeToggle.textContent = '☀️';
}

if (themeToggle) {
    themeToggle.addEventListener('click', () => {
        // Alternamos la clase 'light-mode' en el body
        body.classList.toggle('light-mode');
        const isLight = body.classList.contains('light-mode');

        // Cambiamos el icono del botón
        themeToggle.textContent = isLight ? '☀️' : '🌙';

        // Guardamos la preferencia en localStorage para la próxima visita
        localStorage.setItem('theme', isLight ? 'light' : 'dark');
    });
}

// Cambio de Idioma (Español / Inglés)
const langToggle = document.getElementById('lang-toggle');
// Obtenemos el idioma guardado o usamos 'es' por defecto
let currentLang = localStorage.getItem('lang') || 'es';

// Función central para actualizar todos los textos de la página
function updateLanguage(lang) {
    document.documentElement.lang = lang;

    // Actualiza el contenido de texto de los elementos que tienen el atributo 'data-i18n'
    document.querySelectorAll('[data-i18n]').forEach(element => {
        const key = element.getAttribute('data-i18n');
        // Buscamos la traducción correspondiente en el objeto 'translations'
        if (translations[lang][key]) {
            // Usamos innerHTML para permitir etiquetas HTML (como negritas) dentro del texto
            element.innerHTML = translations[lang][key];
        }
    });

    // Actualiza los placeholders (textos de ayuda en inputs)
    document.querySelectorAll('[data-i18n-placeholder]').forEach(element => {
        const key = element.getAttribute('data-i18n-placeholder');
        if (translations[lang][key]) {
            element.placeholder = translations[lang][key];
        }
    });

    // Actualiza el texto del botón de cambio de idioma
    if (langToggle) {
        langToggle.textContent = lang === 'es' ? 'EN' : 'ES';
    }

    // Guarda la preferencia de idioma
    localStorage.setItem('lang', lang);
}

// Inicializamos el idioma al cargar la página
updateLanguage(currentLang);

// Evento para cambiar el idioma al hacer clic
if (langToggle) {
    langToggle.addEventListener('click', () => {
        // Alterna entre 'es' y 'en'
        currentLang = currentLang === 'es' ? 'en' : 'es';
        updateLanguage(currentLang);
    });
}
