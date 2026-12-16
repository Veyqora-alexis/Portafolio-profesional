import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { profile, timeline, practice } from '../../data'
import Reveal from '../ui/Reveal'
import Tilt from '../ui/Tilt'
import { FaGithub, FaInstagram, FaFacebook, FaWhatsapp, FaEnvelope, ArrowUR } from '../ui/icons'

const ease = [0.19, 1, 0.22, 1]

const LINKS = [
  { Ic: FaGithub, k: 'GitHub', href: profile.github, c: '#F4F4F2' },
  { Ic: FaInstagram, k: 'Instagram', href: profile.instagram, c: '#E4405F', ig: true },
  { Ic: FaFacebook, k: 'Facebook', href: profile.facebook, c: '#1877F2' },
  { Ic: FaWhatsapp, k: 'WhatsApp', href: profile.whatsapp, c: '#25D366' },
  { Ic: FaEnvelope, k: 'Email', href: `mailto:${profile.email}`, c: '#EA4335' },
]

// Borde de papel quemado
const Tear = ({ pos }) => {
  const d = 'M0 40 L0 22 L38 30 L70 14 L110 26 L150 10 L196 24 L240 8 L286 22 L330 12 L372 28 L420 10 L468 24 L512 6 L560 22 L606 12 L650 26 L700 8 L746 20 L790 10 L836 26 L880 12 L928 24 L972 6 L1020 22 L1066 12 L1110 28 L1156 10 L1200 24 L1246 12 L1290 26 L1336 8 L1380 22 L1440 14 L1440 40 Z'
  const line = d.replace(/ L1440 40 Z$/, '').replace(/^M0 40 L0 22/, 'M0 22')
  return (
    <svg className={`og__tear og__tear--${pos}`} viewBox="0 0 1440 40" preserveAspectRatio="none" aria-hidden="true">
      <path className="og__paper" d={d} />
      <path className="og__burn" d={line} />
    </svg>
  )
}

export function Origin() {
  return (
    <section id="sobre-mi" className="og" data-tone="light">
      <Tear pos="top" />
      <div className="og__in">
        <div className="og__text">
          <p className="kick">(Origen) — 03</p>
          <Reveal className="og__t">De Lima, <em>con código</em> y café.</Reveal>
          <p className="og__body">Soy {profile.name}. Empecé con HTML suelto en 2020 y hoy construyo productos completos: interfaces en React, APIs REST con Java / Spring Boot y Node.js, y análisis de datos con Python.</p>
          <p className="og__aside">Me importa que el software se entienda — por quien lo usa y por quien lo mantiene. Front y back, de la idea al despliegue.</p>
          <div className="og__links">
            {LINKS.map(({ Ic, k, href, c, ig }) => (
              <a key={k} href={href} target={href.startsWith('mailto') ? undefined : '_blank'} rel="noopener noreferrer" className={`og__a${ig ? ' is-ig' : ''}`} style={{ '--brand': c }}>
                <span className="og__ai"><Ic /></span>{k}
              </a>
            ))}
          </div>
        </div>
        <figure className="og__fig">
          <Tilt className="og__tilt" max={7}><div className="og__par"><img src={profile.photo} alt={`${profile.name}, desarrollador full stack`} loading="lazy" /></div></Tilt>
          <figcaption>Fig. 01 — {profile.name}, {profile.city}</figcaption>
        </figure>
      </div>

      <ol className="og__tl">
        {timeline.map((t, i) => (
          <motion.li key={t.year} style={{ transformPerspective: 800, originY: 0 }} initial={{ opacity: 0, rotateX: -75, y: 20 }} whileInView={{ opacity: 1, rotateX: 0, y: 0 }} viewport={{ once: false, amount: 0.4 }} transition={{ duration: 0.9, ease, delay: [0, 0.07, 0.15, 0.21][i] ?? i * 0.07 }}>
            <span className="og__y">{t.year}</span>
            <b>{t.title}</b>
            <p>{t.desc}</p>
          </motion.li>
        ))}
      </ol>
      <Tear pos="bot" />
    </section>
  )
}

