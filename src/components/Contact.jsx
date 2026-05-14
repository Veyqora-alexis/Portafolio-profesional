import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useInView } from 'react-intersection-observer'
import { MdEmail } from 'react-icons/md'
import { FaPhone, FaGithub, FaInstagram } from 'react-icons/fa'

const Contact = () => {
  const [ref, inView] = useInView({ threshold: 0.1, triggerOnce: true })
  const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' })
  const [status, setStatus] = useState('idle') // idle | sending | sent | error
  const [focused, setFocused] = useState(null)

  const handleChange = (e) => {
    setFormData(p => ({ ...p, [e.target.name]: e.target.value }))
  }

  // ✅ Formspree — los mensajes llegan a tu Gmail
  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!formData.name || !formData.email || !formData.message) return
    setStatus('sending')

    try {
      const res = await fetch('https://formspree.io/f/xeenwnwq', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      if (res.ok) {
        setStatus('sent')
        setTimeout(() => {
          setStatus('idle')
          setFormData({ name: '', email: '', subject: '', message: '' })
        }, 4000)
      } else {
        setStatus('error')
        setTimeout(() => setStatus('idle'), 4000)
      }
    } catch {
      setStatus('error')
      setTimeout(() => setStatus('idle'), 4000)
    }
  }

  const inputClass = (name) => `
    w-full glass-card rounded-xl px-5 py-3.5 font-body text-sm text-gray-200
    outline-none transition-all duration-300 resize-none
    ${focused === name ? 'border-neon-cyan shadow-[0_0_20px_rgba(0,245,255,0.15)]' : 'border-white/10'}
    bg-transparent
  `

  const contactInfo = [
    {
      icon: <MdEmail />,
      label: 'EMAIL',
      value: 'bryanramosborjas2001@gmail.com',
      href: 'mailto:bryanramosborjas2001@gmail.com',
      color: '#00f5ff',
    },
    {
      icon: <FaPhone />,
      label: 'TELÉFONO',
      value: '+51 942 853 987',
      href: 'tel:+51942853987',
      color: '#00ff88',
    },
    {
      icon: <FaGithub />,
      label: 'GITHUB',
      value: 'github.com/alexis20010211',
      href: 'https://github.com/alexis20010211',
      color: '#bf5af2',
    },
    {
      icon: <FaInstagram />,
      label: 'INSTAGRAM',
      value: '@alexis_borjas_11',
      href: 'https://www.instagram.com/alexis_borjas_11',
      color: '#ff2d78',
    },
  ]

  return (
    <section id="contact" className="relative py-24 md:py-32 overflow-hidden">
      <div className="absolute inset-0 grid-bg opacity-20" />
      <div
        className="absolute bottom-0 right-0 w-96 h-96 rounded-full opacity-5"
        style={{ background: 'radial-gradient(circle, #bf5af2, transparent)' }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-6" ref={ref}>
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={inView ? { opacity: 1, x: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="mb-12"
        >
          <div className="font-mono text-xs text-neon-cyan tracking-widest mb-3">// 05. CONTACTO</div>
          <h2 className="font-display text-4xl md:text-5xl font-black text-white">
            GET IN <span className="neon-text-pink">TOUCH</span>
          </h2>
          <div className="section-line max-w-xs" />
          <p className="font-body text-gray-400 mt-4 max-w-xl">
            ¿Tienes un proyecto en mente? ¿Necesitas un desarrollador comprometido?
            Hablemos y convirtamos tu idea en realidad.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* Left - Contact info */}
          <motion.div
            className="lg:col-span-2 space-y-4"
            initial={{ opacity: 0, x: -30 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ delay: 0.3 }}
          >
            {contactInfo.map((item, i) => (
              <motion.a
                key={item.label}
                href={item.href}
                target={item.href.startsWith('http') ? '_blank' : undefined}
                rel="noopener noreferrer"
                className="flex items-center gap-4 glass-card rounded-xl p-5 group hover:border-opacity-50 transition-all"
                initial={{ opacity: 0, x: -20 }}
                animate={inView ? { opacity: 1, x: 0 } : {}}
                transition={{ delay: 0.4 + i * 0.1 }}
                whileHover={{ x: 4, borderColor: `${item.color}40` }}
                style={{ '--hover-color': item.color }}
              >
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
                  style={{ background: `${item.color}15`, border: `1px solid ${item.color}30`, color: item.color }}
                >
                  {item.icon}
                </div>
                <div>
                  <div className="font-mono text-[10px] tracking-widest text-gray-600">{item.label}</div>
                  <div className="font-body text-sm text-gray-300 group-hover:text-white transition-colors mt-0.5 break-all">
                    {item.value}
                  </div>
                </div>
                <div className="ml-auto font-mono text-xs" style={{ color: item.color }}>↗</div>
              </motion.a>
            ))}

            {/* Availability card */}
            <motion.div
              className="glass-card rounded-xl p-5"
              initial={{ opacity: 0, x: -20 }}
              animate={inView ? { opacity: 1, x: 0 } : {}}
              transition={{ delay: 0.8 }}
            >
              <div className="flex items-center gap-3 mb-3">
                <motion.div
                  className="w-3 h-3 rounded-full bg-neon-green"
                  animate={{ scale: [1, 1.4, 1], opacity: [1, 0.6, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  style={{ boxShadow: '0 0 10px #00ff88' }}
                />
                <span className="font-mono text-xs text-neon-green tracking-widest">DISPONIBLE AHORA</span>
              </div>
              <p className="font-body text-sm text-gray-400 leading-relaxed">
                Actualmente disponible para proyectos freelance y oportunidades de trabajo de tiempo completo o parcial.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {['Freelance', 'Remoto', 'Full-time', 'Part-time'].map(tag => (
                  <span
                    key={tag}
                    className="font-mono text-[10px] px-2.5 py-1 rounded-full border border-neon-green/30 text-neon-green/80"
                    style={{ background: 'rgba(0,255,136,0.05)' }}
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </motion.div>
          </motion.div>

          {/* Right - Form */}
          <motion.div
            className="lg:col-span-3"
            initial={{ opacity: 0, x: 30 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ delay: 0.4 }}
          >
            <div className="glass-card rounded-2xl p-8 relative">
              {/* Form header */}
              <div className="flex items-center gap-3 mb-8">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-red-500/80" />
                  <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
                  <div className="w-3 h-3 rounded-full bg-green-500/80" />
                </div>
                <div className="font-mono text-xs text-gray-600 tracking-widest flex-1 text-center">
                  contact_form.jsx
                </div>
              </div>

              <AnimatePresence mode="wait">
                {status === 'sent' ? (
                  <motion.div
                    key="success"
                    className="flex flex-col items-center justify-center py-16 gap-4"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                  >
                    <motion.div
                      className="w-20 h-20 rounded-full flex items-center justify-center"
                      style={{ background: 'rgba(0,255,136,0.1)', border: '2px solid #00ff88', boxShadow: '0 0 30px rgba(0,255,136,0.3)' }}
                      animate={{ scale: [1, 1.1, 1] }}
                      transition={{ duration: 0.5 }}
                    >
                      <span className="text-4xl">✓</span>
                    </motion.div>
                    <h3 className="font-display text-2xl font-black neon-text-green">¡MENSAJE ENVIADO!</h3>
                    <p className="font-body text-gray-400 text-center">
                      Gracias por contactarme. Te responderé en menos de 24 horas.
                    </p>
                  </motion.div>
                ) : status === 'error' ? (
                  // ✅ Pantalla de error nueva (antes no existía)
                  <motion.div
                    key="error"
                    className="flex flex-col items-center justify-center py-16 gap-4"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                  >
                    <div
                      className="w-20 h-20 rounded-full flex items-center justify-center text-4xl"
                      style={{ background: 'rgba(255,45,120,0.1)', border: '2px solid #ff2d78', boxShadow: '0 0 30px rgba(255,45,120,0.3)' }}
                    >
                      ✕
                    </div>
                    <h3 className="font-display text-2xl font-black" style={{ color: '#ff2d78' }}>
                      ERROR AL ENVIAR
                    </h3>
                    <p className="font-body text-gray-400 text-center">
                      Algo salió mal. Intenta escribirme directamente al email.
                    </p>
                  </motion.div>
                ) : (
                  <motion.form
                    key="form"
                    onSubmit={handleSubmit}
                    className="space-y-5"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label className="font-mono text-[10px] text-gray-500 tracking-widest block mb-2">
                          // NOMBRE *
                        </label>
                        <input
                          type="text"
                          name="name"
                          value={formData.name}
                          onChange={handleChange}
                          onFocus={() => setFocused('name')}
                          onBlur={() => setFocused(null)}
                          placeholder="Tu nombre"
                          className={inputClass('name')}
                          required
                        />
                      </div>
                      <div>
                        <label className="font-mono text-[10px] text-gray-500 tracking-widest block mb-2">
                          // EMAIL *
                        </label>
                        <input
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleChange}
                          onFocus={() => setFocused('email')}
                          onBlur={() => setFocused(null)}
                          placeholder="tu@email.com"
                          className={inputClass('email')}
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label className="font-mono text-[10px] text-gray-500 tracking-widest block mb-2">
                        // ASUNTO
                      </label>
                      <input
                        type="text"
                        name="subject"
                        value={formData.subject}
                        onChange={handleChange}
                        onFocus={() => setFocused('subject')}
                        onBlur={() => setFocused(null)}
                        placeholder="¿En qué puedo ayudarte?"
                        className={inputClass('subject')}
                      />
                    </div>

                    <div>
                      <label className="font-mono text-[10px] text-gray-500 tracking-widest block mb-2">
                        // MENSAJE *
                      </label>
                      <textarea
                        name="message"
                        value={formData.message}
                        onChange={handleChange}
                        onFocus={() => setFocused('message')}
                        onBlur={() => setFocused(null)}
                        placeholder="Cuéntame sobre tu proyecto..."
                        rows={5}
                        className={inputClass('message')}
                        required
                      />
                    </div>

                    <motion.button
                      type="submit"
                      disabled={status === 'sending'}
                      className="w-full btn-cyber font-mono text-sm tracking-widest py-4 rounded-xl font-bold relative overflow-hidden disabled:opacity-60"
                      style={{
                        background: status === 'sending' ? 'rgba(0,245,255,0.3)' : 'linear-gradient(135deg, #00f5ff, #00ff88)',
                        color: '#020408',
                        boxShadow: '0 0 30px rgba(0,245,255,0.3)',
                      }}
                      whileHover={status !== 'sending' ? { scale: 1.02, boxShadow: '0 0 50px rgba(0,245,255,0.5)' } : {}}
                      whileTap={{ scale: 0.98 }}
                    >
                      {status === 'sending' ? (
                        <span className="flex items-center justify-center gap-3">
                          <motion.span
                            animate={{ rotate: 360 }}
                            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                          >
                            ⟳
                          </motion.span>
                          ENVIANDO...
                        </span>
                      ) : (
                        'ENVIAR MENSAJE ↗'
                      )}
                    </motion.button>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

export default Contact