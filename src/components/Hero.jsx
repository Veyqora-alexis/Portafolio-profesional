import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { TypeAnimation } from 'react-type-animation'

// MATRIX (más transparente + NO bloquea clicks)
const MatrixRain = () => {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')

    const resize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }
    resize()
    window.addEventListener('resize', resize)

    const chars = '01アイウエオカキクケコサシスセソタチツテトナニヌネノ<>{}[]//\\*&^%$#@!'
    const fontSize = 12
    const cols = Math.floor(canvas.width / fontSize)
    const drops = Array(cols).fill(1)

    let animId
    const draw = () => {
      ctx.fillStyle = 'rgba(2, 4, 8, 0.015)'
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      ctx.font = `${fontSize}px monospace`

      drops.forEach((y, i) => {
        const char = chars[Math.floor(Math.random() * chars.length)]
        ctx.fillStyle =
          i % 3 === 0
            ? 'rgba(0, 255, 136, 0.12)'
            : 'rgba(0, 245, 255, 0.07)'

        ctx.fillText(char, i * fontSize, y * fontSize)

        if (y * fontSize > canvas.height && Math.random() > 0.975) {
          drops[i] = 0
        }
        drops[i]++
      })

      animId = requestAnimationFrame(draw)
    }

    draw()

    return () => {
      window.removeEventListener('resize', resize)
      cancelAnimationFrame(animId)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 opacity-20 pointer-events-none"
      style={{ zIndex: 0 }}
    />
  )
}

// PARTICULAS (suaves + no bloquean)
const Particles = () => {
  const particles = Array.from({ length: 15 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: Math.random() * 2 + 1,
    duration: Math.random() * 10 + 8,
    delay: Math.random() * 5,
    color:
      i % 3 === 0 ? '#00f5ff' : i % 3 === 1 ? '#00ff88' : '#bf5af2',
  }))

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {particles.map(p => (
        <motion.div
          key={p.id}
          className="absolute rounded-full"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: p.size,
            height: p.size,
            background: p.color,
            boxShadow: `0 0 ${p.size * 3}px ${p.color}`,
          }}
          animate={{
            y: [-15, 15, -15],
            x: [-8, 8, -8],
            opacity: [0.2, 0.5, 0.2],
            scale: [1, 1.3, 1],
          }}
          transition={{
            duration: p.duration,
            delay: p.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      ))}
    </div>
  )
}

const Hero = () => {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 })

  useEffect(() => {
    const handleMouse = (e) => {
      setMousePos({
        x: (e.clientX / window.innerWidth - 0.5) * 20,
        y: (e.clientY / window.innerHeight - 0.5) * 20,
      })
    }
    window.addEventListener('mousemove', handleMouse)
    return () => window.removeEventListener('mousemove', handleMouse)
  }, [])

  const scrollToProjects = () => {
    document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <section
      id="hero"
      className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden"
      style={{ background: 'transparent' }}
    >
      {/* PARALLAX SUAVE */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          transform: `translate(${mousePos.x * 0.3}px, ${mousePos.y * 0.3}px)`,
          background:
            'radial-gradient(circle at center, rgba(0,245,255,0.03), transparent 70%)',
        }}
      />

      {/* EFECTOS */}
      <MatrixRain />
      <Particles />

      {/* GRID */}
      <div className="absolute inset-0 grid-bg opacity-20 pointer-events-none" />

      {/* SCAN LINE */}
      <motion.div
        className="absolute left-0 right-0 h-[1px] pointer-events-none"
        style={{
          background:
            'linear-gradient(90deg, transparent, rgba(0,245,255,0.3), transparent)',
        }}
        animate={{ top: ['0%', '100%'] }}
        transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
      />

      {/* CONTENIDO */}
      <div className="relative z-10 text-center px-6 max-w-4xl mx-auto space-y-6">
        <motion.div
          className="inline-flex items-center gap-2 glass-card px-3 py-1 rounded-full text-xs font-mono"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          <span className="text-gray-400">DISPONIBLE PARA TRABAJAR</span>
        </motion.div>

        <h1 className="font-display text-5xl md:text-7xl lg:text-8xl font-black leading-tight">
          <span className="glitch-text neon-text-cyan" data-text="BRYAN">
            BRYAN RAMOS
          </span>
          <br />
          <span className="text-white/90">BORJAS</span>
        </h1>

        <div className="font-mono text-base md:text-xl text-gray-400 h-6">
          <TypeAnimation
            sequence={[
              '> Full Stack Developer',
              2000,
              '> Freelance Developer',
              2000,
              '> Construyendo proyectos reales',
              2000,
              '> Disponible para colaborar',
              2000,
            ]}
            speed={50}
            repeat={Infinity}
          />
        </div>

        <p className="text-sm md:text-base text-gray-400 max-w-xl mx-auto leading-relaxed">
          Desarrollo aplicaciones web completas combinando
          <span className="text-cyan-400"> diseño</span> y
          <span className="text-green-400"> arquitectura escalable</span>.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center mt-6">
          <button
            onClick={scrollToProjects}
            className="px-6 py-3 text-xs font-mono rounded bg-gradient-to-r from-cyan-400 to-green-400 text-black font-bold"
          >
            VER PROYECTOS
          </button>

          <a
            href="https://github.com/alexis20010211"
            target="_blank"
            rel="noopener noreferrer"
            className="px-6 py-3 text-xs font-mono border border-cyan-400 text-cyan-400 rounded hover:bg-cyan-400 hover:text-black transition"
          >
            GITHUB
          </a>
        </div>

        <div className="flex justify-center gap-6 md:gap-10 mt-10">
          {[
            { value: '2+', label: 'AÑOS EXP.' },
            { value: '5+', label: 'PROYECTOS' },
            { value: '100%', label: 'DEDICACIÓN' },
          ].map((stat, i) => (
            <div key={i} className="text-center">
              <div className="text-2xl md:text-3xl neon-text-cyan font-bold">
                {stat.value}
              </div>
              <div className="text-xs text-gray-500">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="absolute bottom-6 text-xs text-gray-500">
        SCROLL
      </div>
    </section>
  )
}

export default Hero