// Ciclo de trabajo: un "reactor" que se enciende etapa por etapa mientras haces scroll
const STAGE_TAGS = [
  ['Problema', 'Usuarios', 'Objetivo'],
  ['React', 'Spring Boot', 'Node.js'],
  ['< 200 ms', 'Lighthouse 95+', 'Caché'],
  ['Módulos', 'Patrones', 'Tests'],
]
const R = 150
const C = 2 * Math.PI * R

export function Cycle() {
  const ref = useRef(null)
  const pct = useRef(null)
  const [act, setAct] = useState(0)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    let raf = 0, last = -1
    const tick = () => {
      raf = 0
      const r = el.getBoundingClientRect()
      const run = Math.max(1, r.height - window.innerHeight)
      const p = Math.min(1, Math.max(0, -r.top / run))
      el.style.setProperty('--p', p.toFixed(4))
      if (pct.current) pct.current.textContent = String(Math.round(p * 100)).padStart(3, '0')
      const i = Math.min(3, Math.floor(p * 4.0001))
      if (i !== last) { last = i; setAct(i) }
      el.classList.toggle('is-on', p > 0.985)
    }
    const on = () => { if (!raf) raf = requestAnimationFrame(tick) }
    tick()
    window.addEventListener('scroll', on, { passive: true })
    window.addEventListener('resize', on)
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); cancelAnimationFrame(raf) }
  }, [])
  const s = practice[act]
  return (
    <section className="rx" ref={ref} data-tone="dark" style={{ '--p': 0 }}>
      <div className="rx__stage">
        <div className="rx__copy">
          <p className="kick">(Método) — 06</p>
          <Reveal className="rx__t">Cómo se <em>enciende</em> un proyecto.</Reveal>
          <p className="rx__body">Cuatro reglas que sigo en cada encargo, de la primera reunión al último commit.</p>
          <div className="rx__now" aria-live="polite">
            <AnimatePresence mode="wait">
              <motion.div key={act} initial={{ opacity: 0, y: 28, filter: 'blur(8px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} exit={{ opacity: 0, y: -22, filter: 'blur(6px)' }} transition={{ duration: 0.55, ease }}>
                <span className="rx__n">Etapa {s.n} / 04</span>
                <h3 className="rx__name">{s.t}</h3>
                <p className="rx__text">{s.d}</p>
                <ul className="rx__tags">{STAGE_TAGS[act].map((t) => <li key={t}>{t}</li>)}</ul>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
        <div className="rx__core" aria-hidden="true">
          <svg className="rx__svg" viewBox="-200 -200 400 400">
            <circle className="rx__orbit" r="186" />
            <circle className="rx__ticks" r="172" />
            <circle className="rx__base" r={R} />
            <circle className="rx__fill" r={R} style={{ strokeDasharray: C }} transform="rotate(-90)" />
            {practice.map((_, i) => {
              const ang = (i / 4) * Math.PI * 2 - Math.PI / 2
              return (
                <g key={i} className={`rx__node${i <= act ? ' is-lit' : ''}`} transform={`translate(${Math.cos(ang) * R} ${Math.sin(ang) * R})`}>
                  <circle r="15" /><text dy="4">{`0${i + 1}`}</text>
                </g>
              )
            })}
            <g className="rx__spark"><circle cx="0" cy={-R} r="5" /></g>
          </svg>
          <div className="rx__mid">
            <span className="rx__pct"><b ref={pct}>000</b>%</span>
            <span className="rx__state"><i />{act === 3 ? 'Encendido' : 'Encendiendo'}</span>
          </div>
        </div>
        <ol className="rx__track">
          {practice.map((x, i) => (
            <li key={x.n} className={i < act ? 'is-done' : i === act ? 'is-act' : ''}><span>{x.n}</span>{x.t}</li>
          ))}
          <span className="rx__bar" aria-hidden="true" />
        </ol>
      </div>
    </section>
  )
}

export { ArrowUR }
