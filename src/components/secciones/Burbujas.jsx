import { useEffect, useLayoutEffect, useRef } from 'react'
import { useInView, useReducedMotion } from 'framer-motion'

// Gráfico de burbujas con física: el área de cada una es el número de proyectos.
// Caen, chocan entre ellas y se pueden arrastrar o lanzar.
const G = 2200, PASO = 1 / 120
const limitar = (v, a, b) => Math.min(b, Math.max(a, v))

export default function Burbujas({ datos, sel, alElegir, colorDe }) {
  const caja = useRef(null)
  const m = useRef({ cuerpos: new Map(), id: 0, W: 0, H: 0, mano: null, quieto: 0, visto: false })
  const visible = useInView(caja, { amount: 0.25 })
  const sinMov = useReducedMotion()
  const api = useRef({})

  // Radio según el espacio: las burbujas llenan algo más de la mitad de la caja
  const medir = () => {
    const s = m.current, el = caja.current
    s.W = el.clientWidth; s.H = el.clientHeight
    const total = datos.reduce((a, d) => a + d.n, 0), max = datos[0].n
    const k = Math.min(Math.sqrt((s.W * s.H * 0.56) / (Math.PI * total)), (s.H * 0.47) / Math.sqrt(max), (s.W * 0.24) / Math.sqrt(max))
    datos.forEach((d) => { const c = s.cuerpos.get(d.t); if (c) c.R = k * Math.sqrt(d.n) })
  }
  const pintar = () => {
    m.current.cuerpos.forEach((c) => {
      if (c.pr !== c.r) { c.el.style.width = c.el.style.height = `${c.r * 2}px`; c.el.style.fontSize = `${Math.min(c.r * 0.36, (c.r * 1.62) / (c.largo * 0.56))}px`; c.pr = c.r }
      c.el.style.transform = `translate3d(${c.x - c.r}px, ${c.y - c.r}px, 0) rotate(${limitar(c.vx * 0.02, -14, 14)}deg)`
    })
  }
  const paso = (dt) => {
    const s = m.current, L = [...s.cuerpos.values()]
    let max = 0
    L.forEach((c) => {
      if (Math.abs(c.R - c.r) > 0.2) { c.r += (c.R - c.r) * 0.06; max = 99 } else c.r = c.R
      if (s.mano?.c === c) { c.vx = limitar((s.mano.x - c.x) * 22, -2600, 2600); c.vy = limitar((s.mano.y - c.y) * 22, -2600, 2600); max = 99 } else c.vy += G * dt
      c.vx *= 0.997; c.vy *= 0.999
      c.x += c.vx * dt; c.y += c.vy * dt
    })
    for (let v = 0; v < 3; v++) {
      for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
        const a = L[i], b = L[j]
        const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.01, choque = a.r + b.r + 2 - d
        if (choque <= 0) continue
        const nx = dx / d, ny = dy / d, ma = a.r * a.r, mb = b.r * b.r, h = s.mano?.movio && s.mano.c
        // La que llevas en la mano empuja a las demás, no al revés
        const fa = h === a ? 0.04 : h === b ? 0.96 : mb / (ma + mb), fb = 1 - fa
        a.x -= nx * choque * fa * 0.6; a.y -= ny * choque * fa * 0.6; b.x += nx * choque * fb * 0.6; b.y += ny * choque * fb * 0.6
        const rel = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny
        if (rel < 0) { const imp = -(1 + (rel < -160 ? 0.42 : 0)) * rel; a.vx -= nx * imp * fa; a.vy -= ny * imp * fa; b.vx += nx * imp * fb; b.vy += ny * imp * fb }
      }
      L.forEach((c) => {
        if (c.x < c.r) { c.x = c.r; if (c.vx < 0) c.vx *= -0.45 }
        if (c.x > s.W - c.r) { c.x = s.W - c.r; if (c.vx > 0) c.vx *= -0.45 }
        if (c.y > s.H - c.r) { c.y = s.H - c.r; if (c.vy > 0) c.vy = c.vy > 160 ? -c.vy * 0.42 : 0; c.vx *= 0.99 }
      })
    }
    L.forEach((c) => { max = Math.max(max, Math.hypot(c.vx, c.vy)) })
    s.quieto = max < 26 ? s.quieto + dt : 0
  }
  const andar = () => {
    const s = m.current
    s.quieto = 0
    if (sinMov) { for (let i = 0; i < 1400; i++) paso(PASO); s.cuerpos.forEach((c) => { c.vx = 0 }); pintar(); return }
    if (s.id) return
    let antes = performance.now(), resto = 0
    const ciclo = (t) => {
      resto += Math.min(0.04, (t - antes) / 1000); antes = t
      while (resto >= PASO) { paso(PASO); resto -= PASO }
      if (s.quieto > 0.4) { s.cuerpos.forEach((c) => { c.vx = c.vy = 0 }); pintar(); s.id = 0; return }
      pintar(); s.id = requestAnimationFrame(ciclo)
    }
    s.id = requestAnimationFrame(ciclo)
  }
  api.current = { medir, andar, pintar }

  // Al cambiar el filtro: las nuevas caen y las que se quedan dan un salto
  useLayoutEffect(() => {
    const s = m.current, vivos = new Set(datos.map((d) => d.t))
    ;[...s.cuerpos.keys()].forEach((t) => { if (!vivos.has(t)) s.cuerpos.delete(t) })
    const nuevos = []
    datos.forEach((d) => {
      const el = caja.current.querySelector(`[data-t="${CSS.escape(d.t)}"]`), c = s.cuerpos.get(d.t)
      const largo = Math.max(3, ...d.t.split(' ').map((p) => p.length))
      if (c) { c.el = el; c.vy = -500 - Math.random() * 300; c.vx += (Math.random() - 0.5) * 500 }
      else { const n = { el, largo, x: 0, y: 0, vx: 0, vy: 0, r: 0, R: 0 }; s.cuerpos.set(d.t, n); nuevos.push(n) }
    })
    medir()
    nuevos.forEach((c, i) => { c.r = c.R; soltar(c, i, nuevos.length) })
    pintar()
    if (s.visto) andar()
  }, [datos]) // eslint-disable-line react-hooks/exhaustive-deps

  function soltar(c, i, n) {
    const s = m.current
    c.x = limitar(s.W * ((((i * 0.618) % 1) * 0.86) + 0.07), c.r, s.W - c.r)
    c.y = -c.r - s.H * 0.5 - i * (s.H * 0.32)
    c.vx = (Math.random() - 0.5) * 260; c.vy = 300
  }

  useEffect(() => {
    const s = m.current
    if (visible && !s.visto) { s.visto = true; api.current.andar() }
  }, [visible])

  useEffect(() => {
    const s = m.current
    const ro = new ResizeObserver(() => { if (caja.current.clientWidth !== s.W || caja.current.clientHeight !== s.H) { api.current.medir(); if (s.visto) api.current.andar() } })
    ro.observe(caja.current)
    return () => { ro.disconnect(); cancelAnimationFrame(s.id); s.id = 0 }
  }, [])

  const punto = (e) => { const b = caja.current.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top } }
  const coger = (e, t) => {
    if (e.button) return
    const c = m.current.cuerpos.get(t)
    e.currentTarget.setPointerCapture(e.pointerId)
    m.current.mano = { c, x: c.x, y: c.y, ini: punto(e), dx: 0, movio: false }
  }
  const mover = (e) => {
    const h = m.current.mano
    if (!h) return
    const p = punto(e)
    if (!h.movio && Math.hypot(p.x - h.ini.x, p.y - h.ini.y) < 6) return
    if (!h.movio) { h.movio = true; h.dx = h.c.x - h.ini.x; h.dy = h.c.y - h.ini.y }
    h.x = p.x + h.dx; h.y = p.y + h.dy
    if (!sinMov) andar(); else { h.c.x = h.x; h.c.y = h.y; pintar() }
  }
  const soltarMano = () => { if (m.current.mano) { m.current.mano = null; if (!sinMov) andar() } }
  const brinco = (e, t) => {
    const c = m.current.cuerpos.get(t)
    if (e.pointerType !== 'mouse' || sinMov || m.current.mano || !m.current.visto || m.current.id) return
    c.vy = -330; andar()
  }

  return (
    <div className="bu" ref={caja} role="group" aria-label="Tecnologías por número de proyectos">
      {datos.map((d) => (
        <button key={d.t} data-t={d.t} type="button" className="bu__b" aria-pressed={sel === d.t} style={{ '--c': colorDe(d) }}
          onPointerDown={(e) => coger(e, d.t)} onPointerMove={mover} onPointerUp={soltarMano} onPointerCancel={soltarMano}
          onPointerEnter={(e) => brinco(e, d.t)} onClick={() => alElegir(d.t)}>
          <span className="bu__t">{d.t}</span> <b>{d.n}</b><span className="sr"> {d.n === 1 ? 'proyecto' : 'proyectos'}</span>
        </button>
      ))}
    </div>
  )
}
