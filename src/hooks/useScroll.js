import { useEffect, useState } from 'react'

// Sección alta con escenario fijo (sticky) dividida en `steps` pasos. Escribe el avance 0..1 (--p) solo en
// `out` y devuelve el paso actual: React vuelve a dibujar únicamente cuando cambia de paso.
export function usePinned(ref, steps, out) {
  const [p, setP] = useState(0)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    let raf = 0, lastQ = -1, lastV = ''
    const read = () => {
      raf = 0
      const r = el.getBoundingClientRect()
      const span = Math.max(1, r.height - innerHeight)
      const v = Math.min(1, Math.max(0, -r.top / span))
      const t = v.toFixed(3)
      if (t !== lastV) { lastV = t; out.current?.style.setProperty('--p', t) }
      const q = Math.min(steps - 1, Math.floor(v * steps * 0.999))
      if (q !== lastQ) { lastQ = q; setP(q) }
    }
    const on = () => { if (!raf) raf = requestAnimationFrame(read) }
    read()
    addEventListener('scroll', on, { passive: true })
    addEventListener('resize', on)
    return () => { cancelAnimationFrame(raf); removeEventListener('scroll', on); removeEventListener('resize', on) }
  }, [ref, steps, out])
  return p
}

// Progreso de entrada de un bloque normal: 0 cuando su borde superior toca el fondo
// de la pantalla, 1 cuando llega al `end` (fracción de la altura de pantalla).
export function useReveal(ref, end = 0.35) {
  useEffect(() => {
    const el = ref.current
    if (!el) return
    let raf = 0, last = ''
    const read = () => {
      raf = 0
      const r = el.getBoundingClientRect()
      const v = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight * (1 - end))))
      const t = v.toFixed(3)
      if (t !== last) { last = t; el.style.setProperty('--k', t) }
    }
    const on = () => { if (!raf) raf = requestAnimationFrame(read) }
    read()
    addEventListener('scroll', on, { passive: true })
    addEventListener('resize', on)
    return () => { cancelAnimationFrame(raf); removeEventListener('scroll', on); removeEventListener('resize', on) }
  }, [ref, end])
}

export function useMedia(q) {
  const [m, setM] = useState(() => typeof window !== 'undefined' && matchMedia(q).matches)
  useEffect(() => {
    const mq = matchMedia(q)
    const on = () => setM(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [q])
  return m
}

// true (para siempre) cuando el bloque está a menos de `vh` % de pantalla: sirve para descargar imágenes a tiempo
export function useNear(ref, vh = 200) {
  const [near, setNear] = useState(false)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect() } }, { rootMargin: `${vh}% 0px` })
    io.observe(ref.current)
    return () => io.disconnect()
  }, [ref, vh])
  return near
}
