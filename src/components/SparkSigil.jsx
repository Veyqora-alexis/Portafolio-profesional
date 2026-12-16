import { useEffect, useRef } from 'react'

/*
  Sigilo de chispas sobre el retrato: miles de brasas forman una estrella de cuatro
  puntas con rayos diagonales, un anillo y destellos sueltos. Al abrirse la página
  vuelan desde todas partes hasta su sitio; el puntero las aparta y las aviva.
  Canvas 2D con mezcla aditiva; se pausa fuera de pantalla y en pestañas ocultas.
*/

// Formas en coordenadas normalizadas (-0.5..0.5, centro = 0,0)
// lente: [x1, y1, x2, y2, semiancho, peso]
const LENSES = [
  [-0.49, 0, -0.02, 0, 0.04, 1.7], [0.02, 0, 0.49, 0, 0.04, 1.7],     // brazos horizontales (lentes)
  [0, -0.28, 0, -0.02, 0.032, 0.85], [0, 0.02, 0, 0.26, 0.032, 0.8],     // brazos verticales
  [0.13, -0.105, 0.235, -0.187, 0.009, 0.14], [-0.13, -0.105, -0.235, -0.187, 0.009, 0.14], // rayos diagonales
  [0.13, 0.105, 0.235, 0.187, 0.009, 0.14], [-0.13, 0.105, -0.235, 0.187, 0.009, 0.14],
]
const RING = { r: 0.12, w: 0.005, weight: 0.5 }
const DIAMONDS = [[0.33, -0.083, 0.022], [-0.34, 0.083, 0.02]]

function sample(n) {
  const pts = []
  const totalW = LENSES.reduce((s, l) => s + l[5], 0) + RING.weight + DIAMONDS.length * 0.08
  const push = (x, y) => pts.push(x, y)
  for (const [x1, y1, x2, y2, w, wt] of LENSES) {
    const c = Math.round((n * wt) / totalW)
    const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L
    for (let i = 0; i < c; i++) {
      const t = Math.random()
      const hw = w * Math.pow(Math.sin(Math.PI * t), 0.9)
      // densidad mayor en el eje central
      const o = (Math.random() * 2 - 1) * Math.sqrt(Math.random()) * hw
      push(x1 + dx * t + nx * o, y1 + dy * t + ny * o)
    }
  }
  const cr = Math.round((n * RING.weight) / totalW)
  for (let i = 0; i < cr; i++) {
    const a = Math.random() * Math.PI * 2
    const r = RING.r + (Math.random() - 0.5) * RING.w * 2
    push(Math.cos(a) * r, Math.sin(a) * r * 1.08)
  }
  for (const [cx, cy, s] of DIAMONDS) {
    const c = Math.round((n * 0.08) / totalW)
    for (let i = 0; i < c; i++) {
      // rombo alargado en vertical
      const u = Math.random() - 0.5, v = Math.random() - 0.5
      if (Math.abs(u) + Math.abs(v) > 0.5) { i--; continue }
      push(cx + u * s, cy + v * s * 2.2)
    }
  }
  return pts
}

