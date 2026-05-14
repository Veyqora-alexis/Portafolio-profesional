import { motion } from 'framer-motion'
import { useInView } from 'react-intersection-observer'
import { 
  FaGithub, 
  FaInstagram, 
  FaFacebook, 
  FaEnvelope, 
  FaWhatsapp 
} from 'react-icons/fa'

const About = () => {
  const [ref, inView] = useInView({ threshold: 0.2, triggerOnce: true })

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.15 } }
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: 'easeOut' } }
  }

  const timeline = [
    { year: '2020', title: 'Primeros pasos en web', desc: 'HTML, CSS, JavaScript - El inicio de la aventura' },
    { year: '2021', title: 'React & Ecosistema JS', desc: 'React, Node.js, primeros proyectos freelance' },
    { year: '2022', title: 'Especialización Frontend', desc: 'UI/UX, animaciones, performance optimization' },
    { year: '2024', title: 'Full Stack & DevOps', desc: 'Proyectos completos, bases de datos, despliegue en nube' },
  ]

  return (
    <section id="about" className="relative py-24 md:py-32 overflow-hidden">
      <div className="absolute inset-0 grid-bg opacity-20" />
      <div
        className="absolute top-0 right-0 w-96 h-96 rounded-full opacity-5"
        style={{ background: 'radial-gradient(circle, #bf5af2, transparent)' }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-6" ref={ref}>
        
        {/* HEADER */}
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={inView ? { opacity: 1, x: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="mb-16"
        >
          <div className="font-mono text-xs text-neon-cyan tracking-widest mb-3">// 02. SOBRE MÍ</div>
          <h2 className="font-display text-4xl md:text-5xl font-black text-white">
            WHO AM I<span className="neon-text-cyan">?</span>
          </h2>
          <div className="section-line max-w-xs" />
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate={inView ? 'visible' : 'hidden'}
          className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start"
        >

          {/* LEFT */}
          <div className="space-y-8">

            {/* BIO */}
            <motion.div variants={itemVariants} className="glass-card rounded-2xl p-8 relative corner-tl corner-br">
              
              <div className="flex items-start gap-6 mb-6">
                <div className="relative flex-shrink-0">
                  <div className="w-20 h-20 rounded-2xl overflow-hidden">
                    <img
                      src={`${import.meta.env.BASE_URL}profile.png`}
                      alt="Alexis Borjas"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <motion.div
                    className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-neon-green flex items-center justify-center"
                    animate={{ scale: [1, 1.3, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    style={{ boxShadow: '0 0 10px #00ff88' }}
                  >
                    <div className="w-2 h-2 rounded-full bg-dark-900" />
                  </motion.div>
                </div>

                <div>
                  <h3 className="font-display text-xl font-bold text-white">Bryan Ramos Borjas</h3>
                  <p className="font-mono text-xs text-neon-cyan mt-1">Full Stack Developer</p>
                  <p className="font-mono text-xs text-gray-500 mt-1">📍 Perú</p>
                </div>
              </div>

              {/* DESCRIPCIÓN */}
              <div className="space-y-4 font-body text-gray-300 leading-relaxed">
                <p>
                  Desarrollador Full Stack enfocado en construir productos digitales que{' '}
                  <span className="text-neon-cyan font-semibold">generan impacto real</span>.
                </p>
                <p>
                  Especializado en <span className="text-neon-green font-semibold">frontend moderno + backend sólido</span>,
                  creando soluciones completas listas para producción.
                </p>
                <p>
                  Enfocado en rendimiento, escalabilidad y resultados.
                </p>
              </div>

              {/* TAGS */}
              <div className="flex flex-wrap gap-2 mt-6">
                {['React', 'JavaScript', 'UI/UX', 'Node.js', 'Git'].map(tag => (
                  <span
                    key={tag}
                    className="font-mono text-xs px-3 py-1 rounded-full border border-neon-cyan/30 text-neon-cyan/80"
                    style={{ background: 'rgba(0,245,255,0.05)' }}
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </motion.div>

            {/* CONTACTO CON ICONOS REALES */}
            <motion.div variants={itemVariants} className="glass-card rounded-2xl p-6">
              <h4 className="font-mono text-xs text-gray-500 tracking-widest mb-4">// CONTACTO RÁPIDO</h4>

              <div className="space-y-3">
                {[
                  {
                    icon: <FaEnvelope />,
                    label: 'EMAIL',
                    value: 'bryanramosborjas2001@gmail.com',
                    href: 'mailto:bryanramosborjas2001@gmail.com',
                    color: '#00f5ff'
                  },
                  {
                    icon: <FaWhatsapp />,
                    label: 'WHATSAPP',
                    value: '+51 942 853 987',
                    href: 'https://wa.me/51942853987',
                    color: '#25D366'
                  },
                  {
                    icon: <FaGithub />,
                    label: 'GITHUB',
                    value: 'github.com/alexis20010211',
                    href: 'https://github.com/alexis20010211',
                    color: '#fff'
                  },
                ].map(item => (
                  <a
                    key={item.label}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-4 group"
                  >
                    <span className="text-lg" style={{ color: item.color }}>
                      {item.icon}
                    </span>

                    <div>
                      <div className="font-mono text-[10px] text-gray-600 tracking-widest">
                        {item.label}
                      </div>
                      <div className="font-body text-sm text-gray-300 group-hover:text-neon-cyan transition-colors">
                        {item.value}
                      </div>
                    </div>
                  </a>
                ))}
              </div>
            </motion.div>
          </div>

          {/* RIGHT */}
          <div>
            <motion.h3 className="font-mono text-xs text-gray-500 tracking-widest mb-8">
              // TIMELINE DE CARRERA
            </motion.h3>

            <div className="space-y-8">
              {timeline.map((item, i) => (
                <div key={i} className="glass-card rounded-xl p-5">
                  <div className="text-neon-cyan text-xs">{item.year}</div>
                  <div className="text-white font-bold">{item.title}</div>
                  <div className="text-gray-400 text-sm">{item.desc}</div>
                </div>
              ))}
            </div>

            {/* SOCIAL ICONS */}
            <div className="mt-10">
              <h4 className="font-mono text-xs text-gray-500 tracking-widest mb-4">// ENCUÉNTRAME EN</h4>

              <div className="flex flex-wrap gap-3">
                {[
                  { name: 'GitHub', href: 'https://github.com/alexis20010211', icon: <FaGithub />, color: '#fff' },
                  { name: 'Instagram', href: 'https://www.instagram.com/alexis_borjas_11', icon: <FaInstagram />, color: '#ff2d78' },
                  { name: 'Facebook', href: 'https://www.facebook.com/profile.php?id=61581022861879', icon: <FaFacebook />, color: '#00f5ff' },
                ].map(social => (
                  <motion.a
                    key={social.name}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-4 py-2 rounded-lg glass-card"
                    style={{ color: social.color }}
                    whileHover={{ scale: 1.05 }}
                  >
                    {social.icon}
                    {social.name}
                  </motion.a>
                ))}
              </div>
            </div>

          </div>
        </motion.div>
      </div>
    </section>
  )
}

export default About