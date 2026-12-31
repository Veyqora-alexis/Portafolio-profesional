import { memo, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { projects } from '../../data'
import { FaGithub, techColor, ArrowUR } from '../ui/icons'
import { useMedia, useNear } from '../../hooks/useScroll'
import { scrollToTarget } from '../../lib/smooth'
import Reveal from '../ui/Reveal'
import Tilt from '../ui/Tilt'

gsap.registerPlugin(ScrollTrigger)
// En celular la barra del navegador cambia el alto al hacer scroll: no recalcular por eso (evita saltos)
ScrollTrigger.config({ ignoreMobileResize: true })

const ease = [0.19, 1, 0.22, 1]
const pad = (n) => String(n).padStart(2, '0')
const st = (p) => (p.status === 'ACTIVO' ? 'Activo' : 'Completado')
const CAT_NAMES = { TODOS: 'Todos', DEVOPS: 'DevOps', 'BACKEND-API': 'Backend-api' }
const cat = (c) => CAT_NAMES[c] || c.charAt(0) + c.slice(1).toLowerCase()

// ── "El estudio": cada proyecto se proyecta en vivo en una pantalla del carrete ──
const BASE = import.meta.env.BASE_URL
const demoUrl = (p) => p.demo || (p.demoSim ? BASE + p.demoSim : null)
// Solo proyectos con una demo real (sitio publicado o demo incluida en el portafolio)
const LIST = projects.filter(demoUrl)
const N = LIST.length
const oneLine = (t) => t.split(/(?<=\.)\s/)[0]
// Permisos mínimos para que cada demo funcione (formularios, datos guardados, ventanas propias)
const sandbox = (p) => 'allow-scripts allow-same-origin allow-forms allow-modals allow-popups allow-popups-to-escape-sandbox' + (p.downloads ? ' allow-downloads' : '')
// Si un sitio prohíbe mostrarse dentro de otro (X-Frame-Options / frame-ancestors), se marca con noFrame
const framable = (p) => !p.noFrame
// En el carrete: las demos que arrancan algo pesado al abrir (p. ej. Python) van como captura
const inReel = (p) => framable(p) && p.reel !== 'shot'
// Capturas del carrete al tamaño justo (webp 1280×720) y reflejo ya desenfocado (320×180): sin filter en vivo
const reelShot = (p) => `proyectos/reel/p${p.id}.webp`
const reflShot = (p) => `proyectos/reel/p${p.id}-r.webp`
const FW = 1440, FH = 810 // la demo se dibuja a tamaño escritorio y se escala a la pantalla

function Head({ c }) {
  return (
    <div className="st__head">
      <span className="st__lbl st__lbl--line"><i />Todos los proyectos</span>
      <span className="st__lbl st__lbl--live"><i />Demo en vivo</span>
      <span className="st__count" aria-live="polite" aria-label={`Proyecto ${c + 1} de ${N}`}>
        <span className="st__num">{LIST.map((p, i) => <b key={p.id} data-on={i === c ? '1' : '0'}>{pad(i + 1)}</b>)}</span>
        <span className="st__of">/ {pad(N)}</span>
      </span>
    </div>
  )
}

// Pestañas de carpeta: el color de la ficha cambia con cada proyecto (verde, crema, gris)
const FICHA = ['is-crema', 'is-verde', 'is-gris']
function Tabs({ c, onPick }) {
  const box = useRef(null)
  useEffect(() => {
    const el = box.current, t = el.children[c]
    el.scrollTo({ left: t.offsetLeft - (el.clientWidth - t.offsetWidth) / 2, behavior: 'smooth' })
  }, [c])
  return (
    <nav className="st__tabs" ref={box} aria-label="Elegir proyecto">
      {LIST.map((p, i) => <button type="button" key={p.id} className={i === c ? `is-on ${FICHA[i % 3]}` : ''} aria-current={i === c ? 'true' : undefined} onClick={() => onPick(i)}>{p.short || p.title}</button>)}
    </nav>
  )
}

function Buttons({ p, onDemo, onCase }) {
  const url = demoUrl(p)
  return (
    <>
      {framable(p)
        ? <button type="button" className="st__btn st__btn--e" onClick={() => onDemo(p)}>Probar la demo <span aria-hidden="true">↗</span></button>
        : <a className="st__btn st__btn--e" href={url} target="_blank" rel="noopener noreferrer">Probar la demo <span aria-hidden="true">↗</span></a>}
      <a className="st__btn" href={url} target="_blank" rel="noopener noreferrer">Abrir sitio <span aria-hidden="true">↗</span></a>
      <button type="button" className="st__btn st__btn--g" onClick={() => onCase(p)}>Ver caso</button>
    </>
  )
}

// Pantalla del carrete: captura fija y, si está al centro (o es la siguiente), el sitio real encima
const Screen = memo(function Screen({ p, i, img, live, loaded, onLoaded }) {
  return (
    <div className="st__scr" data-i={i}>
      <div className={`st__glass${framable(p) ? '' : ' is-pan'}`}>
        <img className="st__img" src={img ? reelShot(p) : undefined} alt="" decoding="async" draggable="false" width="1280" height="720" />
        {live && framable(p) && (
          <iframe className={`st__frame${loaded ? ' is-in' : ''}`} src={demoUrl(p)} title={`Demo en vivo de ${p.title}`} width={FW} height={FH}
            sandbox={sandbox(p)} loading="eager" tabIndex={-1} aria-hidden="true" onLoad={() => onLoaded(i)} />
        )}
        <i className="st__dim" />
      </div>
      <img className="st__refl" src={img ? reflShot(p) : undefined} alt="" aria-hidden="true" decoding="async" draggable="false" />
    </div>
  )
})

function Reel({ phone, onDemo, onCase }) {
  const outer = useRef(null)
  const pin = useRef(null)
  const trig = useRef(null)
  const [c, setC] = useState(0)
  const [near, setNear] = useState(false)
  const [loaded, setLoaded] = useState({})
  const cRef = useRef(0); cRef.current = c
  const moved = useRef(0) // último instante en que el carrete se movió

  // Las demos solo se montan cuando el carrete se asienta (sin scroll ~0,4 s): nunca durante un scroll rápido
  const [rest, setRest] = useState(-1)
  const [still, setStill] = useState(true)
  // Cualquier scroll de la página cuenta como movimiento (también la entrada, antes de anclarse)
  useEffect(() => {
    // Mientras se mueve, las demos en vivo se ocultan tras su captura (solo se mueven imágenes: más fluido)
    const on = () => { moved.current = performance.now(); pin.current?.classList.add('is-moving') }
    addEventListener('scroll', on, { passive: true })
    return () => removeEventListener('scroll', on)
  }, [])
  useEffect(() => {
    if (phone || !near) { setRest(-1); return }
    const id = setInterval(() => {
      const v = performance.now() - moved.current > 400
      setStill(v)
      if (v) pin.current?.classList.remove('is-moving')
      if (v) {
        const k = cRef.current
        // La demo se monta en un momento libre del navegador, no en medio de un frame
        if ('requestIdleCallback' in window) requestIdleCallback(() => { if (performance.now() - moved.current > 400) setRest(k) }, { timeout: 600 })
        else setRest(k)
      }
    }, 150)
    return () => clearInterval(id)
  }, [phone, near])

  // Máximo 2 iframes: el del centro y, cuando ya cargó, el siguiente (si no es pesado)
  const restLive = rest >= 0 && inReel(LIST[rest])
  const [next, setNext] = useState(false)
  useEffect(() => { setNext(false) }, [rest])
  const curReady = rest >= 0 && (!restLive || !!loaded[rest])
  useEffect(() => {
    if (!curReady) return
    const t = setTimeout(() => { if (performance.now() - moved.current > 400) setNext(true) }, 800)
    return () => clearTimeout(t)
  }, [curReady, rest])
  const live = new Set()
  // Una demo pesada (three.js) se descarga apenas el carrete empieza a moverse
  if (restLive && !(LIST[rest].heavy && (!still || c !== rest))) live.add(rest)
  if (next && rest + 1 < N && inReel(LIST[rest + 1]) && !LIST[rest + 1].heavy) live.add(rest + 1)
  const liveKey = [...live].join(',')
  useEffect(() => { setLoaded((l) => Object.fromEntries(Object.entries(l).filter(([k]) => live.has(+k)))) }, [liveKey]) // eslint-disable-line react-hooks/exhaustive-deps
  const onLoaded = useCallback((k) => setLoaded((l) => ({ ...l, [k]: true })), [])

  // Las demos se cargan solo cuando el estudio está cerca de la pantalla
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { rootMargin: '60% 0px' })
    io.observe(outer.current)
    return () => io.disconnect()
  }, [])

  // Las capturas se descargan al acercarse, y se decodifican de antemano para que no lo hagan en pleno movimiento
  // (en celular solo las primeras: menos memoria)
  const img = useNear(outer, 250)
  useEffect(() => {
    if (!img) return
    [...pin.current.querySelectorAll('.st__scr img')].slice(0, phone ? 6 : undefined).forEach((im) => im.decode?.().catch(() => {}))
  }, [img, phone])

  useLayoutEffect(() => {
    let ro = null
    const ctx = gsap.context(() => {
      const screens = gsap.utils.toArray('.st__scr', pin.current)
      // El ancho se mide en una pieza fija (no en una pantalla, que puede estar oculta con display none)
      const probe = pin.current.querySelector('.st__probe')
      let cur = 0, w = probe.offsetWidth, last = 0
      const render = (p) => {
        last = p
        // Movimiento continuo: al pasar por el centro solo desacelera (al 40 % de la velocidad), nunca se detiene
        const q = p - 0.6 * Math.sin(2 * Math.PI * p) / (2 * Math.PI)
        screens.forEach((el, i) => {
          const d = i - q, a = Math.abs(d)
          // Fuera de vista: display none (sin capa); solo las ~5 pantallas visibles tienen capa propia
          const show = a <= 2.4
          if (el._on !== show) { el._on = show; el.style.display = show ? '' : 'none' }
          if (!show) return
          const x = d * w * (phone ? 0.96 : 1.02) - Math.sign(d) * Math.max(0, a - 1) * w * 0.14
          const z = -Math.min(a, 2) * w * 0.3
          const r = gsap.utils.clamp(-2, 2, d) * 30
          el.style.transform = `translate(-50%, -50%) translate3d(${x.toFixed(1)}px, 0, ${z.toFixed(1)}px) rotateY(${r.toFixed(2)}deg)`
          el.style.setProperty('--d', Math.min(1, a).toFixed(3))
          const zi = String(10 - Math.round(a * 2))
          if (el.style.zIndex !== zi) el.style.zIndex = zi
        })
        const k = Math.min(N - 1, Math.max(0, Math.round(q)))
        if (k !== cur) { cur = k; setC(k) }
      }
      const s = { p: 0 }
      render(0)
      const tw = gsap.to(s, {
        p: N - 1, ease: 'none', onUpdate: () => { moved.current = performance.now(); pin.current?.classList.add('is-moving'); render(s.p) },
        // El anclaje lo hace el navegador (position: sticky en .st__pin): sin saltos al entrar ni al salir
        scrollTrigger: { trigger: outer.current, start: 'top top', end: 'bottom bottom', scrub: phone ? 0.3 : true, invalidateOnRefresh: true, onRefresh: () => render(s.p) },
      })
      trig.current = tw.scrollTrigger

      // Ancho de pantalla y escala del sitio (1440×810) medidos solo al cambiar el tamaño, no en cada frame
      ro = new ResizeObserver(() => {
        w = probe.offsetWidth
        pin.current?.style.setProperty('--s', (w / FW).toFixed(5))
        render(last)
      })
      ro.observe(probe)

      // Entrada: el estudio sube como una página sobre la sección anterior, que se aleja y oscurece
      const prev = outer.current.closest('section')?.previousElementSibling
      const tl = gsap.timeline({ scrollTrigger: { trigger: outer.current, start: 'top bottom', end: 'top top', scrub: true } })
      // (se oscurece con una capa encima, no con filter: así no se repinta la sección en cada frame)
      if (prev) {
        prev.classList.add('st-under')
        tl.fromTo(prev, { scale: 1, '--st-dark': 0 }, { scale: 0.92, '--st-dark': 0.72, transformOrigin: '50% 100%', ease: 'none' }, 0)
      }
      tl.fromTo('.st__rise', { yPercent: 22 }, { yPercent: 0, ease: 'none' }, 0)
    }, outer)
    // Si cambia el alto de lo de arriba (imágenes, fuentes, el núcleo 3D), recalcula dónde empieza el anclaje
    let rt = 0, h = document.body.offsetHeight
    const bodyRO = new ResizeObserver(() => {
      const nh = document.body.offsetHeight
      if (Math.abs(nh - h) < 2) return
      h = nh; clearTimeout(rt); rt = setTimeout(() => ScrollTrigger.refresh(), 250)
    })
    bodyRO.observe(document.body)
    const prevEl = outer.current.closest('section')?.previousElementSibling
    return () => { ro?.disconnect(); bodyRO.disconnect(); clearTimeout(rt); trig.current = null; ctx.revert(); prevEl?.classList.remove('st-under') }
  }, [phone])

  // Ir a un proyecto con los botones ‹ › (teclado): lleva el scroll al punto donde está al centro
  const goTo = (k) => {
    const t = trig.current
    if (!t) return
    k = Math.max(0, Math.min(N - 1, k))
    scrollToTarget(t.start + (t.end - t.start) * (k / (N - 1)) + 1)
  }

  const p = LIST[c]
  return (
    <div className="st__outer" ref={outer} style={{ '--largo': (N - 1) * (phone ? 0.55 : 0.7) }}>
      <div className="st__pin" ref={pin}>
        <svg className="st__arc" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100 C 16 34 30 0 50 0 C 70 0 84 34 100 100 Z" /></svg>
        <div className="st__stage">
          <div className="st__glow" aria-hidden="true" />
          <div className="st__floor" aria-hidden="true" />
          <Head c={c} />
          <div className="st__rise">
            <div className="st__reel" aria-hidden="true">
              <i className="st__probe" />
              {LIST.map((x, i) => <Screen key={x.id} p={x} i={i} img={img} live={live.has(i)} loaded={!!loaded[i]} onLoaded={onLoaded} />)}
            </div>
            <Tabs c={c} onPick={goTo} />
            <div className={`st__info ${FICHA[c % 3]}`}>
              <div className="st__meta" aria-live="polite">
                {LIST.map((x, i) => (
                  <div key={x.id} className="st__txt" data-on={i === c ? '1' : '0'} aria-hidden={i !== c}>
                    <span className="st__kind">{cat(x.category)} · {x.year}</span>
                    <h3 className="st__title">{x.title}</h3>
                    <p className="st__line">{oneLine(x.description)}</p>
                  </div>
                ))}
              </div>
              <div className="st__btns">
                <Buttons p={p} onDemo={onDemo} onCase={onCase} />
                <span className="st__nav">
                  <button type="button" className="st__arw" onClick={() => goTo(c - 1)} disabled={c === 0} aria-label="Proyecto anterior"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg></button>
                  <button type="button" className="st__arw" onClick={() => goTo(c + 1)} disabled={c === N - 1} aria-label="Proyecto siguiente"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg></button>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// Con "reducir movimiento": lista fija de todos los proyectos, sin carrete ni scroll anclado
function StaticList({ onDemo, onCase }) {
  return (
    <div className="st__static">
      <Head c={0} />
      <ul className="st__grid">
        {LIST.map((p) => (
          <li key={p.id} className="st__card">
            <img src={shot(p)} alt={`Pantalla de ${p.title}`} loading="lazy" decoding="async" />
            <span className="st__kind">{cat(p.category)} · {p.year}</span>
            <h3 className="st__title">{p.title}</h3>
            <p className="st__line">{oneLine(p.description)}</p>
            <div className="st__btns"><Buttons p={p} onDemo={onDemo} onCase={onCase} /></div>
          </li>
        ))}
      </ul>
    </div>
  )
}

// Demo a casi pantalla completa, totalmente interactiva. Se cierra con la X, clic afuera o Escape.
function DemoOverlay({ p, onClose }) {
  const x = useRef(null)
  const [ok, setOk] = useState(false)
  useEffect(() => {
    const from = document.activeElement
    x.current?.focus({ preventScroll: true })
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const k = (e) => { if (e.key === 'Escape') onClose() }
    addEventListener('keydown', k)
    return () => { removeEventListener('keydown', k); document.body.style.overflow = prevOverflow; if (from?.isConnected) from.focus({ preventScroll: true }) }
  }, [onClose])
  const url = demoUrl(p)
  // Escape también cierra cuando el foco está dentro de la demo (solo se puede en las del propio sitio)
  const onLoad = (e) => {
    setOk(true)
    try { e.currentTarget.contentWindow.addEventListener('keydown', (k) => { if (k.key === 'Escape') onClose() }) } catch { /* demo de otro dominio */ }
  }
  return (
    <motion.div className="st-ov" role="dialog" aria-modal="true" aria-label={`Demo de ${p.title}`} onClick={(e) => e.target === e.currentTarget && onClose()}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
      <motion.div className="st-ov__box" initial={{ y: 30, scale: 0.97 }} animate={{ y: 0, scale: 1 }} exit={{ y: 20, scale: 0.98 }} transition={{ duration: 0.5, ease }}>
        <div className="st-ov__bar">
          <span className="st__lbl st__lbl--live"><i />{p.title}</span>
          <span className="st-ov__acts">
            <a className="st__btn" href={url} target="_blank" rel="noopener noreferrer">Abrir sitio <span aria-hidden="true">↗</span></a>
            <button type="button" className="st-ov__x" ref={x} onClick={onClose} aria-label="Cerrar demo">✕</button>
          </span>
        </div>
        <div className="st-ov__view">
          <img src={shot(p)} alt="" aria-hidden="true" className={ok ? 'is-out' : ''} />
          <iframe src={url} title={`Demo interactiva de ${p.title}`} sandbox={sandbox(p)} onLoad={onLoad} className={ok ? 'is-in' : ''} />
        </div>
      </motion.div>
    </motion.div>
  )
}

export default function Projects() {
  const reduced = useMedia('(prefers-reduced-motion: reduce)')
  const phone = useMedia('(max-width: 759px), (pointer: coarse)')
  const [open, setOpen] = useState(null)
  const [demo, setDemo] = useState(null)
  const close = useRef(() => setDemo(null)).current
  // El proyecto destacado abre aquí su demo o su caso
  useEffect(() => {
    const on = (e) => {
      const p = LIST.find((x) => x.id === e.detail.id)
      if (p) (e.detail.type === 'demo' ? setDemo : setOpen)(p)
    }
    addEventListener('proyecto:abrir', on)
    return () => removeEventListener('proyecto:abrir', on)
  }, [])
  return (
    <section id="estudio" className="st" data-tone="dark" data-wa="0">
      {reduced
        ? <StaticList onDemo={setDemo} onCase={setOpen} />
        : <Reel key={phone ? 'm' : 'd'} phone={phone} onDemo={setDemo} onCase={setOpen} />}
      {createPortal(
        <>
          <AnimatePresence>{demo && <DemoOverlay key={demo.id} p={demo} onClose={close} />}</AnimatePresence>
          <AnimatePresence>{open && <Detail project={open} list={LIST} onPick={setOpen} onClose={() => setOpen(null)} />}</AnimatePresence>
        </>,
        document.body,
      )}
    </section>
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
          <span className="kick">{cat(p.category)}</span>
          <Reveal key={p.id} className="detail__t" step={14}>{p.title}</Reveal>
          <p className="detail__lead">{p.description}</p>
          {p.client && <p className="detail__client"><i />{p.client}</p>}
          {p.story && (
            <div className="detail__story">
              <div><span>El problema</span><p>{p.story.problema}</p></div>
              <div><span>Decisión técnica</span><p>{p.story.decision}</p></div>
              <div><span>Resultado</span><p>{p.story.resultado}</p></div>
            </div>
          )}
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
