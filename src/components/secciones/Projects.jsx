import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { projects, categories } from '../../data'
import { PROJECT_ICONS, FaGithub, techColor, ArrowUR } from '../ui/icons'
import { useMedia } from '../../hooks/useScroll'
import ViewSwitch from '../ui/ViewSwitch'
import Reveal from '../ui/Reveal'
import Tilt from '../ui/Tilt'

const ease = [0.19, 1, 0.22, 1]
const pad = (n) => String(n).padStart(2, '0')
// En "Todos" el carrusel muestra todos los proyectos, en el orden de data.js
const SELECTED = projects
const st = (p) => (p.status === 'ACTIVO' ? 'Activo' : 'Completado')
const CAT_NAMES = { TODOS: 'Todos', DEVOPS: 'DevOps', 'BACKEND-API': 'Backend-api' }
const cat = (c) => CAT_NAMES[c] || c.charAt(0) + c.slice(1).toLowerCase()
const VIEWS = [{ id: 'reel', label: 'Destacados' }, { id: 'list', label: 'Lista' }]
const byCat = (c) => (c === 'TODOS' ? projects : projects.filter((p) => p.category === c))

// Filtros por categoría (compartidos por las dos vistas)
function Filters({ filter, onFilter }) {
  return (
    <div className="filters" role="group" aria-label="Filtrar proyectos">
      {categories.map((c) => (
        <button key={c} type="button" aria-pressed={filter === c} onClick={() => onFilter(c)}>
          {cat(c)}<b>{byCat(c).length}</b>
        </button>
      ))}
    </div>
  )
}

// Barra superior: título de sección + vista (arriba) y filtros (abajo, separados)
function PjBar({ view, onView, filter, onFilter }) {
  return (
    <div className="pj__bar">
      <div className="pj__top">
        <span className="kick">(Proyectos) — 02</span>
        <ViewSwitch id="projects" views={VIEWS} view={view} onChange={onView} label="Cambiar vista de proyectos" />
      </div>
      <div className="pj__ctl">
        <span className="pj__fl" aria-hidden="true">Filtrar</span>
        <Filters filter={filter} onFilter={onFilter} />
      </div>
    </div>
  )
}

// Cartel de proyecto: la pantalla del sistema (interfaz o vista de API) + su stack
export const shot = (p) => p.image || `proyectos/p${p.id}.jpg`
export function ProjectPoster({ p, small }) {
  return (
    <div className={`pp pp--shot${small ? ' pp--s' : ''}`} style={{ '--brand': techColor(p.tech[0]) }}>
      <div className="pp__bar" aria-hidden="true"><i /><i /><i /><span>{p.demo ? new URL(p.demo).host : (p.short || p.title).toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}</span></div>
      <img className="pp__shot" src={shot(p)} alt={`Pantalla de ${p.title}`} loading="lazy" decoding="async" draggable="false" />
      <div className="pp__chips">
        {p.tech.slice(0, small ? 3 : 4).map((t) => <span key={t} style={{ '--c': techColor(t) }}><i />{t}</span>)}
      </div>
    </div>
  )
}

