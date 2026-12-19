// Contenido del portafolio — todo lo editable vive aquí.

export const profile = {
  name: 'Bryan Ramos Borjas',
  brand: 'ALEXIS',
  role: 'Full Stack Developer',
  city: 'Lima, Perú',
  tz: 'America/Lima',
  email: 'bryanramosborjas2001@gmail.com',
  phone: '+51 942 853 987',
  whatsapp: 'https://wa.me/51942853987',
  github: 'https://github.com/Veyqora-alexis',
  instagram: 'https://www.instagram.com/alexis_borjas_11',
  facebook: 'https://www.facebook.com/profile.php?id=61581022861879',
  photo: 'profile-origen.jpg',
  heroPhoto: 'profile-hero.jpg',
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
    tech: ['Java', 'Spring Boot', 'React', 'TypeScript', 'PostgreSQL', 'Electron'],
    description:
      'Sistema ERP de inventario, ventas y servicio técnico para una tienda de repuestos Peugeot, Citroën y Renault: productos, stock, ventas con boletas por correo, clientes y vehículos, reportes, auditoría y app de escritorio con respaldos automáticos.',
    status: 'ACTIVO',
    year: '2026',
    icon: 'car',
    github: 'https://github.com/Veyqora-alexis/Sistema-de-Inventario---DE-LOS-REYES-',
    demoSim: 'demos/de-los-reyes/',
    featured: true,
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
  },
  {
    id: 14,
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
    title: 'Portafolio profesional',
    short: 'Portafolio',
    category: 'FRONTEND',
    tech: ['React', 'Vite', 'three.js', 'Canvas 2D'],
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
  },
  {
    id: 5,
    title: 'Gestor de Finanzas Personales',
    short: 'Finanzas',
    category: 'BACKEND-API',
    tech: ['Java', 'Spring Boot', 'MySQL', 'REST API'],
    description:
      'API backend para gestionar eficientemente las finanzas personales. Registra, organiza y analiza ingresos, gastos y presupuestos con una visión clara del estado financiero del usuario.',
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
  { year: '2020', title: 'Primeros pasos en web', desc: 'HTML, CSS, JavaScript — el inicio de la aventura' },
  { year: '2021', title: 'React & ecosistema JS', desc: 'React, Node.js, primeros proyectos freelance' },
  { year: '2022', title: 'Especialización frontend', desc: 'UI/UX, animaciones, optimización de rendimiento' },
  { year: '2024', title: 'Full stack & DevOps', desc: 'Proyectos completos, bases de datos, despliegue en la nube' },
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
    { name: 'HTML', level: 90, icon: 'html' }, { name: 'CSS', level: 85, icon: 'css' },
    { name: 'JavaScript', level: 88, icon: 'js' }, { name: 'React', level: 85, icon: 'react' },
    { name: 'Angular', level: 70, icon: 'angular' }, { name: 'Vue', level: 65, icon: 'vue' },
    { name: 'TypeScript', level: 80, icon: 'ts' }, { name: 'TailwindCSS', level: 92, icon: 'tailwind' },
    { name: 'Framer Motion', level: 80, icon: 'framer' },
  ] },
  { title: 'Backend', skills: [
    { name: 'Node.js', level: 85, icon: 'node' }, { name: 'Express.js', level: 80, icon: 'express' },
    { name: 'Java / Spring', level: 90, icon: 'java' },
    { name: 'C#', level: 75, icon: 'dotnet' }, { name: 'Python', level: 75, icon: 'python' },
  ] },
  { title: 'Bases de datos', skills: [
    { name: 'MongoDB', level: 80, icon: 'mongo' }, { name: 'MySQL', level: 85, icon: 'mysql' },
    { name: 'SQL Server', level: 75, icon: 'db' },
  ] },
  { title: 'Herramientas', skills: [
    { name: 'Git', level: 95, icon: 'git' }, { name: 'Postman', level: 85, icon: 'postman' },
    { name: 'Vite', level: 80, icon: 'vite' }, { name: 'Swagger', level: 75, icon: 'swagger' },
    { name: 'Jupyter', level: 70, icon: 'jupyter' }, { name: 'VS Code', level: 98, icon: 'code' },
    { name: 'Docker', level: 70, icon: 'docker' }, { name: 'Figma', level: 80, icon: 'figma' },
  ] },
  { title: 'Ofimática', skills: [
    { name: 'Excel', level: 85, icon: 'excel' }, { name: 'Word', level: 90, icon: 'word' },
    { name: 'PowerPoint', level: 88, icon: 'ppt' },
  ] },
]

export const nav = [
  { id: 'inicio', label: 'Inicio' },
  { id: 'proyectos', label: 'Proyectos' },
  { id: 'sobre-mi', label: 'Sobre mí' },
  { id: 'skills', label: 'Skills' },
  { id: 'contacto', label: 'Contacto' },
]

// ── Iskra: datos de apoyo ──
export const heat = [
  { n: 10, sup: '+', l: 'Proyectos publicados', line: 'APIs, front-ends y análisis de datos en GitHub.' },
  { n: 4, sup: 'años', l: 'Escribiendo código', line: 'Desde HTML suelto hasta sistemas full stack.' },
  { n: 23, sup: '', l: 'Tecnologías en uso', line: 'Del navegador a la base de datos y la oficina.' },
]

// Oficios (skills fijados al hacer scroll). stack = índices de `stack`
export const crafts = [
  { word: 'Frontend', idx: 0, stack: [0], line: 'Interfaces rápidas, accesibles y con movimiento: React, TypeScript y CSS bien escrito.' },
  { word: 'Backend', idx: 1, stack: [1, 2], line: 'APIs REST sólidas con Java / Spring Boot y Node.js, sobre bases de datos bien modeladas.' },
  { word: 'Tooling', idx: 2, stack: [3, 4], line: 'Git, Postman, Swagger y Jupyter para entregar, documentar y medir — y ofimática al día.' },
]

export const manifestoTags = ['React', 'Java', 'Spring Boot', 'Node.js', 'Python', 'SQL', 'APIs REST']
