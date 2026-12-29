import { Suspense, lazy, useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { heat, manifestoTags, profile } from '../../data'
import { useReveal, useMedia } from '../../hooks/useScroll'
import { Spark } from '../ui/icons'
import Titulo from '../ui/Titulo'

// El núcleo 3D se carga aparte (three.js) para no frenar la primera carga
const loadOrb = () => import('../ui/Orb')
const Orb = lazy(loadOrb)
const ping = (v) => dispatchEvent(new CustomEvent('core:ping', { detail: v }))
const hasGL = (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')) } catch { return false } })()

// pseudo-aleatorio estable para dispersar las palabras
const rnd = (i, s) => { const x = Math.sin(i * 12.9898 + s * 78.233) * 43758.5453; return x - Math.floor(x) }
const L1 = ['Hago']
const L2 = ['software']
const L3 = ['que', 'se', 'nota.']

function Words({ list, base }) {
  return list.map((w, i) => {
    const k = base + i
    return (
      <span key={w} className="mf__w" style={{ '--dx': (rnd(k, 1) - 0.5) * 900, '--dy': (rnd(k, 2) - 0.5) * 500, '--r': (rnd(k, 3) - 0.5) * 50, '--o': (k * 0.07).toFixed(2) }}>{w}</span>
    )
  })
}

export function Manifesto() {
  const ref = useRef(null)
  useReveal(ref, 0.15)
  const lite = useMedia('(max-width: 959px), (pointer: coarse)')
  // El núcleo 3D (three.js + WebGL) solo se carga cuando ya se salió del mini mundo y la sección
  // está cerca: así no compite con el mundo en la primera carga (en iPhone trababa al abrir el link).
  const [orbOn, setOrbOn] = useState(false)
  const [orbReady, setOrbReady] = useState(false)
  useEffect(() => {
    if (!hasGL) return
    const html = document.documentElement
    let io = null
    const arm = () => {
      if (io || !html.classList.contains('is-open')) return
      // Descarga el núcleo 3D en cuanto el navegador queda libre, y lo monta con bastante anticipación
      if ('requestIdleCallback' in window) requestIdleCallback(() => loadOrb(), { timeout: 1500 }); else setTimeout(loadOrb, 600)
      io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOrbOn(true); io.disconnect() } }, { rootMargin: '150% 0px' })
      io.observe(ref.current)
    }
    const mo = new MutationObserver(arm)
    mo.observe(html, { attributes: true, attributeFilter: ['class'] })
    arm()
    return () => { mo.disconnect(); io?.disconnect() }
  }, [])
  return (
    <section id="manifiesto" className="mf" ref={ref} data-tone="dark">
      <p className="ti__k"><b>01</b><span>Qué hago</span></p>
      <h2 className="mf__t" aria-label="Hago software que se nota.">
        <span className="mf__l mf__l--1" aria-hidden="true"><Words list={L1} base={0} /></span>
        <span className="mf__l mf__l--2" aria-hidden="true"><Words list={L2} base={1} /></span>
        <span className="mf__l mf__l--3" aria-hidden="true"><Words list={L3} base={2} /></span>
      </h2>
      <div className="mf__foot">
        <div className="mf__orb" aria-hidden="true">
          {/* Anillos de espera (CSS) mientras carga el núcleo 3D: nunca queda un hueco vacío */}
          {hasGL && (
            <span className="mf__rings" data-on={orbReady ? '0' : '1'}>
              <i /><i /><i /><b />
            </span>
          )}
          {hasGL ? (orbOn && <Suspense fallback={null}><Orb host={ref} lite={lite} onReady={() => setOrbReady(true)} /></Suspense>) : <span className="mf__orb-fb" />}
        </div>
        <p className="mf__body" onPointerEnter={() => ping(0.55)}>Soy Bryan Ramos, <span className="mf__alias">Alexis en GitHub</span>, desarrollador full stack en Lima. Trabajo con React en el frontend y APIs en Java con Spring Boot y Node.js sobre MySQL, escribiendo código que otro desarrollador pueda entender y mantener. Tengo más de 10 proyectos publicados y la certificación Cisco DevNet Associate. {profile.seeking}</p>
        <ul className="mf__tags">
          {manifestoTags.map((t) => <li key={t} onPointerEnter={() => ping(1)}><Spark className="mf__s" />{t}</li>)}
        </ul>
      </div>
    </section>
  )
}

