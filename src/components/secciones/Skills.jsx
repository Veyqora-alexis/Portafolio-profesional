import { useRef, useState } from 'react'
import { motion, AnimatePresence, useInView } from 'framer-motion'
import { crafts, stack, projects } from '../../data'
import { SKILL_ICONS, SKILL_COLORS } from '../ui/icons'
import { usePinned, useMedia } from '../../hooks/useScroll'
import ViewSwitch from '../ui/ViewSwitch'
import Titulo from '../ui/Titulo'
import Tilt from '../ui/Tilt'

// Posición "desordenada" determinista para cada elemento: salen dispersos y se ordenan
const ease = [0.19, 1, 0.22, 1]

const scatter = (i, k = 1) => {
  const a = (i * 137.5 * Math.PI) / 180
  return { x: Math.cos(a) * (90 + (i % 3) * 50) * k, y: Math.sin(a) * (60 + (i % 4) * 30) * k, r: ((i * 47) % 50) - 25 }
}

// Proyectos del portafolio donde se usó cada tecnología (evidencia en vez de porcentajes)
const ALIAS = { 'Java / Spring': ['Java', 'Spring Boot'], 'VS Code': [], Git: [] }
export const usedIn = (s) => {
  const keys = (ALIAS[s.name] ?? [s.name]).map((k) => k.toLowerCase())
  return projects.filter((p) => p.tech.some((t) => keys.includes(t.toLowerCase()))).map((p) => p.short)
}
const USE = (s) => (s.daily ? 'A diario' : 'He usado')

// Tabla de dominio: los mismos ítems que los íconos (nombre · nivel de uso · proyectos)
function SkillTable({ groups }) {
  const items = groups.flatMap((g) => stack[g].skills).sort((a, b) => Number(b.daily) - Number(a.daily))
  return (
    <ul className="tbl">
      {items.map((s, j) => {
        const pr = usedIn(s)
        return (
          <li key={s.name} style={{ '--j': j, '--brand': SKILL_COLORS[s.icon] }}>
            <span className="tbl__n"><i className="tbl__dot" />{s.name}</span>
            <span className="tbl__pr" title={pr.join(', ')}>{pr.length ? pr.slice(0, 3).join(' · ') + (pr.length > 3 ? ` +${pr.length - 3}` : '') : ''}</span>
            <span className={`tbl__v${s.daily ? ' is-daily' : ''}`}>{USE(s)}</span>
          </li>
        )
      })}
    </ul>
  )
}

// Iconos de marca de un oficio, en sus colores reales
function Glyphs({ groups, on }) {
  const items = groups.flatMap((g) => stack[g].skills)
  return (
    <div className={`glyphs${on ? ' is-on' : ''}`}>
      {items.map((s, i) => {
        const Ic = SKILL_ICONS[s.icon]
        const sc = scatter(i, 1.4)
        return (
          <span key={s.name} className="glyph" style={{ '--brand': SKILL_COLORS[s.icon], '--i': i, '--dx': `${sc.x}px`, '--dy': `${sc.y}px`, '--dr': `${sc.r}deg` }} title={s.name}>
            <Ic /><small>{s.name}</small>
          </span>
        )
      })}
    </div>
  )
}

const VIEWS = [{ id: 'tabs', label: 'Pestañas' }, { id: 'cards', label: 'Tarjetas' }]

function TopRow({ view, onView }) {
  return (
    <Titulo n="04" k="Skills" side={<ViewSwitch id="skills" views={VIEWS} view={view} onChange={onView} label="Cambiar vista de skills" />}>
      Las herramientas <em>que uso.</em>
    </Titulo>
  )
}

// Fila de pestañas: el subrayado naranja muestra el avance de cada oficio
function Tabs({ a, fill, onPick }) {
  return (
    <div className="cr__tabs" role="tablist">
      {crafts.map((c, i) => (
        <button key={c.word} type="button" role="tab" aria-selected={i === a} className="cr__tab" data-on={i === a ? '1' : '0'} onClick={() => onPick(i)}>
          <span className="cr__tn">0{i + 1}</span>
          <span className="cr__tw">{c.word}</span>
          <i className="cr__tl"><b style={{ '--f': fill ? fill(i) : i === a ? 1 : 0 }} /></i>
        </button>
      ))}
    </div>
  )
}

// Cuerpo: iconos a la izquierda, texto y barras a la derecha
function Body({ a }) {
  return (
    <div className="cr__body">
      <div className="cr__icons">
        {crafts.map((c, i) => <Glyphs key={c.word} groups={c.stack} on={i === a} />)}
      </div>
      <div className="cr__info">
        {crafts.map((c, i) => (
          <div key={c.word} className="cr__panel" data-on={i === a ? '1' : '0'} aria-hidden={i !== a}>
            <h3 className="sr">{c.word}</h3>
            <p className="cr__line">{c.line}</p>
            <SkillTable groups={c.stack} />
          </div>
        ))}
      </div>
    </div>
  )
}

