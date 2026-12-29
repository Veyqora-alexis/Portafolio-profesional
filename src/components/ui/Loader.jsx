import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import Seal from './Seal'

// Splash "firma": el sello se dibuja, el nombre se escribe a trazo (solo contorno)
// y luego se rellena. Al terminar, la marca vuela a la esquina (título del mini mundo
// o marca del header) mientras el fondo se desenfoca y deja ver lo que hay debajo.
// escala de la marca respecto al header (sello 42px · gap 10px · texto 19px)
const scale = () => (typeof window !== 'undefined' && window.innerWidth < 640 ? 1.7 : 3)

export default function Loader({ onComplete }) {
  const [phase, setPhase] = useState('wait') // wait → draw → leave
  const brand = useRef(null)
  const word = useRef(null)
  const [K] = useState(scale)
  const [box, setBox] = useState({ v: '0 -48 340 62', h: 62 })

  // ajusta el viewBox del nombre a su tamaño real cuando la fuente ya cargó
  useLayoutEffect(() => {
    let alive = true
    const fonts = document.fonts?.ready ?? Promise.resolve()
    Promise.race([fonts, new Promise((r) => setTimeout(r, 700))]).then(() => {
      if (!alive) return
      const t = word.current?.querySelector('text')
      if (t) {
        const b = t.getBBox()
        setBox({ v: `${b.x - 3} ${b.y - 3} ${b.width + 6} ${b.height + 6}`, h: b.height + 6 })
      }
      setPhase('draw')
    })
    return () => { alive = false }
  }, [])

  useEffect(() => {
    if (phase !== 'draw') return
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    const hold = setTimeout(() => {
      const el = brand.current
      const world = document.querySelector('.mw-title')
      const target = world || document.querySelector('.ih__brand')
      if (el && target && !reduced) {
        const a = el.getBoundingClientRect(), b = target.getBoundingClientRect()
        const dx = b.left - a.left
        const dy = b.top + b.height / 2 - (a.top + a.height / 2)
        el.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(${42 / a.height})`
        // sobre el mini mundo la marca se funde al llegar (allí ya está el título)
        if (world) el.classList.add('is-fade')
      }
      setPhase('leave')
    }, reduced ? 400 : 1500)
    return () => clearTimeout(hold)
  }, [phase])

  // Al pasar a 'leave' se avisa que terminó. Va en su propio efecto: antes el temporizador se
  // creaba en el efecto de 'draw' y el cambio de fase lo cancelaba, así que onComplete nunca llegaba.
  useEffect(() => {
    if (phase !== 'leave') return
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    const done = setTimeout(onComplete, reduced ? 250 : 1050)
    return () => clearTimeout(done)
  }, [phase, onComplete])

  return (
    <div className={`splash is-${phase}`} role="status" aria-label="Cargando portafolio">
      <div className="splash__blur" />
      <div className="splash__bg" />
      <div className="splash__ui">
        <span className="splash__made">made by</span>
        <div className="splash__brand" ref={brand} style={{ gap: 10 * K }}>
          <Seal size={42 * K} className="splash__seal" />
          <svg ref={word} className="splash__word" viewBox={box.v} style={{ height: box.h }} aria-hidden="true">
            <text x="0" y="0" fontSize={19 * K}>BRYAN<tspan className="splash__dev"> RAMOS</tspan></text>
          </svg>
        </div>
        <span className="splash__line"><i /> Full Stack Developer · Lima</span>
      </div>
    </div>
  )
}
