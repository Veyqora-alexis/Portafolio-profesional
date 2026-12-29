// Desplazamiento suave único del sitio (Lenis) sincronizado con GSAP ScrollTrigger.
// Una sola instancia: se crea al montar App y la usan las secciones que la necesitan.
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

let lenis = null
export const getLenis = () => lenis

// Ventanas y menús con scroll propio: Lenis no toca la rueda dentro de ellos
const OWN_SCROLL = '.detail, .st-ov, .mw, .mm, [role="dialog"]'

export function startSmooth() {
  if (lenis || matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {}
  lenis = new Lenis({ lerp: 0.11, prevent: (node) => !!node.matches?.(OWN_SCROLL) })
  lenis.on('scroll', ScrollTrigger.update)
  const html = document.documentElement
  const tick = (time) => {
    // Pausa mientras el mundo 3D, un caso o una demo tapan la página (bloquean el scroll del body)
    const lock = html.classList.contains('world-on') || document.body.style.overflow === 'hidden'
    if (lock !== lenis.isStopped) { if (lock) lenis.stop(); else lenis.start() }
    lenis.raf(time * 1000)
  }
  gsap.ticker.add(tick)
  gsap.ticker.lagSmoothing(0)
  // Al recargar, el sitio siempre abre arriba en Inicio: ni el navegador, ni ScrollTrigger
  // ni Lenis recuerdan la posición anterior
  ScrollTrigger.clearScrollMemory('manual')
  const toTop = () => { lenis?.scrollTo(0, { immediate: true, force: true }); window.scrollTo(0, 0) }
  toTop()
  const onLoad = () => { toTop(); ScrollTrigger.refresh() }
  if (document.readyState === 'complete') requestAnimationFrame(onLoad); else window.addEventListener('load', onLoad, { once: true })
  window.addEventListener('beforeunload', toTop)
  return () => { gsap.ticker.remove(tick); window.removeEventListener('beforeunload', toTop); lenis?.destroy(); lenis = null }
}

// Ir a una sección o a una posición: con Lenis si está activo, si no con el scroll nativo
export function scrollToTarget(target) {
  if (lenis) { lenis.scrollTo(target, { duration: 1.1 }); return }
  if (typeof target === 'number') scrollTo({ top: target, behavior: 'smooth' })
  else target?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}
