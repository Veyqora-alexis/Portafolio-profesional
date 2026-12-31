import { useMemo, useRef, useState } from 'react'
import Burbujas from './Burbujas'
import { projects } from '../../data'
import { useReveal } from '../../hooks/useScroll'
import Titulo from '../ui/Titulo'

// pseudo-aleatorio estable para dispersar las palabras
const rnd = (i, s) => { const x = Math.sin(i * 12.9898 + s * 78.233) * 43758.5453; return x - Math.floor(x) }
const L1 = ['Hago']
const L2 = ['software']
const L3 = ['que', 'se', 'nota.']

function Words({ list, base }) {
  return list.map((w, i) => {
    const k = base + i
    return (
      <span key={w} className="mf__w" style={{ '--dx': (rnd(k, 1) - 0.5) * 900, '--dy': (rnd(k, 2) - 0.5) * 500, '--r': (rnd(k, 3) - 0.5) * 50, '--o': (k * 0.07).toFixed(2) }}>{w}</span>
    )
  })
}

// Lo que hago, en tres carpetas. Cada una guarda un proyecto real y abre su caso
const CARPETAS = [
  { t: 'Páginas y apps', d: 'Sitios y aplicaciones rápidas, que también se ven bien en el celular.', con: 'React, TypeScript, Astro', id: 14, tono: 'verde' },
  { t: 'APIs y sistemas', d: 'La lógica, los usuarios y la base de datos que hacen funcionar un negocio.', con: 'Java, Spring Boot, Node.js, MySQL', id: 5, tono: 'crema' },
  { t: 'Datos', d: 'Análisis que muestran qué se vende, dónde y cuándo.', con: 'Python, Pandas, SQL', id: 6, tono: 'rojo' },
]
const abrir = (id) => dispatchEvent(new CustomEvent('proyecto:abrir', { detail: { id, type: 'case' } }))

export function Manifesto() {
  const ref = useRef(null)
  useReveal(ref, 0.15)
  return (
    <section id="manifiesto" className="mf" ref={ref} data-tone="dark">
      <div className="mf__izq">
        <p className="ti__k"><b>Qué hago</b></p>
        <h2 className="mf__t" aria-label="Hago software que se nota.">
          <span className="mf__l mf__l--1" aria-hidden="true"><Words list={L1} base={0} /></span>
          <span className="mf__l mf__l--2" aria-hidden="true"><Words list={L2} base={1} /></span>
          <span className="mf__l mf__l--3" aria-hidden="true"><Words list={L3} base={2} /></span>
        </h2>
        <p className="mf__body">Soy Bryan Ramos, desarrollador full stack en Lima. Hago la parte que se ve y la que no: la pantalla, la API y la base de datos.</p>
        <p className="mf__body mf__busco">Busco empleo presencial, híbrido o remoto. También tomo proyectos freelance con Veyqora, el estudio que fundé.</p>
      </div>
      <ul className="mf__carpetas">
        {CARPETAS.map((c) => {
          const p = projects.find((x) => x.id === c.id)
          return (
            <li key={c.id} className={`ca ca--${c.tono}`}>
              <img className="ca__hoja" src={`proyectos/reel/p${c.id}.webp`} alt="" width="1280" height="720" loading="lazy" decoding="async" />
              <div className="ca__frente">
                <h3 className="ca__t">{c.t}</h3>
                <p className="ca__d">{c.d}</p>
                <p className="ca__con" translate="no">{c.con}</p>
                <button type="button" className="ca__ver" onClick={() => abrir(c.id)}>Ver {p.short}</button>
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

// Estadísticas: todo se cuenta desde `projects` de data.js, no hay números escritos a mano
const TIPOS = { 'BACKEND-API': 'Backend', FRONTEND: 'Front-end', 'FULL STACK': 'Full stack', 'MÓVIL': 'Móvil', 'DATA SCIENCE': 'Datos', DEVOPS: 'DevOps' }
const POR_TIPO = [{ k: null, nombre: 'Todos', n: projects.length }, ...Object.entries(TIPOS)
  .map(([k, nombre]) => ({ k, nombre, n: projects.filter((p) => p.category === k).length }))
  .filter((f) => f.n).sort((a, b) => b.n - a.n)]
// Patrones de diseño y similares no son tecnologías: no entran en el conteo
const FUERA = ['Adapter', 'Proxy', 'Observer', 'Strategy', 'Canvas 2D']
const contar = (lista) => {
  const m = new Map()
  lista.forEach((p) => p.tech.forEach((t) => { if (!FUERA.includes(t)) m.set(t, [...(m.get(t) || []), p]) }))
  return [...m].map(([t, ps]) => ({ t, ps, n: ps.length }))
}
const TODAS = contar(projects)
const GLOBAL = new Map(TODAS.map((x) => [x.t, x.n]))
const orden = (l) => l.sort((a, b) => b.n - a.n || GLOBAL.get(b.t) - GLOBAL.get(a.t)).slice(0, 10)
const LIDER = orden([...TODAS])[0]
const COLOR = { 'BACKEND-API': 'back', FRONTEND: 'front', 'FULL STACK': 'full', 'MÓVIL': 'movil', 'DATA SCIENCE': 'datos', DEVOPS: 'devops' }
const color = (p) => `var(--t-${COLOR[p.category]})`
const ORDEN = POR_TIPO.map((t) => t.k)
const porColor = (ps) => [...ps].sort((a, b) => ORDEN.indexOf(a.category) - ORDEN.indexOf(b.category))
// Cada burbuja lleva el color del tipo donde más se usa
const colorDe = (d) => color(porColor(d.ps).reduce((m, p, _, l) => (l.filter((x) => x.category === p.category).length > l.filter((x) => x.category === m.category).length ? p : m)))

export function Heat() {
  const [tipo, setTipo] = useState(null)
  const [sel, setSel] = useState(LIDER.t)
  const datos = useMemo(() => orden(contar(tipo ? projects.filter((p) => p.category === tipo) : projects)).filter((d) => tipo || d.n > 1), [tipo])
  const act = datos.find((d) => d.t === sel) || datos[0]
  return (
    <section className="heat" data-tone="ember">
      <Titulo k="En cifras" lead="Mientras más grande la burbuja, en más proyectos la usé. Arrástralas.">
        {LIDER.t} está en {LIDER.n} de mis {projects.length} proyectos
      </Titulo>
      <div className="es">
        <div className="es__tipos" role="group" aria-label="Filtrar por tipo de proyecto">
          {POR_TIPO.map((f) => (
            <button type="button" key={f.nombre} aria-pressed={tipo === f.k} style={{ '--c': f.k ? `var(--t-${COLOR[f.k]})` : '#f6f2ec' }} onClick={() => setTipo(f.k)}>{f.nombre} <b>{f.n}</b></button>
          ))}
        </div>
        <p className="es__det" aria-live="polite"><b>{act.t}:</b> {porColor(act.ps).map((p) => <button type="button" key={p.id} onClick={() => abrir(p.id)}>{p.short}</button>)}</p>
      </div>
      <Burbujas datos={datos} sel={act.t} alElegir={setSel} colorDe={colorDe} />
    </section>
  )
}
