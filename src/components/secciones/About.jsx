import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { profile, timeline, practice } from '../../data'
import Titulo from '../ui/Titulo'
import { getLenis } from '../../lib/smooth'
import { FaGithub, FaInstagram, FaFacebook, FaWhatsapp, FaEnvelope, ArrowUR } from '../ui/icons'

const ease = [0.19, 1, 0.22, 1]

const LINKS = [
  { Ic: FaGithub, k: 'GitHub', href: profile.github, c: '#181717' },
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

// En PC, si al bajar te detienes con "Sobre mí" casi en su sitio, la página lo termina de encajar en la ventana
function useEncaje(ref) {
  useEffect(() => {
    if (!matchMedia('(min-width: 901px) and (prefers-reduced-motion: no-preference)').matches) return
    let t = 0, y = scrollY, baja = false
    const fin = () => {
      const top = ref.current?.getBoundingClientRect().top ?? 0
      if (baja && top > 3 && top < innerHeight * 0.55) getLenis()?.scrollTo(ref.current, { duration: 0.7 })
    }
    const on = () => { baja = scrollY > y; y = scrollY; clearTimeout(t); t = setTimeout(fin, 160) }
    addEventListener('scroll', on, { passive: true })
    return () => { clearTimeout(t); removeEventListener('scroll', on) }
  }, [ref])
}

export function Origin() {
  const sm = useRef(null)
  useEncaje(sm)
  return (
    <>
      <section id="sobre-mi" ref={sm} className="sm claro" data-tone="light">
        <figure className="sm__fig">
          <svg viewBox="150 100 880 1100" role="img" aria-label={`${profile.name}, desarrollador full stack`}>
            <polygon className="recorte" points="428,136 355,192 328,236 316,285 324,425 364,516 341,526 282,516 239,528 193,559 164,622 174,764 192,836 188,897 254,1077 240,1147 242,1279 870,1279 861,1091 973,1074 993,1057 1005,1026 1004,971 983,922 974,861 960,839 899,808 832,736 825,711 792,670 714,620 640,610 614,591 616,490 654,419 650,243 614,187 563,144 493,125" />
            <image href="retrato-recorte.webp" width="1080" height="1200" />
          </svg>
        </figure>
        <div className="sm__txt">
          <Titulo k="Sobre mí">De Lima, con código y café</Titulo>
          <p className="sm__p">Soy {profile.name}. Empecé con HTML suelto en 2020 y hoy construyo productos completos: interfaces en React, APIs REST con Java / Spring Boot y Node.js, y análisis de datos con Python.</p>
          <p className="sm__p">Me importa que el software lo entienda quien lo usa y también quien lo va a mantener después.</p>
          <div className="og__links">
            {LINKS.map(({ Ic, k, href, c, ig }) => (
              <a key={k} href={href} target={href.startsWith('mailto') ? undefined : '_blank'} rel="noopener noreferrer" className={`og__a${ig ? ' is-ig' : ''}`} style={{ '--brand': c }}>
                <span className="og__ai"><Ic /></span>{k}
              </a>
            ))}
          </div>
        </div>
      </section>
      <section className="og" data-tone="dark">
        <Tear pos="top" />
        <Titulo k="Sobre mí" sub="Recorrido">Del primer HTML a mi propio estudio</Titulo>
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
    </>
  )
}

// Ciclo de trabajo: un "reactor" que se enciende etapa por etapa mientras haces scroll
const STAGE_TAGS = [
  ['Problema', 'Usuarios', 'Objetivo'],
  ['React', 'Spring Boot', 'Node.js'],
  ['Carga', 'Consultas', 'Caché'],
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
    let raf = 0, last = -1, lastP = -1
    // El avance se escribe solo en las piezas que lo usan: así no se recalcula toda la sección en cada cuadro
    const parts = el.querySelectorAll('.rx__glow, .rx__ticks, .rx__fill, .rx__spark, .rx__bar')
    const tick = () => {
      raf = 0
      const r = el.getBoundingClientRect()
      const run = Math.max(1, r.height - window.innerHeight)
      const p = Math.min(1, Math.max(0, -r.top / run))
      if (p === lastP) return
      lastP = p
      parts.forEach((x) => x.style.setProperty('--p', p.toFixed(4)))
      if (pct.current) pct.current.textContent = String(Math.round(p * 100))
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
    <section className="rx claro" ref={ref} data-tone="light" data-wa="0">
      <div className="rx__stage">
        <span className="rx__glow" aria-hidden="true" />
        <div className="rx__copy">
          <Titulo k="Sobre mí" sub="Cómo trabajo">Así trabajo un proyecto</Titulo>
          <div className="rx__now" aria-live="polite">
            <AnimatePresence mode="wait">
              <motion.div key={act} initial={{ opacity: 0, y: 28, filter: 'blur(8px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} exit={{ opacity: 0, y: -22, filter: 'blur(6px)' }} transition={{ duration: 0.55, ease }}>
                <span className="rx__n">Etapa {act + 1} de 4</span>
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
            <span className="rx__pct"><b ref={pct}>0</b>%</span>
            <span className="rx__state"><i />{act === 3 ? 'Terminado' : 'En proceso'}</span>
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
