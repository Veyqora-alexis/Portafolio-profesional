// Contenido del portafolio — todo lo editable vive aquí.

export const profile = {
  name: 'Bryan Ramos Borjas',
  brand: 'BRYAN RAMOS',
  alias: 'Alexis', // usuario en GitHub (@Veyqora-alexis)
  // Qué busco: se muestra en Sobre mí y en Contacto
  seeking: 'Busco empleo como desarrollador full stack (presencial, híbrido o remoto) y también tomo proyectos freelance a través de Veyqora, el estudio que fundé.',
  role: 'Full Stack Developer',
  city: 'Lima, Perú',
  tz: 'America/Lima',
  email: 'bryanramosborjas2001@gmail.com',
  whatsapp: 'https://wa.me/51942853987',
  github: 'https://github.com/Veyqora-alexis',
  instagram: 'https://www.instagram.com/alexis_borjas_11',
  facebook: 'https://www.facebook.com/profile.php?id=61581022861879',
  photo: 'profile-origen.jpg',
  heroPhoto: 'profile-hero.jpg',
  cover: 'profile-portada.webp', // retrato recortado de la portada
}

// Veyqora Dev — tu estudio (aparece en el mini mundo, en el póster)
export const veyqora = {
  name: 'Veyqora Dev',
  web: 'https://veyqora-frontend.vercel.app/',
  instagram: 'https://www.instagram.com/veyqora_devs/',
  line: 'Estudio de desarrollo web que fundé. Conoce los servicios, proyectos y el equipo en la página.',
}

// Certificaciones — pega aquí el enlace público de tu insignia en Credly (credly: 'https://www.credly.com/badges/...')
// Si guardas la imagen oficial de la insignia en /public (por ejemplo 'devnet-associate.png'), ponla en badge.
export const certifications = [
  {
    name: 'DevNet Associate',
    issuer: 'Cisco Networking Academy',
    year: '2026',
    kind: 'Insignia de curso + Certificado',
    lines: ['DevNet', 'Associate'],
    pdf: 'certificados/devnet-associate.pdf',
    credly: '',
    badge: '',
    skills: ['APIs REST', 'Python', 'Automatización de redes', 'DevOps · CI/CD', 'Redes'],
    desc: 'Desarrollo de software sobre infraestructura de red: consumo y diseño de APIs, automatización con Python y despliegue de aplicaciones con prácticas DevOps.',
  },
  {
    name: 'Introducción a Cisco Packet Tracer',
    issuer: 'Cisco Networking Academy',
    year: '2026',
    kind: 'Certificado + Logro',
    lines: ['Packet', 'Tracer'],
    pdf: 'certificados/packet-tracer.pdf',
    credly: '',
    badge: '',
    skills: ['Simulación de redes', 'Topologías', 'Configuración de dispositivos'],
    desc: 'Diseño y simulación de redes en Packet Tracer: armar topologías, configurar dispositivos y probar la conectividad antes de llevarla a equipos reales.',
  },
  {
    name: 'IT Essentials',
    issuer: 'Cisco Networking Academy',
    year: '2022',
    kind: 'Credencial de estudiante',
    lines: ['IT', 'Essentials'],
    pdf: 'certificados/it-essentials.pdf',
    credly: '',
    badge: '',
    skills: ['Hardware y ensamblaje', 'Windows · Linux · macOS', 'Redes LAN', 'Seguridad básica', 'Soporte técnico'],
    desc: 'Armado, mantenimiento y diagnóstico de equipos, instalación y soporte de sistemas operativos, configuración de redes LAN e Internet, y seguridad básica de usuarios, datos y red.',
  },
]

