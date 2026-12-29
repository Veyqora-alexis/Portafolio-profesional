import { scrollToTarget } from '../../lib/smooth'
import { useEffect, useState } from 'react'
import { nav, profile } from '../../data'

// En el menú no va "Contacto": el botón "Hablemos" ya lleva a esa sección
const menu = nav.filter((n) => n.id !== 'contacto')
import { Spark, FaWhatsapp } from '../ui/icons'
import Seal from '../ui/Seal'
import useClock from '../../hooks/useClock'

export const go = (id) => scrollToTarget(document.getElementById(id))

// Tono de la sección bajo un punto vertical (para invertir colores sobre carmesí / hueso)
function useToneAt(y) {
  const [tone, setTone] = useState('dark')
  useEffect(() => {
    let raf = 0
    const read = () => {
      raf = 0
      const y0 = typeof y === 'function' ? y() : y
      let t = 'dark'
      document.querySelectorAll('section[data-tone], footer[data-tone]').forEach((s) => {
        const r = s.getBoundingClientRect()
        if (r.top <= y0 && r.bottom > y0) t = s.dataset.tone
      })
      setTone(t)
    }
    const on = () => { if (!raf) raf = requestAnimationFrame(read) }
    read()
    addEventListener('scroll', on, { passive: true })
    addEventListener('resize', on)
    return () => { removeEventListener('scroll', on); removeEventListener('resize', on) }
  }, [y])
  return tone
}

const Roll = ({ children }) => (
  <span className="roll"><span>{children}</span><span aria-hidden="true">{children}</span></span>
)

export function Header({ onWorld }) {
  const tone = useToneAt(36)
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
              <span className="ih__n">0{i + 1}</span><Roll>{n.label}</Roll>
            </a>
          ))}
        </nav>
        <div className="ih__side">
          <span className="ih__badge"><i />Disponible</span>
          {onWorld && (
            <button type="button" className="ih__world" onClick={onWorld} aria-label="Volver a la oficina 3D">
              <Spark size={10} /> <span>Oficina 3D</span>
            </button>
          )}
          <a href="#contacto" className="ih__cta" onClick={(e) => { e.preventDefault(); jump('contacto') }}>
            <span>Hablemos <Spark size={10} /></span>
          </a>
          <button type="button" className="ih__menu" aria-expanded={open} aria-controls="menu-movil" onClick={() => setOpen((v) => !v)}>
            {open ? 'Cerrar' : 'Menú'} <i>+</i>
          </button>
        </div>
      </header>

      {/* En celular el contacto queda siempre a la vista */}
      <a className="wa" href={profile.whatsapp} target="_blank" rel="noopener noreferrer" data-hide={open ? '1' : '0'}><FaWhatsapp aria-hidden="true" /><span className="sr">Hablemos por WhatsApp</span></a>

      <div className="mm" id="menu-movil" data-open={open ? '1' : '0'} aria-hidden={!open}>
        <div className="mm__in">
          <nav>
            {menu.map((n, i) => (
              <a key={n.id} href={`#${n.id}`} className="mm__a" style={{ '--i': i }} onClick={(e) => { e.preventDefault(); jump(n.id) }} tabIndex={open ? 0 : -1}>
                <span className="mm__n">0{i + 1}</span><span className="mm__t">{n.label}</span>
              </a>
            ))}
            <a href="#contacto" className="mm__a" style={{ '--i': menu.length }} onClick={(e) => { e.preventDefault(); jump('contacto') }} tabIndex={open ? 0 : -1}>
              <span className="mm__n">✦</span><span className="mm__t">Hablemos</span>
            </a>
            {onWorld && (
              <a href="#mundo" className="mm__a" style={{ '--i': menu.length + 1 }} onClick={(e) => { e.preventDefault(); setOpen(false); onWorld() }} tabIndex={open ? 0 : -1}>
                <span className="mm__n">✦</span><span className="mm__t">Oficina 3D</span>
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
  const [p, setP] = useState(0)
  const [rot, setRot] = useState(0)
  useEffect(() => {
    let raf = 0
    const read = () => {
      raf = 0
      const h = document.documentElement.scrollHeight - innerHeight
      setP(Math.round((scrollY / Math.max(1, h)) * 100))
      setRot(scrollY * 0.25)
    }
    const on = () => { if (!raf) raf = requestAnimationFrame(read) }
    read()
    addEventListener('scroll', on, { passive: true })
    return () => removeEventListener('scroll', on)
  }, [])
  const words = ['Diseño', 'Código', 'Datos', 'Despliegue']
  return (
    <div className="bar" data-tone={tone}>
      <span className="bar__time">Lima <b>{time}</b></span>
      <div className="bar__words" aria-hidden="true">
        {words.map((w, i) => (
          <span key={w} className="bar__w">{w}{i < words.length - 1 && <i className="bar__x" style={{ '--rot': `${rot}deg` }}>✕</i>}</span>
        ))}
      </div>
      <span className="bar__prog">{String(p).padStart(3, '0')}<i>%</i></span>
    </div>
  )
}
