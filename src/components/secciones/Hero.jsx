import { useEffect, useRef } from 'react'
import { profile } from '../../data'
import { Spark } from '../ui/icons'
import { go } from './Header'

const MQ = [
  { t: 'Bryan Ramos' }, { t: 'Full Stack', o: true }, { t: 'Lima · Perú' }, { t: 'Developer', o: true },
]

export default function Hero() {
  const ref = useRef(null)
  const fig = useRef(null)

  // salida al hacer scroll (--out) + paralaje y foco cálido del puntero sobre la foto
  useEffect(() => {
    const el = ref.current, f = fig.current
    let raf = 0
    const read = () => {
      raf = 0
      const p = Math.min(1, Math.max(0, scrollY / el.offsetHeight))
      el.style.setProperty('--out', p.toFixed(3))
    }
    const on = () => { if (!raf) raf = requestAnimationFrame(read) }
    let mraf = 0, mx = 0, my = 0
    const paint = () => {
      mraf = 0
      const r = f.getBoundingClientRect()
      f.style.setProperty('--hx', `${mx - r.left}px`)
      f.style.setProperty('--hy', `${my - r.top}px`)
      el.style.setProperty('--px', ((mx / innerWidth) - 0.5).toFixed(3))
      el.style.setProperty('--py', ((my / innerHeight) - 0.5).toFixed(3))
    }
    const move = (e) => { mx = e.clientX; my = e.clientY; if (!mraf) mraf = requestAnimationFrame(paint) }
    read()
    addEventListener('scroll', on, { passive: true })
    el.addEventListener('pointermove', move)
    return () => { removeEventListener('scroll', on); el.removeEventListener('pointermove', move); cancelAnimationFrame(raf); cancelAnimationFrame(mraf) }
  }, [])

  const row = [...MQ, ...MQ]
  return (
    <section id="inicio" className="hero" ref={ref} data-tone="dark">
      <div className="hero__glow" aria-hidden="true" />
      <div className="hero__media">
        <span className="hero__beam" aria-hidden="true" />
        <figure className="hero__fig" ref={fig}>
          <div className="hero__photo">
            <img src={profile.heroPhoto || profile.photo} alt={`Retrato de ${profile.name}`} className="hero__img" />
            <img src={profile.heroPhoto || profile.photo} alt="" aria-hidden="true" className="hero__smear" />
            <span className="hero__tint" aria-hidden="true" />
            <span className="hero__heat" aria-hidden="true" />
          </div>
        </figure>
      </div>

      <div className="hero__top">
        <div className="hero__intro">
          <h1 className="hero__h1">{profile.name} — <span>{profile.role}</span></h1>
          <a href="#certificaciones" className="hero__seal" onClick={(e) => { e.preventDefault(); document.getElementById('certificaciones')?.scrollIntoView({ behavior: 'smooth' }) }}>
            <i aria-hidden="true"><svg viewBox="0 0 24 24" width="11" height="11"><path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg></i>
            Cisco DevNet Associate
          </a>
          <p className="hero__p">Construyo aplicaciones web completas: interfaces cuidadas en React sobre APIs sólidas en Java, Spring Boot y Node.js — y datos que se pueden leer.</p>
        </div>
        <ul className="hero__roles">
          {['Frontend', 'Backend · APIs', 'Bases de datos', 'Análisis de datos'].map((t, i) => (
            <li key={t} style={{ '--r': i }}><span>0{i + 1}</span><b>{t}</b></li>
          ))}
        </ul>
      </div>

      <div className="hero__mq" aria-hidden="true">
        <div className="hero__mqt">
          {row.map((m, i) => (
            <span key={i} className={`hero__mqi${m.o ? ' is-o' : ''}`}>{m.t}<Spark className="hero__mqs" /></span>
          ))}
        </div>
      </div>

      <div className="hero__foot">
        <a href="#manifiesto" className="hero__cue" onClick={(e) => { e.preventDefault(); go('manifiesto') }}>
          <span className="hero__cue-i"><svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M12 4v16M6 14l6 6 6-6" stroke="currentColor" strokeWidth="1.6" /></svg></span>
          Desliza para encender
        </a>
        <span className="hero__geo">12.04° S — 77.04° O</span>
      </div>
    </section>
  )
}