export const projects = [
  {
    id: 1,
    title: 'De los Reyes ERP',
    short: 'De los Reyes',
    category: 'FULL STACK',
    tech: ['Java', 'Spring Boot', 'React', 'TypeScript', 'TailwindCSS', 'PostgreSQL', 'Electron'],
    description:
      'Sistema ERP de inventario, ventas y servicio técnico para una tienda de repuestos Peugeot, Citroën y Renault: productos, stock, ventas con boletas por correo, clientes y vehículos, reportes, auditoría y app de escritorio con respaldos automáticos.',
    status: 'ACTIVO',
    year: '2026',
    icon: 'car',
    github: 'https://github.com/Veyqora-alexis/Sistema-de-Inventario---DE-LOS-REYES-',
    demoSim: 'demos/de-los-reyes/',
    featured: true,
    client: 'Cliente real: Repuestos De los Reyes',
    story: {
      problema: 'Una tienda real de repuestos necesitaba controlar stock, ventas, clientes y servicio técnico en un solo sistema, y seguir vendiendo aunque se cayera el Internet del local.',
      decision: 'Lo entregué como app de escritorio para Windows (Electron) que levanta su propio PostgreSQL portable, la API en Spring Boot y la interfaz en React: funciona sin Internet y hace copias de seguridad automáticas al abrir y cerrar.',
      resultado: 'Instalador para Windows en uso por la tienda, con login JWT y roles, boletas por correo, auditoría de acciones y restauración de respaldos desde el menú.',
    },
  },
  {
    id: 2,
    title: 'Andes Aventura — App Android',
    short: 'Andes Aventura',
    category: 'MÓVIL',
    tech: ['Kotlin', 'Android', 'Firebase', 'Google Maps'],
    description:
      'App Android nativa para reservar paquetes de turismo de aventura en Cusco: registro e inicio de sesión con Firebase, lista y detalle de reservas, cambio de estado y punto de encuentro en Google Maps.',
    status: 'COMPLETADO',
    year: '2026',
    icon: 'mobile',
    github: 'https://github.com/Veyqora-alexis/andes-aventura-app',
    demoSim: 'demos/andes-aventura/',
    featured: true,
    story: {
      problema: 'Proyecto académico para una agencia (ficticia) de turismo de aventura en Cusco: registrar reservas, seguir su estado y mostrarle al viajero dónde es el punto de encuentro.',
      decision: 'App nativa en Kotlin con Firebase Authentication y Cloud Firestore (sin servidor propio que mantener) y Google Maps; si no hay GPS, la app usa una ubicación simulada en Cusco para no bloquear al usuario.',
      resultado: 'Flujo completo de reserva: paquetes, formulario validado con DatePicker, estados PENDIENTE → CONFIRMADO → FINALIZADO y mapa. Proyecto en equipo de dos personas.',
    },
  },
  {
    id: 14,
    heavy: true, // three.js: en el carrete solo se carga quieta al centro, nunca precargada
    title: 'Veyqora — Sitio web',
    short: 'Veyqora',
    category: 'FRONTEND',
    tech: ['Astro', 'three.js', 'JavaScript', 'CSS'],
    description:
      'Sitio web de Veyqora, el estudio de desarrollo que fundé: portada con una oficina 3D en three.js y avatares animados, logo V en 3D, servicios, proyectos con filtros, equipo y formulario de contacto. Hecho con Astro y publicado en Vercel.',
    status: 'ACTIVO',
    year: '2026',
    icon: 'briefcase',
    github: 'https://github.com/Veyqora-devs/Veyqora-Frontend',
    demo: 'https://veyqora-frontend.vercel.app',
    featured: true,
  },
  {
    id: 3,
    heavy: true, // three.js: en el carrete solo se carga quieta al centro, nunca precargada
    title: 'Portafolio profesional',
    short: 'Portafolio',
    category: 'FRONTEND',
    tech: ['React', 'Vite', 'Framer Motion', 'three.js', 'Canvas 2D'],
    description:
      'Este portafolio: un mini mundo isométrico en Canvas 2D que se recorre con teclado o joystick táctil, núcleo 3D con three.js y calidad adaptativa para ir fluido en celulares y PC.',
    status: 'ACTIVO',
    year: '2026',
    icon: 'briefcase',
    github: 'https://github.com/Veyqora-alexis/Portafolio-profesional',
    demo: 'https://portafolio-profesional-one-rho.vercel.app',
    featured: true,
  },
  {
    id: 4,
    reel: 'shot', // arranca Python (Pyodide) al abrir: en el carrete va la captura y en vivo solo con "Probar la demo"
    title: 'DevOps Network Automation',
    short: 'Network Automation',
    category: 'DEVOPS',
    tech: ['Python', 'Ansible', 'Docker', 'Jenkins'],
    description:
      'Automatización de inventario y configuración de una red Cisco: API REST de Catalyst Center, cambios con RESTCONF, NETCONF y Ansible sobre IOS-XE, avisos a Webex, reportes en JSON, CSV, YAML y XML, contenedor Docker y pipeline en Jenkins.',
    status: 'COMPLETADO',
    year: '2026',
    icon: 'network',
    github: 'https://github.com/Veyqora-alexis/devops-network-automation',
    demoSim: 'demos/network-automation/',
    featured: true,
    story: {
      problema: 'Sacar el inventario y cambiar la configuración de equipos Cisco a mano, uno por uno, es lento y deja errores sin registro.',
      decision: 'Un solo proyecto en Python que habla con la red por REST (Catalyst Center), RESTCONF, NETCONF y Ansible, con pruebas en pytest usando mocks para poder probar sin red; las credenciales solo viven en .env o en Jenkins.',
      resultado: 'Inventario exportado en JSON, CSV, YAML y XML, aviso automático a Webex, imagen Docker con usuario sin privilegios y pipeline en Jenkins. Probado en la DEVASC VM.',
    },
  },
  {
    id: 5,
    title: 'Gestor de Finanzas Personales',
    short: 'Finanzas',
    category: 'BACKEND-API',
    tech: ['Java', 'Spring Boot', 'MySQL', 'REST API'],
    description:
      'API REST en Spring Boot con login JWT para registrar ingresos y gastos, y un endpoint de resumen que devuelve saldo, totales y gastos por categoría para armar el dashboard. La demo incluye un frontend completo (Finly) conectado a la API.',
    status: 'ACTIVO',
    year: '2026',
    icon: 'wallet',
    github: 'https://github.com/Veyqora-alexis/Gestor-de-Finanzas-Personales',
    demoSim: 'demos/finanzas/',
    featured: true,
  },
  {
    id: 6,
    title: 'Análisis de Datos — Online Retail',
    short: 'Online Retail',
    category: 'DATA SCIENCE',
    tech: ['Python', 'Pandas', 'NumPy', 'Matplotlib', 'Jupyter'],
    description:
      'Análisis exploratorio (EDA) del dataset Online Retail. Identifica patrones de compra, países con mayores ventas y comportamiento de clientes mediante visualizaciones interactivas.',
    status: 'COMPLETADO',
    year: '2026',
    icon: 'chart',
    github: 'https://github.com/Veyqora-alexis/Analisis-de-Datos',
    demoSim: 'demos/online-retail/',
    featured: true,
  },
  {
    id: 7,
    downloads: true, // la demo descarga la boleta en PDF
    title: 'Generador de Boletas',
    short: 'Boletas',
    category: 'FRONTEND',
    tech: ['HTML', 'CSS', 'JavaScript'],
    description:
      'Herramienta web para generar boletas de pago de forma rápida y estructurada, lista para impresión o exportación.',
    status: 'COMPLETADO',
    year: '2025',
    icon: 'invoice',
    github: 'https://github.com/Veyqora-alexis/generador-de-boletas',
    demo: 'https://generador-de-boletas.vercel.app',
  },
  {
    id: 8,
    title: 'Gestión de Cursos',
    short: 'Cursos',
    category: 'FRONTEND',
    tech: ['Angular', 'TypeScript', 'SCSS'],
    description:
      'Aplicación web en Angular para gestionar cursos y usuarios con inicio de sesión, rutas protegidas por rol y paneles distintos para administrador, profesor y estudiante.',
    status: 'COMPLETADO',
    year: '2025',
    icon: 'cap',
    github: 'https://github.com/Veyqora-alexis/GestionCursos',
    demoSim: 'demos/gestion-cursos/',
  },
  {
    id: 9,
    title: 'Biblioteca API',
    short: 'Biblioteca',
    category: 'BACKEND-API',
    tech: ['Java', 'Spring Boot', 'REST API'],
    description:
      'API RESTful para la gestión de una biblioteca digital: catálogo de libros, préstamos, usuarios y notificaciones.',
    status: 'COMPLETADO',
    year: '2025',
    icon: 'book',
    github: 'https://github.com/Veyqora-alexis/BibliotecaApi',
    demoSim: 'demos/biblioteca/',
  },
  {
    id: 10,
    title: 'Gestión App — PYMES',
    short: 'PYMES',
    category: 'BACKEND-API',
    tech: ['Java', 'Adapter', 'Proxy', 'Observer', 'Strategy'],
    description:
      'Aplicación para PYMES implementando patrones de diseño GoF: Adapter, Proxy, Observer, Strategy, Command, Memento e Iterator.',
    status: 'COMPLETADO',
    year: '2025',
    icon: 'cog',
    github: 'https://github.com/Veyqora-alexis/gestion-app-',
    demoSim: 'demos/pymes/',
  },
  {
    id: 11,
    title: 'Veterinaria Patitas Felices',
    short: 'Veterinaria',
    category: 'FULL STACK',
    tech: ['TypeScript', 'React', 'Node.js'],
    description:
      'Sistema de gestión veterinaria: registro de mascotas, citas, historial médico e inventario de productos.',
    status: 'COMPLETADO',
    year: '2025',
    icon: 'paw',
    github: 'https://github.com/Veyqora-alexis/Veterinaria-patitas-felices',
    demoSim: 'demos/veterinaria/',
  },
  {
    id: 12,
    title: 'Gestión de Soporte Técnico',
    short: 'Soporte',
    category: 'BACKEND-API',
    tech: ['Java', 'Spring Boot', 'REST API'],
    description:
      'API para gestionar tickets de soporte técnico: creación, asignación, seguimiento y resolución de incidencias.',
    status: 'COMPLETADO',
    year: '2025',
    icon: 'headset',
    github: 'https://github.com/Veyqora-alexis/Gestion-de-soporte-tecnico',
    demoSim: 'demos/soporte/',
  },
  {
    id: 13,
    title: 'Sistema Financiero SERF',
    short: 'SERF',
    category: 'BACKEND-API',
    tech: ['Java', 'Spring Boot', 'MySQL'],
    description:
      'Sistema financiero institucional SERF-FINANCORP para manejo de cuentas, transacciones y reportes bancarios.',
    status: 'COMPLETADO',
    year: '2025',
    icon: 'bank',
    github: 'https://github.com/Veyqora-alexis/Sistema-financiero-SERF-FINANCORP-',
    demoSim: 'demos/serf/',
  },
]

