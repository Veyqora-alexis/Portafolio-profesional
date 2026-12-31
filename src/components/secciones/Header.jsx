import { scrollToTarget } from '../../lib/smooth'
import { useEffect, useRef, useState } from 'react'
import { nav, profile } from '../../data'

// En el menú no va "Contacto": el botón "Hablemos" ya lleva a esa sección
const menu = nav.filter((n) => n.id !== 'contacto')
import { FaWhatsapp } from '../ui/icons'
import Seal from '../ui/Seal'
import useClock from '../../hooks/useClock'

export const go = (id) => scrollToTarget(document.getElementById(id))

// Tono de la sección bajo un punto vertical (para invertir colores sobre carmesí / hueso)
function useToneAt(y, key = 'tone', base = 'dark') {
  const [tone, setTone] = useState(base)
  useEffect(() => {
    // Una franja de 1 px a esa altura: el navegador avisa cuando cambia la sección, sin medir en cada scroll
    let io = null, w = 0, h = 0
    const all = [...document.querySelectorAll('section[data-tone], footer[data-tone]')]
    const build = () => {
      if (innerWidth === w && innerHeight === h) return
      w = innerWidth; h = innerHeight
      io?.disconnect()
      const y0 = Math.round(typeof y === 'function' ? y() : y), on = new Set()
      io = new IntersectionObserver((es) => {
        es.forEach((e) => { if (e.isIntersecting) on.add(e.target); else on.delete(e.target) })
        setTone(all.filter((s) => on.has(s)).pop()?.dataset[key] || base)
      }, { rootMargin: `${-y0}px 0px ${-(h - y0 - 1)}px 0px` })
      all.forEach((s) => io.observe(s))
    }
    build()
    addEventListener('resize', build)
    return () => { io?.disconnect(); removeEventListener('resize', build) }
  }, [y, key, base])
  return tone
}

const waY = () => innerHeight - 90

const Roll = ({ children }) => (
  <span className="roll"><span>{children}</span><span aria-hidden="true">{children}</span></span>
)

export function Header({ onWorld }) {
  const tone = useToneAt(36)
  // El botón de WhatsApp se aparta donde taparía el nombre (portada) o las flechas (carrete)
  const wa = useToneAt(waY, 'wa', '1')
  const [open, setOpen] = useState(false)
  useEffect(() => { document.documentElement.classList.toggle('menu-open', open); document.body.style.overflow = open ? 'hidden' : '' }, [open])
  // Esc cierra el menú del celular
  useEffect(() => {
    if (!open) return
    const k = (e) => e.key === 'Escape' && setOpen(false)
    addEventListener('keydown', k)
    return () => removeEventListener('keydown', k)
  }, [open])
  const jump = (id) => { setOpen(false); setTimeout(() => go(id), open ? 350 : 0) }

  return (
    <>
      <header className="ih" data-tone={open ? 'dark' : tone}>
        <a href="#inicio" className="ih__brand" onClick={(e) => { e.preventDefault(); jump('inicio') }} aria-label="Inicio">
          <Seal size={42} className="ih__seal" />
          <span className="ih__word">Bryan<b> Ramos</b></span>
        </a>
        <nav className="ih__nav" aria-label="Principal">
          {menu.map((n, i) => (
            <a key={n.id} href={`#${n.id}`} className="ih__a" onClick={(e) => { e.preventDefault(); jump(n.id) }}>
              <Roll>{n.label}</Roll>
            </a>
          ))}
        </nav>
        <div className="ih__side">
          <span className="ih__badge"><i />Disponible</span>
          {onWorld && (
            <button type="button" className="ih__world" onClick={onWorld} aria-label="Volver a la oficina 3D">
              <span>Oficina 3D</span>
            </button>
          )}
          <a href="#contacto" className="ih__cta" onClick={(e) => { e.preventDefault(); jump('contacto') }}>
            <span>Hablemos</span>
          </a>
          <button type="button" className="ih__menu" aria-expanded={open} aria-controls="menu-movil" onClick={() => setOpen((v) => !v)}>
            {open ? 'Cerrar' : 'Menú'} <i>+</i>
          </button>
        </div>
      </header>

      {/* En celular el contacto queda siempre a la vista */}
      <a className="wa" href={profile.whatsapp} target="_blank" rel="noopener noreferrer" data-hide={open || wa === '0' ? '1' : '0'}><FaWhatsapp aria-hidden="true" /><span className="sr">Hablemos por WhatsApp</span></a>

      <div className="mm" id="menu-movil" data-open={open ? '1' : '0'} aria-hidden={!open}>
        <div className="mm__in">
          <nav>
            {menu.map((n, i) => (
              <a key={n.id} href={`#${n.id}`} className="mm__a" style={{ '--i': i }} onClick={(e) => { e.preventDefault(); jump(n.id) }} tabIndex={open ? 0 : -1}>
                <span className="mm__t">{n.label}</span>
              </a>
            ))}
            <a href="#contacto" className="mm__a" style={{ '--i': menu.length }} onClick={(e) => { e.preventDefault(); jump('contacto') }} tabIndex={open ? 0 : -1}>
              <span className="mm__n">·</span><span className="mm__t">Hablemos</span>
            </a>
            {onWorld && (
              <a href="#mundo" className="mm__a" style={{ '--i': menu.length + 1 }} onClick={(e) => { e.preventDefault(); setOpen(false); onWorld() }} tabIndex={open ? 0 : -1}>
                <span className="mm__n">·</span><span className="mm__t">Oficina 3D</span>
              </a>
            )}
          </nav>
          <div className="mm__foot">
            <p><span>{profile.city}</span><span>Full Stack</span></p>
            <a href={`mailto:${profile.email}`}>{profile.email}</a>
          </div>
        </div>
      </div>
    </>
  )
}

const barY = () => innerHeight - 26

// Barra inferior fija: hora de Lima · palabras · progreso de lectura
export function Bar() {
  const tone = useToneAt(barY)
  const time = useClock()
  const num = useRef(null)
  useEffect(() => {
    let raf = 0, last = -1
    const read = () => {
      raf = 0
      const y = scrollY, h = document.documentElement.scrollHeight - innerHeight
      const p = Math.round((y / Math.max(1, h)) * 100)
      if (p !== last) { last = p; num.current.textContent = String(p) }
    }
    const on = () => { if (!raf) raf = requestAnimationFrame(read) }
    read()
    addEventListener('scroll', on, { passive: true })
    return () => removeEventListener('scroll', on)
  }, [])
  return (
    <div className="bar" data-tone={tone} role="region" aria-label="Hora y correo">
      <span className="bar__time">Lima <b>{time}</b></span>
      <a className="bar__mail" href={`mailto:${profile.email}`}>{profile.email}</a>
      <span className="bar__prog"><span ref={num}>0</span><i>%</i></span>
    </div>
  )
}
