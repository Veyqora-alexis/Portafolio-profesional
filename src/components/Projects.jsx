import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useInView } from 'react-intersection-observer'
import { FaWallet, FaChartBar, FaFileInvoice, FaBriefcase, FaBook, FaCog, FaPaw, FaHeadset, FaUniversity, FaStickyNote, FaCode } from 'react-icons/fa'

/* ─── DATA ─────────────────────────────────────────────────── */
const projects = [
  {
    id: 1,
    title: 'GESTOR DE FINANZAS PERSONALES',
    category: 'BACKEND-API',
    tech: ['Java', 'Spring Boot', 'MySQL', 'REST API'],
    description:
      'API backend para gestionar eficientemente las finanzas personales. Registra, organiza y analiza ingresos, gastos y presupuestos con una visión clara del estado financiero del usuario.',
    color: '#00f5ff',
    gradient: 'from-cyan-500/20 to-blue-600/10',
    status: 'ACTIVO',
    year: '2026',
    icon: <FaWallet />,
    github: 'https://github.com/alexis20010211/Gestor-de-Finanzas-Personales.git',
    featured: true,
  },
  {
    id: 2,
    title: 'ANÁLISIS DE DATOS - ONLINE RETAIL',
    category: 'DATA SCIENCE',
    tech: ['Python', 'Pandas', 'NumPy', 'Matplotlib', 'Jupyter'],
    description:
      'Análisis exploratorio (EDA) del dataset Online Retail. Identifica patrones de compra, países con mayores ventas y comportamiento de clientes mediante visualizaciones interactivas.',
    color: '#00ff88',
    gradient: 'from-green-500/20 to-emerald-600/10',
    status: 'COMPLETADO',
    year: '2026',
    icon: <FaChartBar />,
    github: 'https://github.com/alexis20010211/Analisis-de-Datos.git',
    featured: true,
  },
  {
    id: 3,
    title: 'GENERADOR DE BOLETAS',
    category: 'FRONTEND',
    tech: ['HTML', 'CSS', 'JavaScript'],
    description:
      'Herramienta web para generar boletas de pago de forma rápida y estructurada, lista para impresión o exportación.',
    color: '#f59e0b',
    gradient: 'from-yellow-500/20 to-orange-500/10',
    status: 'COMPLETADO',
    year: '2025',
    icon: <FaFileInvoice />,
    github: 'https://github.com/alexis20010211/generador-de-boletas',
  },
  {
    id: 4,
    title: 'PORTAFOLIO',
    category: 'FRONTEND',
    tech: ['JavaScript', 'React', 'CSS'],
    description:
      'Sitio web personal que muestra proyectos, habilidades y experiencia profesional con diseño moderno y animaciones.',
    color: '#f472b6',
    gradient: 'from-pink-500/20 to-rose-500/10',
    status: 'ACTIVO',
    year: '2025',
    icon: <FaBriefcase />,
    github: 'https://github.com/alexis20010211/Portafolio',
  },
  {
    id: 5,
    title: 'BIBLIOTECA API',
    category: 'BACKEND-API',
    tech: ['Java', 'Spring Boot', 'REST API'],
    description:
      'API RESTful para la gestión de una biblioteca digital: catálogo de libros, préstamos, usuarios y notificaciones.',
    color: '#818cf8',
    gradient: 'from-indigo-500/20 to-purple-500/10',
    status: 'COMPLETADO',
    year: '2025',
    icon: <FaBook />,
    github: 'https://github.com/alexis20010211/BibliotecaApi',
  },
  {
    id: 6,
    title: 'GESTION APP - PYMES',
    category: 'BACKEND-API',
    tech: ['Java', 'Adapter', 'Proxy', 'Observer', 'Strategy'],
    description:
      'Aplicación para PYMES implementando patrones de diseño GoF: Adapter, Proxy, Observer, Strategy, Command, Memento e Iterator.',
    color: '#34d399',
    gradient: 'from-emerald-500/20 to-teal-500/10',
    status: 'COMPLETADO',
    year: '2025',
    icon: <FaCog />,
    github: 'https://github.com/alexis20010211/gestion-app-',
  },
  {
    id: 7,
    title: 'VETERINARIA PATITAS FELICES',
    category: 'FULL STACK',
    tech: ['TypeScript', 'React', 'Node.js'],
    description:
      'Sistema de gestión veterinaria: registro de mascotas, citas, historial médico e inventario de productos.',
    color: '#fb923c',
    gradient: 'from-orange-500/20 to-red-500/10',
    status: 'COMPLETADO',
    year: '2025',
    icon: <FaPaw />,
    github: 'https://github.com/alexis20010211/Veterinaria-patitas-felices',
  },
  {
    id: 8,
    title: 'GESTIÓN DE SOPORTE TÉCNICO',
    category: 'BACKEND-API',
    tech: ['Java', 'Spring Boot', 'REST API'],
    description:
      'API para gestionar tickets de soporte técnico: creación, asignación, seguimiento y resolución de incidencias.',
    color: '#38bdf8',
    gradient: 'from-sky-500/20 to-blue-500/10',
    status: 'COMPLETADO',
    year: '2025',
    icon: <FaHeadset />,
    github: 'https://github.com/alexis20010211/Gestion-de-soporte-tecnico',
  },
  {
    id: 9,
    title: 'SISTEMA FINANCIERO SERF',
    category: 'BACKEND-API',
    tech: ['Java', 'Spring Boot', 'MySQL'],
    description:
      'Sistema financiero institucional SERF-FINANCORP para manejo de cuentas, transacciones y reportes bancarios.',
    color: '#a78bfa',
    gradient: 'from-violet-500/20 to-purple-600/10',
    status: 'COMPLETADO',
    year: '2025',
    icon: <FaUniversity />,
    github: 'https://github.com/alexis20010211/Sistema-financiero-SERF-FINANCORP-',
  },
  {
    id: 10,
    title: 'MAIN-NOTAS',
    category: 'BACKEND-API',
    tech: ['Java', 'Spring Boot'],
    description:
      'API de gestión de notas personales con operaciones CRUD, organización por etiquetas y búsqueda por contenido.',
    color: '#fdba74',
    gradient: 'from-orange-400/20 to-yellow-500/10',
    status: 'COMPLETADO',
    year: '2025',
    icon: <FaStickyNote />,
    github: 'https://github.com/alexis20010211/main-notas',
  },
]

