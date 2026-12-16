import { useEffect, useRef, useState } from 'react'
import Seal from './Seal'

// Intro "Sello": el aro se dibuja, el texto se escribe alrededor, la chispa se enciende
// y el sello gira mientras sube el contador. Al terminar, el sello vuela a su sitio en el header
// y las dos hojas se abren.
export default function Loader({ onComplete }) {
  const [n, setN] = useState(0)
  const [open, setOpen] = useState(false)
  const fly = useRef(null)

  useEffect(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    const dur = reduced ? 300 : 2300
    const t0 = performance.now()
    let raf
    const tick = (t) => {
      const k = Math.min(1, (t - t0) / dur)
      setN(Math.round((1 - Math.pow(1 - k, 3)) * 100))
      if (k < 1) { raf = requestAnimationFrame(tick); return }
      // vuelo hacia el sello del header
      const el = fly.current
      const target = document.querySelector('.ih__seal')
      if (el && target && !reduced) {
        const a = el.getBoundingClientRect(), b = target.getBoundingClientRect()
        const dx = b.left + b.width / 2 - (a.left + a.width / 2)
        const dy = b.top + b.height / 2 - (a.top + a.height / 2)
        el.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(${b.width / a.width})`
      }
      setOpen(true)
      setTimeout(onComplete, reduced ? 200 : 1150)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [onComplete])

  return (
    <div className={`door door--seal${open ? ' is-open' : ''}`} role="status" aria-label={`Cargando ${n}%`}>
      <div className="door__slab door__slab--l" />
      <div className="door__slab door__slab--r" />
      <div className="door__glow" aria-hidden="true" />
      <div className="door__ui">
        <div className="door__fly" ref={fly}><Seal size={200} className="door__seal" /></div>
        <span className="door__count">{String(n).padStart(3, '0')}</span>
        <span className="door__line"><i /> Encendiendo el portafolio</span>
      </div>
    </div>
  )
}