// Destacados: mazo 3D que se recorre con las flechas ‹ › (botones, teclado o deslizando)
function Reel({ items, onOpen, bar }) {
  const ref = useRef(null)
  const SELECTED = items
  const n = SELECTED.length
  const [a, setA] = useState(0)
  const [dir, setDir] = useState('down')
  // Al cambiar el filtro: vuelve al primero sin "rebobinar" el mazo y hace un fundido suave
  const ids = SELECTED.map((x) => x.id).join(',')
  const [swap, setSwap] = useState(0)
  const [still, setStill] = useState(false)
  const first = useRef(true)
  useEffect(() => {
    if (first.current) { first.current = false; return }
    setStill(true); setA(0); setDir('down'); setSwap((k) => k + 1)
    const r = requestAnimationFrame(() => requestAnimationFrame(() => setStill(false)))
    return () => cancelAnimationFrame(r)
  }, [ids])
  const go = (step) => {
    setDir(step > 0 ? 'down' : 'up')
    setA((v) => (v + step + n) % n)
  }
  const goRef = useRef(go); goRef.current = go

  // Teclado: ← → solo cuando la sección está a la vista y no hay un caso abierto
  useEffect(() => {
    const el = ref.current
    let seen = false
    const io = new IntersectionObserver(([e]) => { seen = e.intersectionRatio > 0.45 }, { threshold: [0, 0.45, 1] })
    io.observe(el)
    const key = (e) => {
      if (!seen || document.querySelector('.detail')) return
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return
      if (e.key === 'ArrowRight') { e.preventDefault(); goRef.current(1) }
      if (e.key === 'ArrowLeft') { e.preventDefault(); goRef.current(-1) }
    }
    addEventListener('keydown', key)
    return () => { io.disconnect(); removeEventListener('keydown', key) }
  }, [])

  // Deslizar con el dedo (o arrastrar con el mouse) sobre el mazo
  const sw = useRef(null)
  const down = (e) => { sw.current = { x: e.clientX, y: e.clientY } }
  const up = (e) => {
    const s0 = sw.current; sw.current = null
    if (!s0) return
    const dx = e.clientX - s0.x, dy = e.clientY - s0.y
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) { swiped.current = true; go(dx < 0 ? 1 : -1) }
  }
  const swiped = useRef(false)
  const open = () => { if (swiped.current) { swiped.current = false; return } onOpen(SELECTED[a]) }

  const s = (i) => (i === a ? '1' : i < a ? 'out' : '0')
  return (
    <div className={`wk wk--nav${still ? ' is-still' : ''}`} ref={ref} style={{ '--n': n, '--f': a }} data-dir={dir} data-swap={swap % 2}>
      <div className="wk__stage">
        <div className="wk__bgs" aria-hidden="true">
          {SELECTED.map((x, i) => <span key={x.id} className="wk__bg" data-on={i === a ? '1' : '0'} style={{ '--brand': techColor(x.tech[0]) }} />)}
        </div>
        <div className="wk__head">{bar}</div>

        <div key={`n${ids}`} className="wk__names" aria-live="polite">
          {SELECTED.map((x, i) => (
            <h3 key={x.id} className="wk__name" data-on={s(i)}>
              <button type="button" onClick={() => onOpen(x)} tabIndex={i === a ? 0 : -1}>{x.title}</button>
            </h3>
          ))}
        </div>

        <div className="wk__center">
          <Tilt className="wk__tilt" max={7}>
          <button key={ids} type="button" className="wk__deck" onClick={open} onPointerDown={down} onPointerUp={up} onPointerCancel={() => { sw.current = null }} aria-label={`Ver caso: ${SELECTED[a].title}`}>
            {SELECTED.map((x, i) => (
              <div key={x.id} className="wk__card" data-on={i === a ? '1' : '0'} style={{ '--i': i }}><ProjectPoster p={x} /></div>
            ))}
            <span className="wk__open">Ver caso <ArrowUR size={12} /></span>
          </button>
          </Tilt>
          {n > 1 && <>
            <button type="button" className="wk__arw wk__arw--prev" onClick={() => go(-1)} aria-label="Proyecto anterior"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg></button>
            <button type="button" className="wk__arw wk__arw--next" onClick={() => go(1)} aria-label="Proyecto siguiente"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg></button>

          </>}
        </div>

        <div key={`s${ids}`} className="wk__side">
          {SELECTED.map((x, i) => (
            <div key={x.id} className="wk__desc" data-on={s(i)}>
              <span className="wk__kind">{cat(x.category)} — {x.year}</span>
              <p className="wk__line">{x.description}</p>
              <span className={`status${x.status === 'ACTIVO' ? ' on' : ''}`}><i />{st(x)}</span>
            </div>
          ))}
          <div className="wk__ring" style={{ '--sub': (a + 1) / n }}>
            <svg viewBox="0 0 62 62"><circle cx="31" cy="31" r="29" pathLength="1" /><circle className="wk__arc" cx="31" cy="31" r="29" pathLength="1" /></svg>
            <span className="wk__roll" style={{ '--i': a }}>{SELECTED.map((x, i) => <span key={i} style={{ '--n': i }}>{pad(i + 1)}</span>)}</span>
          </div>
          {n > 1 && <div className="wk__dots" role="tablist" aria-label="Elegir proyecto">
              {SELECTED.map((x, i) => <button key={x.id} type="button" role="tab" aria-selected={i === a} aria-label={x.title} onClick={() => { if (i !== a) { setDir(i > a ? 'down' : 'up'); setA(i) } }} />)}
            </div>}
        </div>
      </div>
    </div>
  )
}

