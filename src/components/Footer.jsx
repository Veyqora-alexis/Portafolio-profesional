import { motion } from 'framer-motion'

const Footer = () => {
  const year = new Date().getFullYear()

  const links = [
    { label: 'GitHub', href: 'https://github.com/alexis20010211' },
    { label: 'Instagram', href: 'https://www.instagram.com/alexis_borjas_11' },
    { label: 'Facebook', href: 'https://www.facebook.com/profile.php?id=61581022861879' },
  ]

  return (
    <footer className="relative border-t border-white/5 py-12 overflow-hidden">
      <div className="absolute inset-0 grid-bg opacity-10" />

      {/* Top gradient line */}
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-[1px]"
        style={{ background: 'linear-gradient(90deg, transparent, #00f5ff, transparent)' }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          {/* Logo */}
          <div className="text-center md:text-left">
            <div className="font-display text-2xl font-black mb-1">
              <span className="neon-text-cyan">ALEXIS</span>
              <span className="text-gray-600">.DEV</span>
            </div>
            <div className="font-mono text-xs text-gray-600">
              Full Stack Developer // Creative Coder
            </div>
          </div>

          {/* Nav links */}
          <div className="flex items-center gap-6">
            {links.map(link => (
              <motion.a
                key={link.label}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono text-xs text-gray-500 hover:text-neon-cyan transition-colors tracking-widest"
                whileHover={{ y: -2 }}
              >
                {link.label}
              </motion.a>
            ))}
          </div>

          {/* Copyright */}
          <div className="font-mono text-xs text-gray-700 text-center md:text-right">
            <div>© {year} Bryan Ramos Borjas</div>
            <div className="mt-1">MADE WITH <span className="text-neon-pink">♥</span> & REACT</div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-8 pt-6 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <motion.div
            className="flex items-center gap-2 font-mono text-xs text-gray-700"
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 3, repeat: Infinity }}
          >
            <span className="w-2 h-2 rounded-full bg-neon-green" style={{ boxShadow: '0 0 6px #00ff88' }} />
            SISTEMA OPERATIVO: ONLINE
          </motion.div>
          <div className="font-mono text-xs text-gray-700 tracking-widest">
            PERÚ // UTC-5
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer