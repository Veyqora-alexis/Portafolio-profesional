import { useCallback, useEffect, useRef, useState } from 'react'

// Un logro por cada objeto de la oficina. Se guardan en el navegador del visitante.
export const LOGROS = [
  { id: 'home', t: 'Tocar la puerta', d: 'Llega a la puerta de Inicio' },
  { id: 'projects', t: 'Compila a la primera', d: 'Acércate al escritorio de proyectos' },
  { id: 'about', t: 'Como en casa', d: 'Descansa junto al sofá' },
  { id: 'skills', t: 'Ratón de biblioteca', d: 'Revisa el estante de tecnologías' },
  { id: 'certs', t: 'Cazador de trofeos', d: 'Mira la pared de certificados' },
  { id: 'contact', t: 'Tienes un mensaje', d: 'Encuentra el buzón' },
  { id: 'social', t: 'En línea', d: 'Prueba el celular gigante' },
  { id: 'veyqora', t: 'Socio fundador', d: 'Descubre la V de Veyqora' },
  { id: 'puzzle', t: 'Amigo de Rocky', d: 'Visita la mesa del rompecabezas' },
  { id: 'music', t: 'Lado B', d: 'Pon el tocadiscos' },
]
const KEY = 'oficina-logros'
const load = () => {
  try {
    const v = JSON.parse(localStorage.getItem(KEY))
    return Array.isArray(v) ? LOGROS.filter((l) => v.includes(l.id)).map((l) => l.id) : []
  } catch { return [] }
}

export function useLogros() {
  const [got, setGot] = useState(load)
  const [toast, setToast] = useState(null)
  const ref = useRef(got)
  const save = (v) => {
    ref.current = v
    setGot(v)
    try { localStorage.setItem(KEY, JSON.stringify(v)) } catch { /* sin almacenamiento: solo dura esta visita */ }
  }
  const unlock = useCallback((id) => {
    const l = LOGROS.find((x) => x.id === id)
    if (!l || ref.current.includes(id)) return
    save([...ref.current, id])
    setToast(ref.current.length === LOGROS.length ? { t: 'Explorador total', d: 'Recorriste toda la oficina. ¡Gracias por la visita!', all: true } : l)
  }, [])
  const reset = useCallback(() => { save([]); setToast(null) }, [])
  useEffect(() => {
    if (!toast) return
    const id = setTimeout(() => setToast(null), toast.all ? 6000 : 3200)
    return () => clearTimeout(id)
  }, [toast])
  return { got, toast, unlock, reset }
}

const Trophy = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M7 4h10v6a5 5 0 0 1-10 0zM7 6H4v1a4 4 0 0 0 3.5 4M17 6h3v1a4 4 0 0 1-3.5 4M12 15v4M8 20h8" />
  </svg>
)

export function LogrosButton({ got, reset, onGo }) {
  const [open, setOpen] = useState(false)
  const box = useRef(null)
  useEffect(() => {
    if (!open) return
    const key = (e) => e.key === 'Escape' && setOpen(false)
    const out = (e) => !box.current?.contains(e.target) && setOpen(false)
    addEventListener('keydown', key)
    addEventListener('pointerdown', out)
    return () => { removeEventListener('keydown', key); removeEventListener('pointerdown', out) }
  }, [open])
  return (
    <div className="mw-lg" ref={box}>
      <button className="mw-lg-b" aria-expanded={open} onClick={() => setOpen((v) => !v)} aria-label={`Logros: ${got.length} de ${LOGROS.length}`}>
        <Trophy /> <b>{got.length}/{LOGROS.length}</b>
      </button>
      {open && (
        <div className="mw-lg-p">
          <h3>Logros de la oficina</h3>
          <div className="mw-lg-bar"><i style={{ width: `${(got.length / LOGROS.length) * 100}%` }} /></div>
          <ul>
            {LOGROS.map((l) => {
              const ok = got.includes(l.id)
              return (
                <li key={l.id}>
                  <button className={ok ? 'ok' : ''} onClick={() => { setOpen(false); onGo(l.id) }}>
                    <span><Trophy /></span>
                    <div><strong>{l.t}</strong><small>{l.d}</small></div>
                  </button>
                </li>
              )
            })}
          </ul>
          {got.length > 0 && <button className="mw-lg-r" onClick={reset}>Empezar de nuevo</button>}
        </div>
      )}
    </div>
  )
}

export function LogroToast({ toast }) {
  return (
    <div className="mw-lg-live" role="status">
      {toast && <div className="mw-lg-t" key={toast.t}><span><Trophy /></span><div><small>{toast.all ? 'Todos los logros' : 'Logro desbloqueado'}</small><strong>{toast.t}</strong>{toast.all && <p>{toast.d}</p>}</div></div>}
    </div>
  )
}