// Archivo completo: filas con filtros y vista previa que sigue al puntero
function Archive({ list, onOpen, bar }) {
  const [hover, setHover] = useState(null)
  const media = useRef(null)
  const zone = useRef(null)

  useEffect(() => {
    const z = zone.current
    let x = 0, y = 0, tx = 0, ty = 0, raf
    const move = (e) => { const r = z.getBoundingClientRect(); tx = e.clientX - r.left; ty = e.clientY - r.top }
    const loop = () => {
      x += (tx - x) * 0.14; y += (ty - y) * 0.14
      if (media.current) media.current.style.translate = `${x + 30}px ${y - 110}px`
      raf = requestAnimationFrame(loop)
    }
    z.addEventListener('pointermove', move); raf = requestAnimationFrame(loop)
    return () => { z.removeEventListener('pointermove', move); cancelAnimationFrame(raf) }
  }, [])

  return (
    <div className="nt">
      {bar}
      <Reveal className="nt__t">Trabajo real, <em>de punta a punta.</em></Reveal>
      <div className="nt__zone" ref={zone} onPointerLeave={() => setHover(null)}>
        <ul className="nt__list">
          <AnimatePresence mode="popLayout" initial={false}>
            {list.map((p, i) => {
              const Ic = PROJECT_ICONS[p.icon]
              return (
                <motion.li key={p.id} layout style={{ transformPerspective: 900, originY: 0 }} initial={{ opacity: 0, rotateX: -65, y: 18 }} whileInView={{ opacity: 1, rotateX: 0, y: 0 }} viewport={{ once: false, amount: 0.3 }} exit={{ opacity: 0, transition: { duration: 0.15 } }} transition={{ duration: 0.7, ease, delay: Math.min(i, 8) * 0.04 }}>
                  <button type="button" className="nt__row" onClick={() => onOpen(p, list)} onPointerEnter={() => setHover(p)} onFocus={() => setHover(null)}>
                    <span className="nt__date">N.º {pad(p.id)} · {p.year}</span>
                    <span className="nt__title"><span className="nt__mi" style={{ '--brand': techColor(p.tech[0]) }}><Ic /></span>{p.title}</span>
                    <span className="nt__tech">{p.tech.slice(0, 3).map((t) => <span key={t} style={{ '--c': techColor(t) }}><i />{t}</span>)}</span>
                    <span className="nt__tag">{cat(p.category)}</span>
                    <span className="nt__arr"><ArrowUR /></span>
                  </button>
                </motion.li>
              )
            })}
          </AnimatePresence>
        </ul>
        <div className="nt__media" ref={media} data-on={hover ? '1' : '0'} aria-hidden="true">
          {hover && <ProjectPoster p={hover} small />}
        </div>
      </div>

      <div className="more">
        <a className="btn-o" href="https://github.com/Veyqora-alexis" target="_blank" rel="noopener noreferrer"><FaGithub /> Ver más en GitHub <ArrowUR /></a>
      </div>
    </div>
  )
}

// En celular, los destacados se deslizan de lado
function Strip({ items, onOpen, bar }) {
  const row = useRef(null)
  const nudge = (k) => { const r = row.current; if (r) r.scrollBy({ left: k * r.clientWidth * 0.8, behavior: 'smooth' }) }
  return (
    <div className="pjm">
      {bar}
      <Reveal className="nt__t">Trabajo <em>destacado.</em></Reveal>
      <div className="pjm__row" ref={row}>
        {items.map((p, i) => (
          <motion.button key={p.id} type="button" className="pjm__card" onClick={() => onOpen(p)}
            initial={{ opacity: 0, x: 40 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: false }} transition={{ duration: 0.7, ease, delay: i * 0.06 }}>
            <ProjectPoster p={p} small />
            <span className="pjm__n">N.º {pad(p.id)} · {cat(p.category)}</span>
            <span className="pjm__t">{p.title}</span>
          </motion.button>
        ))}
      </div>
      <div className="pjm__nav">
        <button type="button" className="wk__arw" onClick={() => nudge(-1)} aria-label="Anterior"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg></button>
        <p className="pjm__hint">Desliza o usa las flechas</p>
        <button type="button" className="wk__arw" onClick={() => nudge(1)} aria-label="Siguiente"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg></button>
      </div>
    </div>
  )
}

// Precarga las pantallas para que al filtrar no aparezcan en blanco
let preloaded = false
const preload = () => {
  if (preloaded || typeof window === 'undefined') return
  preloaded = true
  projects.forEach((p) => { const im = new Image(); im.decoding = 'async'; im.src = shot(p) })
}

