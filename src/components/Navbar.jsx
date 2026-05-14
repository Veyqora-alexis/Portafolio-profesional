import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const navItems = [
  { id: 'hero', label: 'INICIO' },
  { id: 'about', label: 'SOBRE MÍ' },
  { id: 'projects', label: 'PROYECTOS' },
  { id: 'skills', label: 'SKILLS' },
  { id: 'contact', label: 'CONTACTO' },
]

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false)
  const [active, setActive] = useState('hero')
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50)

      const sections = navItems.map(item => document.getElementById(item.id))
      const scrollY = window.scrollY + 200

      sections.forEach(section => {
        if (!section) return
        if (
          scrollY >= section.offsetTop &&
          scrollY < section.offsetTop + section.offsetHeight
        ) {
          setActive(section.id)
        }
      })
    }

    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
    setMenuOpen(false)
  }

  return (
    <motion.nav
      className={`fixed top-0 left-0 right-0 z-[9999] transition-all duration-300 ${
        scrolled ? 'py-3' : 'py-5'
      }`}
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
    >
      <div className={`mx-auto max-w-7xl px-6 ${scrolled ? 'glass-card rounded-full mx-4' : ''}`}>
        <div className="flex items-center justify-between py-3 px-2">

          {/* LOGO */}
          <button
            className="font-display text-xl font-black tracking-wider"
            onClick={() => scrollTo('hero')}
          >
            <span className="neon-text-cyan">ALEXIS</span>
            <span className="text-gray-400">.DEV</span>
          </button>

          {/* DESKTOP */}
          <div className="hidden md:flex items-center gap-8">
            {navItems.map((item, i) => (
              <button
                key={item.id}
                onClick={() => scrollTo(item.id)}
                className={`text-xs font-mono tracking-widest ${
                  active === item.id ? 'neon-text-cyan' : 'text-gray-400'
                }`}
              >
                <span className="text-gray-600 mr-1">0{i + 1}.</span>
                {item.label}
              </button>
            ))}
          </div>

          {/* MOBILE BTN */}
          <button
            className="md:hidden flex flex-col gap-1.5 p-2 z-[10000]"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <div className="w-6 h-[2px] bg-cyan-400" />
            <div className="w-6 h-[2px] bg-cyan-400" />
            <div className="w-6 h-[2px] bg-cyan-400" />
          </button>
        </div>
      </div>

      {/* MOBILE MENU */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            className="md:hidden fixed top-[70px] left-4 right-4 z-[9999] glass-card rounded-xl overflow-hidden"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            {navItems.map((item, i) => (
              <button
                key={item.id}
                onClick={() => scrollTo(item.id)}
                className="w-full text-left px-6 py-4 text-sm text-gray-300 hover:text-cyan-400 border-b border-white/10"
              >
                <span className="text-gray-600 mr-2">0{i + 1}.</span>
                {item.label}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  )
}

export default Navbar