export const categories = ['TODOS', 'FULL STACK', 'MÓVIL', 'BACKEND-API', 'FRONTEND', 'DATA SCIENCE', 'DEVOPS']

export const timeline = [
  { year: '2020–22', title: 'Fundamentos', desc: 'HTML, CSS, JavaScript y React. Certificación IT Essentials de Cisco: hardware, redes y soporte.' },
  { year: '2025', title: 'Backend con Java', desc: 'APIs REST con Spring Boot (Biblioteca, Soporte técnico, SERF) y un sistema full stack en React + Node.js.' },
  { year: '2026', title: 'Primer cliente real', desc: 'ERP para Repuestos De los Reyes, app Android, automatización de redes y Cisco DevNet Associate.' },
  { year: 'Hoy', title: 'Veyqora y lo que sigue', desc: 'Fundé Veyqora Dev. Busco empleo como full stack y sigo tomando proyectos freelance.' },
]

export const practice = [
  { n: '01', t: 'Impacto real', d: 'Cada proyecto empieza por el problema que resuelve, no por la herramienta de moda.' },
  { n: '02', t: 'Front + back', d: 'Interfaces cuidadas sobre un backend sólido: el producto completo, listo para producción.' },
  { n: '03', t: 'Rendimiento', d: 'Medir antes de optimizar. Cargas rápidas, APIs eficientes y código mantenible.' },
  { n: '04', t: 'Escalabilidad', d: 'Arquitectura y patrones de diseño pensados para crecer sin reescribir.' },
]