export default function Projects() {
  useEffect(() => {
    const id = 'requestIdleCallback' in window ? requestIdleCallback(preload) : setTimeout(preload, 800)
    return () => ('cancelIdleCallback' in window ? cancelIdleCallback(id) : clearTimeout(id))
  }, [])
  const desk = useMedia('(min-width: 960px)')
  const [open, setOpen] = useState(null)
  const [view, setView] = useState('reel')
  const [filter, setFilter] = useState('TODOS')
  const sec = useRef(null)
  const list = useMemo(() => byCat(filter), [filter])
  // Destacados: con "Todos" muestra la selección; con un filtro, todos los de esa categoría
  const featured = filter === 'TODOS' ? SELECTED : list
  const show = (p, l = projects) => setOpen({ p, list: l })
  const toTop = () => {
    const el = sec.current
    if (!el) return
    const top = el.getBoundingClientRect().top + scrollY
    if (Math.abs(scrollY - top) > 2) scrollTo({ top, behavior: 'instant' })
  }
  const pickFilter = (c) => { if (c === filter) return; setFilter(c); if (view === 'reel' && desk) requestAnimationFrame(toTop) }
  const bar = <PjBar view={view} onView={(v) => v !== view && setView(v)} filter={filter} onFilter={pickFilter} />
  const Featured = desk ? Reel : Strip
  return (
    <section id="proyectos" data-tone="dark" ref={sec}>
      <AnimatePresence mode="wait" initial={false} onExitComplete={toTop}>
        <motion.div key={view}
          initial={{ opacity: 0, y: 24, filter: 'blur(8px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.5, ease }, transitionEnd: { filter: 'none', transform: 'none' } }}
          exit={{ opacity: 0, y: -12, filter: 'blur(6px)', transition: { duration: 0.22, ease: [0.23, 1, 0.32, 1] } }}>
          {view === 'reel'
            ? <Featured items={featured} onOpen={(p) => show(p, featured)} bar={bar} />
            : <Archive list={list} onOpen={show} bar={bar} />}
        </motion.div>
      </AnimatePresence>
      <AnimatePresence>
        {open && <Detail project={open.p} list={open.list} onPick={(p) => setOpen((o) => ({ ...o, p }))} onClose={() => setOpen(null)} />}
      </AnimatePresence>
    </section>
  )
}

function Detail({ project: p, list, onPick, onClose }) {
  const idx = list.findIndex((x) => x.id === p.id)
  const closeBtn = useRef(null)
  useEffect(() => {
    const from = document.activeElement
    closeBtn.current?.focus({ preventScroll: true })
    return () => { if (from && from.isConnected) from.focus({ preventScroll: true }) }
  }, [])
  useEffect(() => {
    const k = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') onPick(list[(idx + 1) % list.length])
      if (e.key === 'ArrowLeft') onPick(list[(idx - 1 + list.length) % list.length])
    }
    addEventListener('keydown', k); document.body.style.overflow = 'hidden'
    return () => { removeEventListener('keydown', k); document.body.style.overflow = '' }
  }, [idx, list, onClose, onPick])

  return (
    <motion.div className="detail" role="dialog" aria-modal="true" aria-label={p.title} onClick={(e) => e.target === e.currentTarget && onClose()}
      initial={{ clipPath: 'inset(100% 0 0 0)' }} animate={{ clipPath: 'inset(0% 0 0 0)' }} exit={{ clipPath: 'inset(0 0 100% 0)', transition: { duration: 0.5, ease: [0.76, 0, 0.24, 1] } }} transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}>
      <button type="button" className="detail__x" ref={closeBtn} onClick={onClose} aria-label="Cerrar">Cerrar <i>+</i></button>
      <motion.div key={p.id} className="detail__box" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease, delay: 0.2 }}>
        <Tilt className="detail__tilt" max={8}><ProjectPoster p={p} /></Tilt>
        <div className="detail__info">
          <span className="kick">N.º {pad(p.id)} — {cat(p.category)}</span>
          <Reveal key={p.id} className="detail__t" step={14}>{p.title}</Reveal>
          <p className="detail__lead">{p.description}</p>
          <dl className="detail__dl">
            <div><dt>Año</dt><dd>{p.year}</dd></div>
            <div><dt>Estado</dt><dd><span className={`status${p.status === 'ACTIVO' ? ' on' : ''}`}><i />{st(p)}</span></dd></div>
            <div className="full"><dt>Stack</dt><dd className="chips">{p.tech.map((t) => <span key={t} style={{ '--c': techColor(t) }}><i />{t}</span>)}</dd></div>
          </dl>
          <div className="detail__cta">
            {p.demo && <a className="btn-e" href={p.demo} target="_blank" rel="noopener noreferrer"><span>Ver demo <ArrowUR /></span></a>}
            {!p.demo && p.demoSim && <a className="btn-e" href={`${import.meta.env.BASE_URL}${p.demoSim}`} target="_blank" rel="noopener noreferrer"><span>Ver demo simulada <ArrowUR /></span></a>}
            <a className={p.demo || p.demoSim ? 'btn-o' : 'btn-e'} href={p.github} target="_blank" rel="noopener noreferrer">{p.demo || p.demoSim ? <><FaGithub /> Código</> : <span><FaGithub /> Ver código <ArrowUR /></span>}</a>
            <button type="button" className="btn-o" onClick={() => onPick(list[(idx + 1) % list.length])}>Siguiente →</button>
          </div>
          <div className="detail__strip">
            {list.map((x) => <button type="button" key={x.id} aria-current={x.id === p.id} onClick={() => onPick(x)} aria-label={x.title}>{pad(x.id)}</button>)}
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}
