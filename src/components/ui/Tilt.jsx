import { motion, useMotionValue, useSpring, useTransform, useReducedMotion } from 'framer-motion'
import { useMedia } from '../../hooks/useScroll'

// Inclinación 3D con resorte + brillo que sigue al puntero. Solo con mouse; en táctil
// o con "reducir movimiento" se queda plano.
export default function Tilt({ children, className = '', max = 8, glare = true, ...rest }) {
  const reduce = useReducedMotion()
  const fine = useMedia('(hover: hover) and (pointer: fine)')
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const sx = useSpring(x, { stiffness: 170, damping: 18, mass: 0.6 })
  const sy = useSpring(y, { stiffness: 170, damping: 18, mass: 0.6 })
  const rotateY = useTransform(sx, (v) => v * max)
  const rotateX = useTransform(sy, (v) => -v * max)
  const gx = useTransform(sx, (v) => `${50 + v * 90}%`)
  const gy = useTransform(sy, (v) => `${50 + v * 90}%`)

  if (reduce || !fine) return <div className={`tilt is-flat ${className}`} {...rest}>{children}</div>

  const move = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    x.set((e.clientX - r.left) / r.width - 0.5)
    y.set((e.clientY - r.top) / r.height - 0.5)
  }
  const leave = () => { x.set(0); y.set(0) }
  return (
    <motion.div className={`tilt ${className}`} onPointerMove={move} onPointerLeave={leave}
      style={{ rotateX, rotateY, transformPerspective: 1000, '--gx': gx, '--gy': gy }} {...rest}>
      {children}
      {glare && <span className="tilt__glare" aria-hidden="true" />}
    </motion.div>
  )
}
