import { motion, AnimatePresence } from 'framer-motion'
import { useEffect, useState } from 'react'

const Loader = ({ onComplete }) => {
  const [progress, setProgress] = useState(0)
  const [phase, setPhase] = useState('booting') // booting | loaded

  useEffect(() => {
    const lines = [
      { text: '> INITIALIZING SYSTEM...', delay: 200 },
      { text: '> LOADING ASSETS...', delay: 600 },
      { text: '> CALIBRATING INTERFACE...', delay: 1000 },
      { text: '> CONNECTING TO SERVER...', delay: 1400 },
      { text: '> SYSTEM READY', delay: 1800 },
    ]

    const interval = setInterval(() => {
      setProgress(p => {
        if (p >= 100) {
          clearInterval(interval)
          return 100
        }
        return p + 2
      })
    }, 40)

    const timer = setTimeout(() => {
      setPhase('loaded')
      setTimeout(onComplete, 600)
    }, 2400)

    return () => {
      clearInterval(interval)
      clearTimeout(timer)
    }
  }, [onComplete])

  return (
    <AnimatePresence>
      {phase !== 'exit' && (
        <motion.div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-dark-900"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.05 }}
          transition={{ duration: 0.6, ease: 'easeInOut' }}
        >
          {/* Grid background */}
          <div className="absolute inset-0 grid-bg opacity-30" />

          {/* Corner decorations */}
          <div className="absolute top-8 left-8">
            <div className="w-8 h-8 border-t-2 border-l-2 border-neon-cyan" />
          </div>
          <div className="absolute top-8 right-8">
            <div className="w-8 h-8 border-t-2 border-r-2 border-neon-cyan" />
          </div>
          <div className="absolute bottom-8 left-8">
            <div className="w-8 h-8 border-b-2 border-l-2 border-neon-cyan" />
          </div>
          <div className="absolute bottom-8 right-8">
            <div className="w-8 h-8 border-b-2 border-r-2 border-neon-cyan" />
          </div>

          {/* Hexagon logo */}
          <motion.div
            className="relative mb-10"
            animate={{ rotate: 360 }}
            transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
          >
            <svg width="120" height="120" viewBox="0 0 120 120">
              <polygon
                points="60,5 110,30 110,90 60,115 10,90 10,30"
                fill="none"
                stroke="#00f5ff"
                strokeWidth="1"
                style={{ filter: 'drop-shadow(0 0 8px #00f5ff)' }}
              />
              <polygon
                points="60,20 95,38 95,82 60,100 25,82 25,38"
                fill="none"
                stroke="rgba(0,245,255,0.3)"
                strokeWidth="1"
              />
            </svg>
            <motion.div
              className="absolute inset-0 flex items-center justify-center"
              animate={{ rotate: -360 }}
              transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
            >
              <span className="font-display text-2xl font-bold neon-text-cyan">A</span>
            </motion.div>
          </motion.div>

          {/* Title */}
          <motion.h1
            className="font-display text-3xl md:text-4xl font-black tracking-widest mb-2"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <span className="neon-text-cyan">ALEXIS</span>
            <span className="text-white">.DEV</span>
          </motion.h1>

          <motion.p
            className="font-mono text-xs text-gray-500 tracking-widest mb-10"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
          >
            FULL STACK DEVELOPER // CREATIVE CODER
          </motion.p>

          {/* Progress bar */}
          <div className="w-64 md:w-80">
            <div className="flex justify-between font-mono text-xs text-gray-500 mb-2">
              <span>LOADING</span>
              <span className="neon-text-cyan">{progress}%</span>
            </div>
            <div className="h-[2px] bg-dark-700 rounded-full overflow-hidden">
              <motion.div
                className="h-full rounded-full skill-bar-fill"
                style={{
                  width: `${progress}%`,
                  background: 'linear-gradient(90deg, #00f5ff, #00ff88)',
                  boxShadow: '0 0 10px #00f5ff',
                }}
              />
            </div>
          </div>

          {/* Boot lines */}
          <div className="mt-8 font-mono text-xs text-left w-64 md:w-80 space-y-1">
            {['INITIALIZING SYSTEM', 'LOADING ASSETS', 'CALIBRATING INTERFACE', 'CONNECTING TO SERVER', 'SYSTEM READY'].map((line, i) => (
              <motion.div
                key={i}
                className="flex items-center gap-2"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: progress > i * 20 ? 1 : 0.2, x: 0 }}
                transition={{ delay: i * 0.3 + 0.5 }}
              >
                <span className={progress > i * 20 ? 'neon-text-green' : 'text-gray-700'}>
                  {progress > i * 20 ? '✓' : '○'}
                </span>
                <span className={progress > i * 20 ? 'text-gray-300' : 'text-gray-700'}>
                  {line}...
                </span>
              </motion.div>
            ))}
          </div>

          {/* Bottom flicker text */}
          <motion.div
            className="absolute bottom-12 font-mono text-xs text-gray-700 tracking-widest"
            animate={{ opacity: [0.3, 1, 0.3] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            [PRESS ANY KEY TO CONTINUE]
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default Loader