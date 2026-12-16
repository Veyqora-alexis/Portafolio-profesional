import { useEffect, useState } from 'react'

// Progreso 0..1 de una sección alta con escenario fijo (sticky). Escribe --p en el elemento
// y devuelve el progreso cuantizado a `steps` para no re-renderizar en cada píxel.
export function usePinned(ref, steps = 100) {
  const [p, setP] = useState(0)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    let raf = 0, lastQ = -1
    const read = () => {
      raf = 0
      const r = el.getBoundingClientRect()
      const span = Math.max(1, r.height - innerHeight)
      const v = Math.min(1, Math.max(0, -r.top / span))
      el.style.setProperty('--p', v.toFixed(4))
      const q = Math.round(v * steps) / steps
      if (q !== lastQ) { lastQ = q; setP(q) }
    }
    const on = () => { if (!raf) raf = requestAnimationFrame(read) }
    read()
    addEventListener('scroll', on, { passive: true })
    addEventListener('resize', on)
    return () => { cancelAnimationFrame(raf); removeEventListener('scroll', on); removeEventListener('resize', on) }
  }, [ref, steps])
  return p
}

// Progreso de entrada de un bloque normal: 0 cuando su borde superior toca el fondo
// de la pantalla, 1 cuando llega al `end` (fracción de la altura de pantalla).
export function useReveal(ref, end = 0.35) {
  useEffect(() => {
    const el = ref.current
    if (!el) return
    let raf = 0
    const read = () => {
      raf = 0
      const r = el.getBoundingClientRect()
      const v = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight * (1 - end))))
      el.style.setProperty('--k', v.toFixed(4))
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
