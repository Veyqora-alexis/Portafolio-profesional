import { useRef } from 'react'
import { motion } from 'framer-motion'
import { certifications } from '../../data'
import { ArrowUR } from '../ui/icons'
import Reveal from '../ui/Reveal'

const ease = [0.19, 1, 0.22, 1]

// Insignia dibujada (se reemplaza sola por la imagen oficial si defines `badge` en data.js)
function Badge({ c }) {
  if (c.badge) return <img className="cert__img" src={c.badge} alt={`Insignia ${c.name}`} loading="lazy" />
  return (
    <svg className="cert__svg" viewBox="0 0 200 230" aria-label={`Insignia ${c.name}`} role="img">
      <defs>
        <linearGradient id="cert-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ff8a5c" /><stop offset="1" stopColor="#c2410c" /></linearGradient>
      </defs>
      <path d="M100 6 186 56v118l-86 50-86-50V56Z" fill="#141414" stroke="url(#cert-g)" strokeWidth="3" />
      <path d="M100 22 172 64v102l-72 42-72-42V64Z" fill="none" stroke="rgb(233 233 233 / .14)" strokeWidth="1" />
      <text x="100" y="78" textAnchor="middle" className="cert__svg-k">CISCO · NETACAD</text>
      <text x="100" y="118" textAnchor="middle" className="cert__svg-t">{c.lines[0]}</text>
      <text x="100" y="146" textAnchor="middle" className="cert__svg-t">{c.lines[1]}</text>
      <rect x="62" y="164" width="76" height="20" rx="10" fill="url(#cert-g)" />
      <text x="100" y="178" textAnchor="middle" className="cert__svg-y">{c.year}</text>
    </svg>
  )
}

function Card({ c, i }) {
  const ref = useRef(null)
  const move = (e) => {
    const el = ref.current; if (!el) return
    const r = el.getBoundingClientRect()
    el.style.setProperty('--tx', ((e.clientX - r.left) / r.width - 0.5).toFixed(3))
    el.style.setProperty('--ty', ((e.clientY - r.top) / r.height - 0.5).toFixed(3))
  }
  const leave = () => { ref.current?.style.setProperty('--tx', 0); ref.current?.style.setProperty('--ty', 0) }
  return (
    <motion.article ref={ref} className={`cert${c.compact ? ' cert--s' : ''}`} onPointerMove={move} onPointerLeave={leave}
      initial={{ opacity: 0, y: 60, rotateX: 12 }} whileInView={{ opacity: 1, y: 0, rotateX: 0 }} viewport={{ once: false, amount: 0.35 }} transition={{ duration: 1.1, ease }}>
      <motion.div className="cert__badge" initial={{ scale: 0.6, rotate: -14, opacity: 0 }} whileInView={{ scale: 1, rotate: 0, opacity: 1 }} viewport={{ once: false }} transition={{ type: 'spring', stiffness: 110, damping: 13, delay: 0.25 }}>
        <Badge c={c} /><span className="cert__shine" aria-hidden="true" />
      </motion.div>
      <div className="cert__body">
        <p className="cert__kind"><i />{c.kind}</p>
        <h3 className="cert__name">{c.name}</h3>
        <p className="cert__issuer">{c.issuer} · {c.year}</p>
        <p className="cert__desc">{c.desc}</p>
        <ul className="cert__tags">
          {c.skills.map((t, i) => (
            <motion.li key={t} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: false }} transition={{ duration: 0.6, ease, delay: 0.45 + i * 0.06 }}>{t}</motion.li>
          ))}
        </ul>
        <div className="cert__acts">
          {c.pdf && <a className="cert__btn" href={`${import.meta.env.BASE_URL}${c.pdf}`} target="_blank" rel="noreferrer">Ver certificado PDF <ArrowUR /></a>}
          {c.credly
            ? <a className="cert__btn" href={c.credly} target="_blank" rel="noreferrer">Verificar en Credly <ArrowUR /></a>
            : i === 0 && <span className="cert__btn is-off" title="Añade el enlace de Credly en data.js">Verificar en Credly · pronto</span>}
        </div>
      </div>
    </motion.article>
  )
}

export default function Certs() {
  return (
    <section id="certificaciones" className="cs" data-tone="dark">
      <div className="cs__head">
        <p className="kick">(Certificaciones) — 05</p>
        <Reveal className="cs__t">Validado <em>por la industria.</em></Reveal>
        <p className="cs__body">Formación certificada que respalda lo que construyo, verificable en un clic.</p>
      </div>
      <div className="cs__list">{certifications.map((c, i) => <Card key={c.name} c={c} i={i} />)}</div>
    </section>
  )
}
