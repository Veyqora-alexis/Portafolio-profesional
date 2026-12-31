import { useEffect, useRef } from 'react'
import { profile } from '../../data'
import { go } from './Header'

// Portada: retrato al centro, título encima y los proyectos en sus equipos a los lados. Todo baja un poco más lento que la página
export default function Hero({ onWorld }) {
  const photo = useRef(null)

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let raf = 0
    const paint = () => {
      raf = 0
      if (scrollY <= innerHeight) photo.current.style.transform = `translate3d(0, ${(scrollY * 0.12).toFixed(1)}px, 0)`
    }
    const on = () => { if (!raf) raf = requestAnimationFrame(paint) }
    paint()
    addEventListener('scroll', on, { passive: true })
    return () => { removeEventListener('scroll', on); cancelAnimationFrame(raf) }
  }, [])

  return (
    <section id="inicio" className="pt" data-tone="dark" data-wa="0">
      <h1 className="sr">{profile.name}, {profile.role} en {profile.city}</h1>
      <div ref={photo} className="pt__mesa">
        <picture className="pt__foto">
          <source media="(max-width: 700px)" srcSet="portada-foto-m.webp" width="1400" height="1838" />
          <img src="portada-foto.webp" alt={`Retrato de ${profile.name}`} width="3400" height="1838" fetchpriority="high" />
        </picture>
        <div className="pt__lap"><div><img src="portada-erp.webp" alt="Sistema De los Reyes ERP en una laptop" width="1200" height="825" fetchpriority="high" /></div><i /></div>
        <div className="pt__cel"><img src="proyectos/andes-pantalla.webp" alt="App Andes Aventura en un celular" width="423" height="945" /></div>
        <div className="pt__tec" aria-hidden="true"><kbd>{'{'}</kbd><kbd>&gt;_</kbd><kbd>{'}'}</kbd></div>
      </div>

      <p className="pt__loc">
        <span>Vivo en<br />Lima, Perú</span>
        <i aria-hidden="true">
          <svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="21" /><path d="M3 24h42M6.5 13h35M6.5 35h35" /><ellipse cx="24" cy="24" rx="21" ry="21" /><ellipse cx="24" cy="24" rx="11" ry="21" /></svg>
        </i>
      </p>

      <div className="pt__role">
        <p className="pt__tit"><span>Full Stack</span><span>Portafolio</span><span className="nota">{profile.name}</span></p>
        <div className="pt__ctas">
          <a href="#proyectos" className="pt__go" onClick={(e) => { e.preventDefault(); go('proyectos') }}>Ver proyectos</a>
          {onWorld && <button type="button" className="pt__world" onClick={onWorld}>Oficina 3D</button>}
        </div>
      </div>
    </section>
  )
}
