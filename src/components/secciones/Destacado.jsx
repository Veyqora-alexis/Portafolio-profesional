import { useEffect, useRef } from 'react'
import { projects } from '../../data'
import Titulo from '../ui/Titulo'

const p = projects.find((x) => x.id === 2)
const LAYERS = 9 // capas que dan el grosor del teléfono

// Proyecto destacado: un teléfono en 3D que gira con el scroll, de la espalda a la pantalla de la app.
export default function Destacado() {
  const ref = useRef(null)
  const dev = useRef(null)
  useEffect(() => {
    const el = ref.current, d = dev.current
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { d.style.setProperty('--ry', '-22deg'); return }
    let raf = 0, last = -1
    const tick = () => {
      raf = 0
      const r = el.getBoundingClientRect()
      const t = Math.min(1, Math.max(0, (innerHeight * 0.85 - r.top) / (innerHeight * 0.75)))
      if (t === last) return
      last = t
      const k = t * t * (3 - 2 * t)
      d.style.setProperty('--ry', `${(-205 + k * 183).toFixed(2)}deg`)
      d.style.setProperty('--rz', `${(-16 + k * 24).toFixed(2)}deg`)
    }
    const on = () => { if (!raf) raf = requestAnimationFrame(tick) }
    tick()
    addEventListener('scroll', on, { passive: true })
    addEventListener('resize', on)
    return () => { removeEventListener('scroll', on); removeEventListener('resize', on); cancelAnimationFrame(raf) }
  }, [])
  const ask = (type) => dispatchEvent(new CustomEvent('proyecto:abrir', { detail: { id: p.id, type } }))

  return (
    <section id="proyectos" className="ds claro" data-tone="light">
      <Titulo k="Proyectos" lead="Empiezo con uno en detalle. Más abajo están todos y se abren aquí mismo.">
        Lo que ya construí
      </Titulo>
      <div className="ds__box" ref={ref}>
        <div className="ds__txt">
          <svg className="ds__arrow" viewBox="0 0 160 160" aria-hidden="true">
            <path d="M10 154C14 92 52 48 122 36" /><path d="M16 154C24 100 60 62 124 48" /><path d="M118 14l36 24-30 30-4-20M118 14l4 22" />
          </svg>
          <p className="ds__k">Proyecto destacado</p>
          <h3 className="ds__t">Andes Aventura</h3>
          <p className="ds__p">{p.description}</p>
          <ul className="ds__tech">{p.tech.map((t) => <li key={t}>{t}</li>)}</ul>
          <div className="ds__btns">
            <button type="button" className="ds__go" onClick={() => ask('demo')}>Probar la demo</button>
            <button type="button" className="ds__case" onClick={() => ask('caso')}>Ver el caso</button>
          </div>
        </div>
        <div className="ds__stage" aria-hidden="true">
          <div className="ds__dev" ref={dev}>
            {Array.from({ length: LAYERS }, (_, i) => <i key={i} className="ds__edge" style={{ '--z': `${(i - (LAYERS - 1) / 2) * 2.4}px` }} />)}
            <div className="ds__back"><span className="ds__cam"><b /><b /><b /></span><span className="ds__logo">BR</span></div>
            <div className="ds__front"><img src="proyectos/andes-pantalla.webp" alt="" width="423" height="945" loading="lazy" /></div>
          </div>
        </div>
      </div>
    </section>
  )
}
