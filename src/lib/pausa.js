// Las animaciones continuas de una sección (CSS y SVG) solo corren mientras se ve en pantalla.
// Fuera de vista se pausan: el celular no gasta batería ni cuadros en algo que nadie ve.
export function startPausa() {
  const all = document.querySelectorAll('main > section, main > div > section, footer')
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    const off = !e.isIntersecting
    e.target.classList.toggle('en-pausa', off)
    e.target.querySelectorAll('svg').forEach((s) => { if (s.querySelector('animate')) { if (off) s.pauseAnimations(); else s.unpauseAnimations() } })
  }), { rootMargin: '0px' })
  all.forEach((s) => io.observe(s))
  return () => io.disconnect()
}