/* ─── STATUS CONFIG ─────────────────────────────────────────── */
const STATUS_CFG = {
  ACTIVO: { color: '#00ff88', label: 'ACTIVO' },
  COMPLETADO: { color: '#00f5ff', label: 'COMPLETADO' },
  'EN DESARROLLO': { color: '#ff6b35', label: 'EN DESARROLLO' },
}

/* ─── FEATURED CARD ─────────────────────────────────────────── */
const FeaturedCard = ({ project, index }) => {
  const [hovered, setHovered] = useState(false)
  const [ref, inView] = useInView({ threshold: 0.1, triggerOnce: true })
  const st = STATUS_CFG[project.status] || STATUS_CFG.COMPLETADO

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 50 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.7, delay: index * 0.15 }}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      className="relative"
    >
      {/* Glow behind */}
      <motion.div
        className="absolute inset-0 rounded-2xl blur-2xl"
        animate={{ opacity: hovered ? 0.3 : 0 }}
        transition={{ duration: 0.4 }}
        style={{ background: `radial-gradient(ellipse, ${project.color}, transparent 70%)` }}
      />

      <motion.div
        className={`relative rounded-2xl overflow-hidden bg-gradient-to-br ${project.gradient} h-full`}
        style={{
          border: `1px solid ${hovered ? project.color + '50' : 'rgba(255,255,255,0.08)'}`,
          transition: 'border-color 0.3s',
        }}
        whileHover={{ y: -6 }}
        transition={{ duration: 0.3 }}
      >
        {/* FEATURED badge */}
        <div
          className="absolute top-4 right-4 font-mono text-[9px] tracking-[0.2em] px-2 py-1 rounded"
          style={{ background: `${project.color}20`, color: project.color, border: `1px solid ${project.color}40` }}
        >
          ★ DESTACADO
        </div>

        {/* Big number */}
        <div
          className="absolute -bottom-4 -right-4 font-black text-[8rem] leading-none select-none pointer-events-none"
          style={{ color: `${project.color}06` }}
        >
          {String(index + 1).padStart(2, '0')}
        </div>

        <div className="p-7">
          {/* Top */}
          <div className="flex items-start gap-4 mb-5">
            <div
              className="flex items-center justify-center w-12 h-12 rounded-xl text-xl flex-shrink-0"
              style={{ background: `${project.color}15`, color: project.color }}
            >
              {project.icon}
            </div>
            <div>
              <div className="font-mono text-[10px] tracking-widest mb-1" style={{ color: project.color }}>
                {project.category} · {project.year}
              </div>
              <h3 className="font-black text-white text-lg leading-tight">{project.title}</h3>
            </div>
          </div>

          <p className="text-gray-400 text-sm leading-relaxed mb-6">{project.description}</p>

          {/* Tech */}
          <div className="flex flex-wrap gap-2 mb-6">
            {project.tech.map(t => (
              <span
                key={t}
                className="font-mono text-[10px] px-2.5 py-1 rounded-md"
                style={{ background: `${project.color}12`, border: `1px solid ${project.color}25`, color: project.color }}
              >
                {t}
              </span>
            ))}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <motion.div
                className="w-2 h-2 rounded-full"
                style={{ background: st.color, boxShadow: `0 0 8px ${st.color}` }}
                animate={{ opacity: [1, 0.3, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
              <span className="font-mono text-[10px] tracking-widest" style={{ color: st.color }}>
                {st.label}
              </span>
            </div>
            <a
              href={project.github}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono text-xs px-4 py-2 rounded-lg transition-all duration-300"
              style={{
                border: `1px solid ${project.color}50`,
                color: project.color,
                background: hovered ? `${project.color}15` : 'transparent',
              }}
            >
              VER CÓDIGO ↗
            </a>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}

/* ─── REGULAR CARD ──────────────────────────────────────────── */
const ProjectCard = ({ project, index }) => {
  const [hovered, setHovered] = useState(false)
  const [ref, inView] = useInView({ threshold: 0.1, triggerOnce: true })
  const st = STATUS_CFG[project.status] || STATUS_CFG.COMPLETADO

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 30 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, delay: index * 0.08 }}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      className="relative group"
    >
      <motion.div
        className={`relative rounded-xl overflow-hidden bg-gradient-to-br ${project.gradient} h-full flex flex-col`}
        style={{
          border: `1px solid ${hovered ? project.color + '45' : 'rgba(255,255,255,0.07)'}`,
          transition: 'border-color 0.3s, box-shadow 0.3s',
          boxShadow: hovered ? `0 12px 40px ${project.color}15` : 'none',
        }}
        whileHover={{ y: -5, scale: 1.01 }}
        transition={{ duration: 0.25 }}
      >
        {/* Corner number */}
        <div
          className="absolute top-3 right-3 font-mono text-[10px] font-black opacity-30"
          style={{ color: project.color }}
        >
          #{String(project.id).padStart(2, '0')}
        </div>

        {/* Corner gradient */}
        <div
          className="absolute top-0 right-0 w-20 h-20 opacity-10"
          style={{ background: `linear-gradient(225deg, ${project.color}, transparent)` }}
        />

        <div className="p-5 flex flex-col flex-1">
          {/* Icon + category */}
          <div className="flex items-center gap-3 mb-4">
            <div
              className="flex items-center justify-center w-9 h-9 rounded-lg text-sm flex-shrink-0"
              style={{ background: `${project.color}15`, color: project.color }}
            >
              {project.icon}
            </div>
            <div>
              <div className="font-mono text-[9px] tracking-widest" style={{ color: project.color }}>
                {project.category}
              </div>
              <div className="font-mono text-[9px] text-gray-600">{project.year}</div>
            </div>
          </div>

          <h3
            className="font-black text-base mb-2 transition-colors duration-300 leading-tight"
            style={{ color: hovered ? project.color : 'white' }}
          >
            {project.title}
          </h3>

          <p className="text-gray-500 text-xs leading-relaxed mb-4 flex-1">{project.description}</p>

          {/* Tech */}
          <div className="flex flex-wrap gap-1.5 mb-4">
            {project.tech.slice(0, 3).map(t => (
              <span
                key={t}
                className="font-mono text-[9px] px-2 py-0.5 rounded"
                style={{ background: `${project.color}10`, border: `1px solid ${project.color}25`, color: project.color }}
              >
                {t}
              </span>
            ))}
            {project.tech.length > 3 && (
              <span className="font-mono text-[9px] px-2 py-0.5 rounded text-gray-600 border border-white/5">
                +{project.tech.length - 3}
              </span>
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between pt-3 border-t border-white/5">
            <div className="flex items-center gap-1.5">
              <motion.div
                className="w-1.5 h-1.5 rounded-full"
                style={{ background: st.color }}
                animate={{ opacity: [1, 0.3, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
              <span className="font-mono text-[9px]" style={{ color: st.color }}>
                {st.label}
              </span>
            </div>
            <a
              href={project.github}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono text-[10px] transition-colors duration-200"
              style={{ color: hovered ? project.color : '#4b5563' }}
            >
              CÓDIGO ↗
            </a>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}

/* ─── MAIN SECTION ──────────────────────────────────────────── */
const CATEGORIES = ['ALL', 'BACKEND-API', 'DATA SCIENCE', 'FRONTEND', 'FULL STACK']

const Projects = () => {
  const [ref, inView] = useInView({ threshold: 0.05, triggerOnce: true })
  const [filter, setFilter] = useState('ALL')

  const featured = projects.filter(p => p.featured)
  const regular = projects.filter(p => !p.featured)

  const filteredFeatured = filter === 'ALL' ? featured : featured.filter(p => p.category === filter)
  const filteredRegular = filter === 'ALL' ? regular : regular.filter(p => p.category === filter)

  const countFor = cat =>
    cat === 'ALL' ? projects.length : projects.filter(p => p.category === cat).length

  return (
    <section id="projects" className="relative py-24 md:py-32 overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 grid-bg opacity-20" />
      <div
        className="absolute bottom-0 left-0 w-[700px] h-[700px] rounded-full opacity-5"
        style={{ background: 'radial-gradient(circle, #00ff88, transparent)' }}
      />
      <div
        className="absolute top-0 right-0 w-[400px] h-[400px] rounded-full opacity-5"
        style={{ background: 'radial-gradient(circle, #00f5ff, transparent)' }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-6" ref={ref}>

        {/* ── Header ── */}
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={inView ? { opacity: 1, x: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="mb-14"
        >
          <div className="font-mono text-xs text-neon-cyan tracking-widest mb-3">// 03. PROYECTOS</div>
          <h2 className="font-display text-4xl md:text-6xl font-black text-white leading-none">
            MY <span className="neon-text-green">WORK</span>
          </h2>
          <div className="section-line max-w-xs mt-3" />
          <p className="font-body text-gray-400 mt-5 max-w-xl">
            {projects.length} proyectos construidos · APIs REST, análisis de datos, sistemas web y más.
          </p>
        </motion.div>

        {/* ── Filters ── */}
        <motion.div
          className="flex flex-wrap gap-2 mb-12"
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          {CATEGORIES.map(cat => {
            const active = filter === cat
            return (
              <button
                key={cat}
                onClick={() => setFilter(cat)}
                className="relative font-mono text-xs px-4 py-2 rounded-full transition-all duration-300 flex items-center gap-2"
                style={
                  active
                    ? {
                        background: '#00f5ff',
                        color: '#0a0a0f',
                        fontWeight: 700,
                        boxShadow: '0 0 20px rgba(0,245,255,0.4)',
                      }
                    : {
                        background: 'rgba(255,255,255,0.04)',
                        color: '#6b7280',
                        border: '1px solid rgba(255,255,255,0.08)',
                      }
                }
              >
                {cat}
                <span
                  className="text-[9px] font-bold px-1.5 py-0.5 rounded-full"
                  style={
                    active
                      ? { background: 'rgba(0,0,0,0.2)' }
                      : { background: 'rgba(255,255,255,0.06)', color: '#9ca3af' }
                  }
                >
                  {countFor(cat)}
                </span>
              </button>
            )
          })}
        </motion.div>

        {/* ── Featured Projects ── */}
        <AnimatePresence mode="popLayout">
          {filteredFeatured.length > 0 && (
            <motion.div
              key="featured-block"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="mb-6"
            >
              <div className="font-mono text-[10px] text-gray-600 tracking-widest mb-4 flex items-center gap-3">
                <span>★ PROYECTOS DESTACADOS</span>
                <div className="flex-1 h-px bg-white/5" />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {filteredFeatured.map((p, i) => (
                  <FeaturedCard key={p.id} project={p} index={i} />
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Regular Grid ── */}
        <AnimatePresence mode="popLayout">
          {filteredRegular.length > 0 && (
            <motion.div
              key="regular-block"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              {filteredFeatured.length > 0 && (
                <div className="font-mono text-[10px] text-gray-600 tracking-widest mb-4 flex items-center gap-3 mt-8">
                  <span>// OTROS PROYECTOS</span>
                  <div className="flex-1 h-px bg-white/5" />
                </div>
              )}
              <motion.div
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
                layout
              >
                <AnimatePresence mode="popLayout">
                  {filteredRegular.map((p, i) => (
                    <ProjectCard key={p.id} project={p} index={i} />
                  ))}
                </AnimatePresence>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Empty state */}
        <AnimatePresence>
          {filteredFeatured.length === 0 && filteredRegular.length === 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-center py-16 text-gray-600 font-mono text-sm"
            >
              Sin proyectos en esta categoría aún.
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── GitHub CTA ── */}
        <motion.div
          className="text-center mt-16"
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.9 }}
        >
          <a
            href="https://github.com/alexis20010211"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-3 font-mono text-sm px-8 py-4 rounded-xl hover:border-neon-cyan/50 transition-all group"
            style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}
          >
            <FaCode className="text-gray-500 group-hover:text-white transition-colors" />
            <span className="text-gray-400 group-hover:text-white transition-colors">Ver más en</span>
            <span className="neon-text-cyan font-bold">GitHub ↗</span>
          </a>
        </motion.div>
      </div>
    </section>
  )
}

export default Projects