// Barras principales (pestañas)
// Skills: una sola fuente para íconos y barras (icono por clave, se resuelve en Skills.jsx)
export const stack = [
  { title: 'Frontend', skills: [
    { name: 'HTML', daily: true, icon: 'html' }, { name: 'CSS', daily: true, icon: 'css' },
    { name: 'JavaScript', daily: true, icon: 'js' }, { name: 'React', daily: true, icon: 'react' },
    { name: 'Angular', daily: false, icon: 'angular' }, { name: 'Vue', daily: false, icon: 'vue' },
    { name: 'TypeScript', daily: false, icon: 'ts' }, { name: 'TailwindCSS', daily: true, icon: 'tailwind' },
    { name: 'Framer Motion', daily: false, icon: 'framer' },
  ] },
  { title: 'Backend', skills: [
    { name: 'Node.js', daily: true, icon: 'node' }, { name: 'Express.js', daily: false, icon: 'express' },
    { name: 'Java / Spring', daily: true, icon: 'java' },
    { name: 'C#', daily: false, icon: 'dotnet' }, { name: 'Python', daily: false, icon: 'python' },
  ] },
  { title: 'Bases de datos', skills: [
    { name: 'MongoDB', daily: false, icon: 'mongo' }, { name: 'MySQL', daily: true, icon: 'mysql' },
    { name: 'SQL Server', daily: false, icon: 'db' },
  ] },
  { title: 'Herramientas', skills: [
    { name: 'Git', daily: true, icon: 'git' }, { name: 'Postman', daily: true, icon: 'postman' },
    { name: 'Vite', daily: false, icon: 'vite' }, { name: 'Swagger', daily: false, icon: 'swagger' },
    { name: 'Jupyter', daily: false, icon: 'jupyter' }, { name: 'VS Code', daily: true, icon: 'code' },
    { name: 'Docker', daily: false, icon: 'docker' }, { name: 'Figma', daily: false, icon: 'figma' },
  ] },
]

