import { motion } from 'framer-motion'

// Interruptor de vista (etiqueta "Vista" + pastilla clara que se desliza) que se desliza (Skills y Proyectos)
export default function ViewSwitch({ id, views, view, onChange, label }) {
  return (
    <div className="vsw">
      <span className="vsw__l" aria-hidden="true">Vista</span>
      <div className="vs" role="group" aria-label={label}>
      {views.map((v) => (
        <button key={v.id} type="button" className="vs__b" aria-pressed={view === v.id} onClick={() => onChange(v.id)}>
          {view === v.id && <motion.span layoutId={`vs-pill-${id}`} className="vs__pill" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
          <span className="vs__t">{v.label}</span>
        </button>
      ))}
      </div>
    </div>
  )
}
