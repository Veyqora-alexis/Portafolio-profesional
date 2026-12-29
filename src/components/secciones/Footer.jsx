import { useRef } from 'react'
import { nav, profile } from '../../data'
import { Spark, ArrowUR } from '../ui/icons'
import { go } from './Header'
import useClock from '../../hooks/useClock'
import Reveal from '../ui/Reveal'

export default function Footer() {
  const time = useClock()
  const word = useRef(null)
  // la palabra se enciende alrededor del puntero
  const move = (e) => {
    const r = word.current.getBoundingClientRect()
    word.current.style.setProperty('--wx', `${e.clientX - r.left}px`)
    word.current.style.setProperty('--wy', `${e.clientY - r.top}px`)
  }
  return (
    <footer className="ft" data-tone="dark">
      <div className="ft__cta">
        <Reveal className="ft__t">¿Sigues leyendo?<br /><em>Entonces hablemos.</em></Reveal>
        <a href="#contacto" className="ft__btn" onClick={(e) => { e.preventDefault(); go('contacto') }}>
          <span>Escríbeme <ArrowUR /></span>
        </a>
      </div>
      <div className="ft__grid">
        <div><span className="lbl">Hora local</span><b>Lima — {time}</b></div>
        <div><span className="lbl">Correo</span><a href={`mailto:${profile.email}`}>{profile.email}</a></div>
        <div><span className="lbl">Índice</span>
          <ul>{nav.map((n) => <li key={n.id}><a href={`#${n.id}`} onClick={(e) => { e.preventDefault(); go(n.id) }}>{n.label}</a></li>)}</ul>
        </div>
        <div><span className="lbl">Redes</span>
          <ul>
            <li><a href={profile.github} target="_blank" rel="noopener noreferrer">GitHub</a></li>
            <li><a href={profile.instagram} target="_blank" rel="noopener noreferrer">Instagram</a></li>
            <li><a href={profile.facebook} target="_blank" rel="noopener noreferrer">Facebook</a></li>
            <li><a href={profile.whatsapp} target="_blank" rel="noopener noreferrer">WhatsApp</a></li>
          </ul>
        </div>
      </div>
      <div className="ft__word" ref={word} onPointerMove={move} aria-hidden="true">
        <span>Bryan Ramos</span><Spark className="ft__s" />
      </div>
      <div className="ft__base">
        <span>© {new Date().getFullYear()} {profile.name}</span>
        <span>Hecho a mano en {profile.city}</span>
        <button type="button" onClick={() => go('inicio')}>Volver arriba ↑</button>
      </div>
    </footer>
  )
}