// El orden de este menú es el número de cada sección (01, 02…)
export const nav = [
  { id: 'manifiesto', label: 'Qué hago' },
  { id: 'proyectos', label: 'Proyectos' },
  { id: 'sobre-mi', label: 'Sobre mí' },
  { id: 'skills', label: 'Skills' },
  { id: 'album', label: 'Álbum' },
  { id: 'contacto', label: 'Contacto' },
]

// ── Iskra: datos de apoyo ──
export const heat = [
  { n: 10, sup: '+', l: 'Proyectos publicados', line: 'APIs, front-ends y análisis de datos en GitHub.' },
  { n: 4, sup: 'años', l: 'Escribiendo código', line: 'Desde HTML suelto hasta sistemas full stack.' },
  { n: stack.reduce((a, g) => a + g.skills.length, 0), sup: '', l: 'Tecnologías en uso', line: 'Del navegador a la base de datos y el despliegue.' },
]

// Oficios (skills fijados al hacer scroll). stack = índices de `stack`
export const crafts = [
  { word: 'Frontend', idx: 0, stack: [0], line: 'Interfaces rápidas, accesibles y con movimiento: React, TypeScript y CSS bien escrito.' },
  { word: 'Backend', idx: 1, stack: [1, 2], line: 'APIs REST sólidas con Java / Spring Boot y Node.js, sobre bases de datos bien modeladas.' },
  { word: 'Tooling', idx: 2, stack: [3], line: 'Git, Postman, Swagger, Docker y Jupyter para entregar, documentar y medir.' },
]

export const manifestoTags = ['React', 'Java', 'Spring Boot', 'Node.js', 'Python', 'SQL', 'APIs REST']