const Flame = ({ className }) => (
  <svg className={className} viewBox="0 0 1440 160" preserveAspectRatio="none" aria-hidden="true">
    <path fill="var(--ember)" d="M0 160V96c40-10 70-56 110-40s50 64 90 52 60-90 104-88 52 70 96 68 64-58 104-60 40 54 82 52 70-96 116-92 48 84 92 80 56-50 98-50 56 62 100 58 62-108 110-104 50 94 96 90 58-54 100-54 46 50 90 48 60-80 102-76V160Z">
      <animate attributeName="d" dur="5s" repeatCount="indefinite" values="
      M0 160V96c40-10 70-56 110-40s50 64 90 52 60-90 104-88 52 70 96 68 64-58 104-60 40 54 82 52 70-96 116-92 48 84 92 80 56-50 98-50 56 62 100 58 62-108 110-104 50 94 96 90 58-54 100-54 46 50 90 48 60-80 102-76V160Z;
      M0 160V104c40-20 72-40 112-30s46 50 88 40 64-74 106-76 50 60 94 62 66-70 106-70 42 64 82 62 68-80 114-80 50 70 94 72 56-60 98-60 54 72 98 66 64-92 112-94 48 80 94 80 60-64 100-64 48 60 92 56 58-70 100-64V160Z;
      M0 160V96c40-10 70-56 110-40s50 64 90 52 60-90 104-88 52 70 96 68 64-58 104-60 40 54 82 52 70-96 116-92 48 84 92 80 56-50 98-50 56 62 100 58 62-108 110-104 50 94 96 90 58-54 100-54 46 50 90 48 60-80 102-76V160Z" />
    </path>
  </svg>
)

function Count({ to }) {
  return (
    <motion.span style={{ display: 'inline-block', transformPerspective: 600, originY: 1 }} initial={{ opacity: 0, rotateX: 90, y: '0.2em' }} whileInView={{ opacity: 1, rotateX: 0, y: 0 }} transition={{ duration: 0.8, ease: [0.23, 1, 0.32, 1] }} viewport={{ once: false, amount: 0.6 }}
      onViewportLeave={(e) => { const el = e?.target; if (el) { delete el.dataset.done; el.textContent = '00' } }}
      onViewportEnter={(e) => {
        const el = e?.target; if (!el || el.dataset.done) return; el.dataset.done = '1'
        const t0 = performance.now()
        const step = (t) => { if (!el.dataset.done) return; const k = Math.min(1, (t - t0) / 1400); el.textContent = String(Math.round((1 - Math.pow(1 - k, 3)) * to)).padStart(2, '0'); if (k < 1) requestAnimationFrame(step) }
        requestAnimationFrame(step)
      }}>00</motion.span>
  )
}

export function Heat() {
  return (
    <section className="heat" data-tone="ember">
      <Flame className="heat__flame heat__flame--top" />
      <Titulo n="01" k="Qué hago" sub="En cifras" lead="Cada proyecto suma una herramienta nueva y una lección que se queda.">
        Números pequeños, <em>honestos</em> y en aumento.
      </Titulo>
      <ol className="heat__rows">
        {heat.map((h, i) => (
          <motion.li className="heat__r" key={h.l} style={{ '--i': i }}
            initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.5 }} transition={{ duration: 0.9, ease: [0.19, 1, 0.22, 1], delay: i * 0.08 }}>
            <span className="heat__idx">({String(i + 1).padStart(2, '0')})</span>
            <span className="heat__n"><Count to={h.n} />{h.sup && <sup>{h.sup}</sup>}</span>
            <span className="heat__meta">
              <span className="heat__l">{h.l}</span>
              <span className="heat__line">{h.line}</span>
            </span>
          </motion.li>
        ))}
      </ol>
    </section>
  )
}
