import { useEffect, useRef } from 'react'

/*
  Campo de brasas sobre toda la página (inspirado en Iskra).
  Miles de chispas suben con el calor, se apartan del puntero y se avivan cuando
  el cursor se mueve rápido. Canvas 2D con mezcla aditiva; se detiene en pestañas ocultas.
*/
export default function Sparks() {
  const ref = useRef(null)
  useEffect(() => {
    const cv = ref.current, ctx = cv.getContext('2d')
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let W, H, dpr, raf = 0, last = 0
    const mobile = innerWidth < 760
    const N = mobile ? 120 : 260
    const P = []
    const mouse = { x: -999, y: -999, vx: 0, vy: 0 }
    const reset = (p, init) => {
      p.x = Math.random() * W
      p.y = init ? Math.random() * H : H + 10 + Math.random() * 40
      p.vx = (Math.random() - 0.5) * 12
      p.vy = -(14 + Math.random() * 38)
      p.life = 0; p.max = 4 + Math.random() * 7
      p.r = 0.5 + Math.random() * 1.5
      p.h = Math.random() < 0.18 ? 1 : 0 // algunas esmeralda, la mayoría menta
      p.ph = Math.random() * 6.28
    }
    const fit = () => {
      dpr = Math.min(devicePixelRatio || 1, 1.5); W = innerWidth; H = innerHeight
      cv.width = W * dpr; cv.height = H * dpr
    }
    fit()
    for (let i = 0; i < N; i++) { const p = {}; reset(p, true); P.push(p) }
    const onMove = (e) => {
      mouse.vx = e.clientX - mouse.x; mouse.vy = e.clientY - mouse.y
      mouse.x = e.clientX; mouse.y = e.clientY
      // el movimiento rápido aviva chispas nuevas en el puntero
      const sp = Math.hypot(mouse.vx, mouse.vy)
      if (sp > 18) for (let k = 0; k < 2; k++) {
        const p = P[(Math.random() * N) | 0]
        reset(p, false); p.x = mouse.x; p.y = mouse.y
        p.vx = mouse.vx * 1.2 + (Math.random() - 0.5) * 40; p.vy = mouse.vy * 1.2 - 30; p.max = 1.2 + Math.random()
      }
    }
    addEventListener('pointermove', onMove, { passive: true })
    addEventListener('resize', fit)
    const tick = (t) => {
      raf = requestAnimationFrame(tick)
      const dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016; last = t
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, W, H)
      ctx.globalCompositeOperation = 'lighter'
      for (const p of P) {
        p.life += dt
        const dx = p.x - mouse.x, dy = p.y - mouse.y, d2 = dx * dx + dy * dy
        if (d2 < 14000) { const f = (1 - d2 / 14000) * 260; const d = Math.sqrt(d2) || 1; p.vx += (dx / d) * f * dt; p.vy += (dy / d) * f * dt }
        p.vx += Math.sin(t * 0.0012 + p.ph) * 6 * dt
        p.vy -= 8 * dt
        p.vx *= 0.985; p.vy *= 0.992
        p.x += p.vx * dt; p.y += p.vy * dt
        if (p.life > p.max || p.y < -20 || p.x < -20 || p.x > W + 20) { reset(p, false); continue }
        const k = p.life / p.max, a = Math.sin(Math.PI * Math.min(1, k)) * (0.5 + 0.5 * Math.sin(t * 0.02 + p.ph))
        ctx.fillStyle = p.h ? `rgba(255,255,255,${a * 0.8})` : `rgba(${215 + (p.r * 20) | 0},${215 + (p.r * 20) | 0},${215 + (p.r * 20) | 0},${a})`
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill()
        if (p.r > 1.4) { ctx.fillStyle = `rgba(255,255,255,${a * 0.07})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 3.2, 0, 6.283); ctx.fill() }
      }
    }
    raf = requestAnimationFrame(tick)
    const onVis = () => { if (document.hidden) { cancelAnimationFrame(raf); raf = 0 } else if (!raf) { last = 0; raf = requestAnimationFrame(tick) } }
    document.addEventListener('visibilitychange', onVis)
    return () => { cancelAnimationFrame(raf); removeEventListener('pointermove', onMove); removeEventListener('resize', fit); document.removeEventListener('visibilitychange', onVis) }
  }, [])
  return <canvas ref={ref} className="sparks" aria-hidden="true" />
}
