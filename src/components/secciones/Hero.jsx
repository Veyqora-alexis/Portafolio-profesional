import { useEffect, useRef } from 'react'
import { profile } from '../../data'
import { Spark } from '../ui/icons'
import { go } from './Header'

// Portada: retrato al centro y el nombre cruzando por delante. El nombre corre solo,
// se acelera con el scroll y cambia de sentido según se baje o se suba.
export default function Hero({ onWorld }) {
  const sec = useRef(null)
  const track = useRef(null)
  const photo = useRef(null)

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const el = sec.current, tr = track.current, ph = photo.current
    let raf = 0, x = 0, dir = -1, boost = 0, lastY = scrollY, last = 0, w = tr.scrollWidth / 2
    const frame = (t) => {
      const dt = Math.min(50, t - last || 16); last = t
      const y = scrollY, dy = y - lastY; lastY = y
      if (Math.abs(dy) > 0.5) dir = dy > 0 ? -1 : 1
      boost += (Math.min(1.2, Math.abs(dy) * 0.02) - boost) * 0.12
      x += dir * dt * (0.075 + boost)
      if (x <= -w) x += w; else if (x > 0) x -= w
      tr.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0)`
      ph.style.transform = `translate3d(-50%, ${(y * 0.12).toFixed(1)}px, 0)`
      raf = requestAnimationFrame(frame)
    }
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf)
      if (e.isIntersecting) { lastY = scrollY; last = 0; raf = requestAnimationFrame(frame) }
    })
    io.observe(el)
    const ro = new ResizeObserver(() => { w = tr.scrollWidth / 2 })
    ro.observe(tr)
    return () => { io.disconnect(); ro.disconnect(); cancelAnimationFrame(raf) }
  }, [])

  return (
    <section id="inicio" className="pt" ref={sec} data-tone="dark">
      <h1 className="sr">{profile.name}, {profile.role} en {profile.city}</h1>
      <img ref={photo} className="pt__img" src={profile.cover} alt={`Retrato de ${profile.name}`} width="830" height="1070" fetchPriority="high" />

      <p className="pt__loc">
        <span>Vivo en<br />Lima, Perú</span>
        <i aria-hidden="true">
          <svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="21" /><path d="M3 24h42M6.5 13h35M6.5 35h35" /><ellipse cx="24" cy="24" rx="21" ry="21" /><ellipse cx="24" cy="24" rx="11" ry="21" /></svg>
        </i>
      </p>

      <div className="pt__role">
        <svg className="pt__arr" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 7v12H7" /></svg>
        <p>Desarrollador<br />Full Stack</p>
        <div className="pt__ctas">
          <a href="#proyectos" className="pt__go" onClick={(e) => { e.preventDefault(); go('proyectos') }}>Ver proyectos</a>
          {onWorld && <button type="button" className="pt__world" onClick={onWorld}><Spark size={11} /> Oficina 3D</button>}
        </div>
      </div>

      <div className="pt__name" aria-hidden="true">
        <div ref={track}>{[0, 1, 2, 3, 4, 5].map((k) => <span key={k}>{profile.name}<i>—</i></span>)}</div>
      </div>
    </section>
  )
}
