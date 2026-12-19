import { useCallback, useEffect, useState } from 'react'
import { MotionConfig } from 'framer-motion'
import Mundo from './mundo/Mundo'
import Loader from './components/ui/Loader'
import { Header, Bar } from './components/secciones/Header'
import Hero from './components/secciones/Hero'
import { Manifesto, Heat } from './components/secciones/Manifesto'
import Projects from './components/secciones/Projects'
import Certs from './components/secciones/Certs'
import { Origin, Cycle } from './components/secciones/About'
import Skills from './components/secciones/Skills'
import Contact from './components/secciones/Contact'
import Footer from './components/secciones/Footer'

export default function App() {
  // Portada: el mini mundo. Cada objeto del cuarto lleva a su sección del portafolio.
  const [world, setWorld] = useState(true)
  const [leaving, setLeaving] = useState(false)
  const [entered, setEntered] = useState(false)
  // Splash de entrada con el logo (se muestra una vez al cargar)
  const [splash, setSplash] = useState(true)
  const endSplash = useCallback(() => setSplash(false), [])

  const enter = useCallback((id) => {
    setLeaving(true)
    setEntered(true)
    // Se ubica la sección por debajo del mundo mientras este se desvanece
    document.body.style.overflow = ''
    const el = document.getElementById(id)
    if (id === 'inicio' || !el) window.scrollTo({ top: 0, behavior: 'instant' })
    else el.scrollIntoView({ behavior: 'instant', block: 'start' })
    setTimeout(() => { setWorld(false); setLeaving(false) }, 750)
  }, [])
  const backToWorld = useCallback(() => setWorld(true), [])

  useEffect(() => {
    document.body.style.overflow = world && !leaving ? 'hidden' : ''
  }, [world, leaving])
  useEffect(() => {
    document.documentElement.classList.toggle('is-open', entered)
  }, [entered])
  // Mientras el mini mundo tapa la pantalla, el portafolio de abajo no se pinta (ahorra trabajo en celulares)
  useEffect(() => {
    document.documentElement.classList.toggle('world-on', world && !leaving)
  }, [world, leaving])

  return (
    <MotionConfig reducedMotion="user">
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
        <defs>
          <filter id="hblur" x="-30%" y="0" width="160%" height="100%"><feGaussianBlur stdDeviation="26 0" /></filter>
          <linearGradient id="ig-grad" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FEDA75" /><stop offset="30%" stopColor="#FA7E1E" /><stop offset="55%" stopColor="#D62976" /><stop offset="80%" stopColor="#962FBF" /><stop offset="100%" stopColor="#4F5BD5" />
          </linearGradient>
        </defs>
      </svg>
      {splash && <Loader onComplete={endSplash} />}
      {world && <Mundo onEnter={enter} leaving={leaving} />}
      <Header onWorld={backToWorld} />
      <main>
        <Hero />
        <Manifesto />
        <Heat />
        <Projects />
        <Origin />
        <Skills />
        <Certs />
        <Cycle />
        <Contact />
      </main>
      <Footer />
      <Bar />
    </MotionConfig>
  )
}