function Pinned({ view, onView }) {
  const ref = useRef(null)
  const p = usePinned(ref, 300)
  const a = Math.min(crafts.length - 1, Math.floor(p * crafts.length * 0.999))
  const pick = (i) => {
    const el = ref.current
    if (!el) return
    const span = el.offsetHeight - innerHeight
    const top = el.getBoundingClientRect().top + scrollY
    scrollTo({ top: top + span * ((i + 0.12) / crafts.length), behavior: 'smooth' })
  }
  return (
    <div className="cr" ref={ref}>
      <div className="cr__stage">
        <div className="cr__top">
          <TopRow view={view} onView={onView} />
          <Tabs a={a} onPick={pick} fill={(i) => Math.min(1, Math.max(0, p * crafts.length - i))} />
        </div>
        <Body a={a} />
      </div>
    </div>
  )
}

function Stacked({ view, onView }) {
  const [a, setA] = useState(0)
  const ref = useRef(null)
  const seen = useInView(ref, { once: false, amount: 0.3 })
  return (
    <div className="crm" ref={ref}>
      <TopRow view={view} onView={onView} />
      <Tabs a={a} onPick={setA} />
      <Body a={seen ? a : -1} />
    </div>
  )
}

// Vista de tarjetas: los mismos datos, agrupados y con color de marca
function Cards({ view, onView }) {
  return (
    <div className="stk">
      <div className="stk__head">
        <TopRow view={view} onView={onView} />
        <p className="stk__body">Sin porcentajes inventados: <b>a diario</b> es lo que uso en mis proyectos actuales y <b>he usado</b> es lo que ya apliqué en al menos un proyecto. Pasa el cursor para ver en cuáles.</p>
      </div>
      {stack.map((g) => (
        <motion.div className="stk__row" key={g.title} initial="off" whileInView="on" viewport={{ once: false, amount: 0.2 }}>
          <motion.h3 className="stk__g" variants={{ off: { opacity: 0, x: -30 }, on: { opacity: 1, x: 0, transition: { duration: 0.8, ease } } }}>
            {g.title}<small>{String(g.skills.length).padStart(2, '0')}</small>
          </motion.h3>
          <motion.div className="stk__cards" variants={{ off: {}, on: { transition: { staggerChildren: 0.06, delayChildren: 0.1 } } }}>
            {g.skills.map((s, i) => {
              const Ic = SKILL_ICONS[s.icon]
              const sc = scatter(i)
              return (
                <Tilt key={s.name} className="scard__tilt" max={12}><motion.div className="scard" title={usedIn(s).length ? 'Usado en: ' + usedIn(s).join(', ') : undefined} style={{ '--brand': SKILL_COLORS[s.icon], '--lv': s.daily ? 1 : 0.5 }}
                  variants={{
                    off: { opacity: 0, x: sc.x, y: sc.y, rotate: sc.r, scale: 0.7, filter: 'blur(6px)' },
                    on: { opacity: 1, x: 0, y: 0, rotate: 0, scale: 1, filter: 'blur(0px)', transition: { type: 'spring', stiffness: 120, damping: 16, mass: 0.9 } },
                  }}>
                  <motion.span className="scard__ic" variants={{ off: { rotate: -90, scale: 0.4 }, on: { rotate: 0, scale: 1, transition: { delay: 0.25, type: 'spring', stiffness: 200, damping: 12 } } }}><Ic /></motion.span>
                  <span className="scard__n">{s.name}</span>
                  <span className={`scard__v${s.daily ? ' is-daily' : ''}`}>{USE(s)}</span>
                </motion.div></Tilt>
              )
            })}
          </motion.div>
        </motion.div>
      ))}
    </div>
  )
}

export default function Skills() {
  const desk = useMedia('(min-width: 960px)')
  const [view, setView] = useState('tabs')
  const sec = useRef(null)
  const change = (v) => { if (v !== view) setView(v) }
  // Tras salir la vista anterior, vuelve al inicio de la sección para que la nueva entre completa
  const toTop = () => {
    const el = sec.current
    if (!el) return
    const top = el.getBoundingClientRect().top + scrollY
    if (Math.abs(scrollY - top) > 2) scrollTo({ top, behavior: 'instant' })
  }
  const Tabbed = desk ? Pinned : Stacked
  return (
    <section id="skills" data-tone="dark" ref={sec}>
      <AnimatePresence mode="wait" initial={false} onExitComplete={toTop}>
        <motion.div key={view} initial={{ opacity: 0, y: 24, filter: 'blur(8px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.5, ease }, transitionEnd: { filter: 'none', transform: 'none' } }} exit={{ opacity: 0, y: -12, filter: 'blur(6px)', transition: { duration: 0.22, ease: [0.23, 1, 0.32, 1] } }}>
          {view === 'tabs' ? <Tabbed view={view} onView={change} /> : <Cards view={view} onView={change} />}
        </motion.div>
      </AnimatePresence>
    </section>
  )
}