export default function SparkSigil({ className }) {
  const ref = useRef(null)
  useEffect(() => {
    const cv = ref.current, ctx = cv.getContext('2d')
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    const mobile = innerWidth < 760
    const home = sample(mobile ? 3500 : 7000)
    const N = home.length / 2
    const pos = new Float32Array(N * 2), vel = new Float32Array(N * 2), ph = new Float32Array(N), sz = new Float32Array(N), heat = new Float32Array(N)
    for (let i = 0; i < N; i++) {
      // arrancan dispersas y se reúnen al abrirse la página
      const a = Math.random() * Math.PI * 2, r = 0.4 + Math.random() * 0.9
      pos[i * 2] = Math.cos(a) * r; pos[i * 2 + 1] = Math.sin(a) * r
      ph[i] = Math.random() * 6.283
      sz[i] = Math.random() < 0.08 ? 1.9 : 0.8 + Math.random() * 0.7
    }
    let S = 0, dpr = 1, raf = 0, last = 0, visible = true, gathered = 0
    const m = { x: -9, y: -9, on: false }
    const fit = () => {
      const r = cv.getBoundingClientRect()
      S = r.width; dpr = Math.min(devicePixelRatio || 1, 1.5)
      cv.width = S * dpr; cv.height = S * dpr
    }
    fit()
    const onMove = (e) => {
      const r = cv.getBoundingClientRect()
      m.x = (e.clientX - r.left) / r.width - 0.5; m.y = (e.clientY - r.top) / r.height - 0.5; m.on = true
    }
    const onLeave = () => { m.on = false }

    const draw = (t, dt) => {
      ctx.setTransform(dpr * S, 0, 0, dpr * S, dpr * S / 2, dpr * S / 2)
      ctx.clearRect(-0.5, -0.5, 1, 1)
      ctx.globalCompositeOperation = 'lighter'
      const px = 1 / S // un píxel en coordenadas normalizadas
      const open = document.documentElement.classList.contains('is-open')
      if (open) gathered = Math.min(1, gathered + dt * 0.5)
      const k = open ? 2.2 + gathered * 6 : 0 // fuerza del resorte hacia su sitio
      for (let i = 0; i < N; i++) {
        const j = i * 2
        let x = pos[j], y = pos[j + 1], vx = vel[j], vy = vel[j + 1]
        if (!reduce) {
          vx += (home[j] - x) * k * dt; vy += (home[j + 1] - y) * k * dt
          if (m.on) {
            const dx = x - m.x, dy = y - m.y, d2 = dx * dx + dy * dy
            if (d2 < 0.02) {
              const f = (1 - d2 / 0.02) * 1.6, d = Math.sqrt(d2) || 1e-3
              vx += (dx / d) * f * dt; vy += (dy / d) * f * dt
              heat[i] = Math.min(1, heat[i] + dt * 6)
            }
          }
          heat[i] *= 0.96
          vx += Math.sin(t * 0.0013 + ph[i]) * 0.004 * dt
          vy -= 0.002 * dt
          vx *= 0.9; vy *= 0.9
          x += vx * dt * 8; y += vy * dt * 8
          pos[j] = x; pos[j + 1] = y; vel[j] = vx; vel[j + 1] = vy
        } else { x = home[j]; y = home[j + 1] }
        const tw = 0.45 + 0.55 * Math.abs(Math.sin(t * 0.004 + ph[i] * 3))
        const a = tw * 0.8 * (open || reduce ? 0.35 + gathered * 0.65 : 0)
        if (a < 0.02) continue
        const h = heat[i]
        const hot = sz[i] > 1.5
        const r = (hot ? 190 : 40 + (ph[i] * 12) % 90) + h * 150, b = (hot ? 230 : 150 + (ph[i] * 7) % 60) + h * 40
        ctx.fillStyle = `rgba(${Math.min(255, r) | 0},255,${Math.min(255, b) | 0},${a})`
        const s = sz[i] * px * (1 + h * 0.8)
        ctx.fillRect(x - s / 2, y - s / 2, s, s)
        if (sz[i] > 1.5) { ctx.fillStyle = `rgba(40,230,160,${a * 0.18})`; ctx.fillRect(x - s * 1.6, y - s * 1.6, s * 3.2, s * 3.2) }
      }
    }
    const tick = (t) => {
      raf = 0
      if (!visible || document.hidden) return
      const dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016; last = t
      draw(t, dt)
      raf = requestAnimationFrame(tick)
    }
    const start = () => { if (!raf && visible && !document.hidden) { last = 0; raf = requestAnimationFrame(tick) } }
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; start() })
    io.observe(cv)
    const onVis = () => start()
    addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('pointerleave', onLeave)
    document.addEventListener('visibilitychange', onVis)
    addEventListener('resize', fit)
    start()
    return () => {
      cancelAnimationFrame(raf); io.disconnect()
      removeEventListener('pointermove', onMove); document.removeEventListener('pointerleave', onLeave)
      document.removeEventListener('visibilitychange', onVis); removeEventListener('resize', fit)
    }
  }, [])
  return <canvas ref={ref} className={className} aria-hidden="true" />
}
