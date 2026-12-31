import { useEffect, useRef, useState } from 'react'
import { createWorld, HOTSPOTS, setTheme, setFloor } from './engine'
import { FaInstagram, FaFacebookF, FaWhatsapp, FaGithub, FaEnvelope, FaSpotify } from 'react-icons/fa'
import { profile, veyqora, projects, stack, manifestoTags } from '../data'
import { useLogros, LogrosButton, LogroToast } from './Logros'
import './mundo.css'

// Controles táctiles: en cualquier celular/tablet o pantalla angosta
const isTouch =
  typeof window !== 'undefined' &&
  (window.matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0 || window.innerWidth < 720)
let walkedOnce = false
// Página web de Veyqora (el logo y el botón Veyqora llevan aquí)
const VEYQORA_WEB = veyqora.web || 'https://veyqora-frontend.vercel.app/'
// Oficina 3D por defecto; ?mundo=2d vuelve al cuarto isométrico
const USE_3D = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('mundo') !== '2d'
// Paleta del universo (atardecer cósmico; se puede probar otra con ?tema=nebula o ?tema=aurora)
if (typeof window !== 'undefined') setFloor(new URLSearchParams(window.location.search).get('piso'))
const theme = setTheme(typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('tema') : null)

function Joystick({ onMove, look }) {
  const base = useRef(null)
  const [knob, setKnob] = useState([0, 0])
  const id = useRef(null)
  const move = (e) => {
    const r = base.current.getBoundingClientRect()
    let x = e.clientX - (r.left + r.width / 2)
    let y = e.clientY - (r.top + r.height / 2)
    const max = r.width / 2 - 18
    const m = Math.hypot(x, y)
    if (m > max) {
      x = (x / m) * max
      y = (y / m) * max
    }
    setKnob([x, y])
    onMove(x / max, y / max)
  }
  const end = () => {
    id.current = null
    setKnob([0, 0])
    onMove(0, 0)
  }
  return (
    <div
      ref={base}
      className={`mw-joy${look ? ' look' : ''}`}
      onPointerDown={(e) => {
        id.current = e.pointerId
        e.currentTarget.setPointerCapture(e.pointerId)
        move(e)
      }}
      onPointerMove={(e) => id.current === e.pointerId && move(e)}
      onPointerUp={end}
      onPointerCancel={end}
      aria-label={look ? 'Control para girar la cámara' : 'Control para caminar'}
    >
      <b className="mw-joy-ar up" />
      <b className="mw-joy-ar down" />
      <b className="mw-joy-ar left" />
      <b className="mw-joy-ar right" />
      <span style={{ transform: `translate(${knob[0]}px, ${knob[1]}px)` }} />
    </div>
  )
}

const SOCIAL = [
  { label: 'Instagram', href: profile.instagram, Icon: FaInstagram, bg: 'linear-gradient(45deg, #feda75, #fa7e1e, #d62976, #962fbf, #4f5bd5)' },
  { label: 'Facebook', href: profile.facebook, Icon: FaFacebookF, bg: '#1877f2' },
  { label: 'WhatsApp', href: profile.whatsapp, Icon: FaWhatsapp, bg: '#25d366' },
  { label: 'GitHub', href: profile.github, Icon: FaGithub, bg: '#24292f' },
  { label: 'Correo', href: `mailto:${profile.email}`, Icon: FaEnvelope, bg: '#ea4335' },
]

const BASE = import.meta.env.BASE_URL || './'
const CERT_FILES = [
  { file: 'devnet-associate', name: 'DevNet Associate', meta: 'Cisco Networking Academy · IDAT · Dic 2026' },
  { file: 'packet-tracer', name: 'Introducción a Cisco Packet Tracer', meta: 'Cisco Networking Academy · Dic 2026' },
  { file: 'it-essentials', name: 'IT Essentials', meta: 'Cisco Networking Academy · Nov 2022' },
]

// Galería de certificados: miniaturas, vista grande y PDF
function CertGallery({ onSection }) {
  const [sel, setSel] = useState(null)
  useEffect(() => {
    if (sel === null) return
    const onKey = (e) => {
      if (e.key === 'ArrowRight') setSel((v) => (v + 1) % CERT_FILES.length)
      if (e.key === 'ArrowLeft') setSel((v) => (v + CERT_FILES.length - 1) % CERT_FILES.length)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [sel])
  if (sel !== null) {
    const c = CERT_FILES[sel]
    return (
      <div className="mw-cert-view">
        <button className="mw-cert-back" onClick={() => setSel(null)}>← Todos</button>
        <img src={`${BASE}certificados/${c.file}.jpg`} alt={`Certificado ${c.name}`} />
        <div className="mw-cert-row">
          <div>
            <h3>{c.name}</h3>
            <p>{c.meta}</p>
          </div>
          <div className="mw-cert-nav">
            <button onClick={() => setSel((sel + CERT_FILES.length - 1) % CERT_FILES.length)} aria-label="Anterior">‹</button>
            <button onClick={() => setSel((sel + 1) % CERT_FILES.length)} aria-label="Siguiente">›</button>
            <a className="mw-pop-btn" href={`${BASE}certificados/${c.file}.pdf`} target="_blank" rel="noreferrer">Ver PDF ↗</a>
          </div>
        </div>
      </div>
    )
  }
  return (
    <>
      <p className="mw-pop-k">La pared de certificados</p>
      <h2>Certificados</h2>
      <div className="mw-cert-grid">
        {CERT_FILES.map((c, i) => (
          <button key={c.file} onClick={() => setSel(i)} style={{ '--d': `${i * 90}ms` }} autoFocus={i === 0}>
            <span><img src={`${BASE}certificados/${c.file}-mini.jpg`} alt="" /></span>
            <strong>{c.name}</strong>
            <small>{c.meta}</small>
          </button>
        ))}
      </div>
      <button className="mw-cert-more" onClick={onSection}>Ver la sección completa en el portafolio →</button>
    </>
  )
}

// ── Rompecabezas de Rocky: piezas mezcladas, se arrastran (o se tocan) para intercambiarlas ──
const PHOTOS = [
  { src: `${BASE}rocky.jpg`, label: 'Rocky' },
  { src: `${BASE}rocky-cachorro.jpg`, label: 'De cachorro' },
]
// Imagen temporal mientras no exista public/rocky.jpg
function rockyPlaceholder() {
  const c = document.createElement('canvas')
  c.width = c.height = 600
  const g = c.getContext('2d')
  const bg = g.createLinearGradient(0, 0, 600, 600)
  bg.addColorStop(0, '#1e3a8a')
  bg.addColorStop(0.55, '#7c2d12')
  bg.addColorStop(1, '#e9c46a')
  g.fillStyle = bg
  g.fillRect(0, 0, 600, 600)
  for (let i = 0; i < 70; i++) {
    g.fillStyle = `rgba(255,255,255,${0.2 + ((i * 37) % 60) / 100})`
    g.fillRect((i * 97) % 600, (i * 53) % 330, 2, 2)
  }
  const paw = (x, y, s, col) => {
    g.fillStyle = col
    g.beginPath(); g.ellipse(x, y, 46 * s, 38 * s, 0, 0, Math.PI * 2); g.fill()
    ;[[-48, -52], [-16, -76], [18, -76], [50, -52]].forEach(([dx, dy]) => {
      g.beginPath(); g.ellipse(x + dx * s, y + dy * s, 15 * s, 19 * s, 0, 0, Math.PI * 2); g.fill()
    })
  }
  paw(300, 300, 1.9, 'rgba(255,255,255,.9)')
  paw(110, 500, 0.6, 'rgba(255,255,255,.25)')
  paw(500, 130, 0.5, 'rgba(255,255,255,.25)')
  g.fillStyle = '#fff'
  g.font = '800 64px Rethink, system-ui, sans-serif'
  g.textAlign = 'center'
  g.fillText('ROCKY', 300, 520)
  g.font = '500 20px Rethink, monospace'
  g.fillStyle = 'rgba(255,255,255,.7)'
  g.fillText('foto próximamente', 300, 556)
  return c.toDataURL('image/jpeg', 0.9)
}
const LEVELS = [[3, 'Fácil'], [4, 'Medio'], [5, 'Difícil']]
const shuffle = (n) => {
  const a = Array.from({ length: n * n }, (_, i) => i)
  do {
    for (let i = a.length - 1; i > 0; i--) {
      const j = (Math.random() * (i + 1)) | 0
      ;[a[i], a[j]] = [a[j], a[i]]
    }
  } while (a.every((v, i) => v === i))
  return a
}
function Puzzle() {
  const [img, setImg] = useState(null)
  const [photo, setPhoto] = useState(0)
  const [n, setN] = useState(3)
  const [order, setOrder] = useState(() => shuffle(3))
  const [sel, setSel] = useState(null)
  const [drag, setDrag] = useState(null)
  const [moves, setMoves] = useState(0)
  const [start, setStart] = useState(() => Date.now())
  const [now, setNow] = useState(Date.now())
  const [peek, setPeek] = useState(false)
  const done = order.every((v, i) => v === i)
  useEffect(() => {
    const src = PHOTOS[photo].src
    const im = new Image()
    im.onload = () => setImg(src)
    im.onerror = () => setImg(rockyPlaceholder())
    im.src = src
  }, [photo])
  useEffect(() => {
    if (done) return
    const id = setInterval(() => setNow(Date.now()), 500)
    return () => clearInterval(id)
  }, [done])
  const reset = (k = n) => {
    setN(k); setOrder(shuffle(k)); setSel(null); setMoves(0); setStart(Date.now()); setNow(Date.now())
  }
  const swap = (a, b) => {
    if (a === b || a == null || b == null) return
    setOrder((o) => { const c = o.slice(); [c[a], c[b]] = [c[b], c[a]]; return c })
    setMoves((m) => m + 1)
  }
  const secs = Math.floor((now - start) / 1000)
  const time = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`
  const slotAt = (x, y) => {
    const el = document.elementFromPoint(x, y)?.closest('[data-slot]')
    return el ? +el.dataset.slot : null
  }
  return (
    <div className="mw-puz">
      <div className="mw-puz-head">
        <div>
          <p className="mw-pop-k">La mesa de Rocky</p>
          <h2>Rompecabezas</h2>
        </div>
        <div className="mw-puz-lv">
          {LEVELS.map(([k, l]) => (
            <button key={k} className={k === n ? 'on' : ''} onClick={() => reset(k)}>{l} · {k * k}</button>
          ))}
        </div>
      </div>
      <div className="mw-puz-main">
        <div
          className={`mw-puz-board${done ? ' is-solved' : ''}`}
          style={{ '--n': n }}
          onPointerMove={(e) => drag && setDrag({ ...drag, x: e.clientX, y: e.clientY, moved: true })}
          onPointerUp={() => setDrag(null)}
          onPointerLeave={() => setDrag(null)}
        >
          {img && order.map((piece, slot) => {
            const px = (piece % n) * (100 / (n - 1)), py = Math.floor(piece / n) * (100 / (n - 1))
            const ok = piece === slot
            const lifted = drag?.slot === slot && drag.moved
            return (
              <button
                key={slot}
                data-slot={slot}
                className={`mw-puz-p${ok ? ' ok' : ''}${sel === slot ? ' sel' : ''}${lifted ? ' lift' : ''}`}
                style={{
                  backgroundImage: `url(${img})`, backgroundSize: `${n * 100}%`, backgroundPosition: `${px}% ${py}%`,
                  transform: lifted ? `translate(${drag.x - drag.sx}px, ${drag.y - drag.sy}px) scale(1.06)` : undefined,
                }}
                aria-label={`Pieza ${slot + 1}`}
                onPointerDown={(e) => {
                  if (done) return
                  e.currentTarget.releasePointerCapture?.(e.pointerId)
                  setDrag({ slot, sx: e.clientX, sy: e.clientY, x: e.clientX, y: e.clientY, moved: false })
                }}
                onPointerUp={(e) => {
                  if (!drag) return
                  if (drag.moved && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 8) {
                    swap(drag.slot, slotAt(e.clientX, e.clientY))
                    setSel(null)
                  } else if (sel === null) setSel(slot)
                  else { swap(sel, slot); setSel(null) }
                  setDrag(null)
                }}
              />
            )
          })}
          {done && (
            <div className="mw-puz-win">
              {Array.from({ length: 24 }, (_, i) => <i key={i} style={{ '--i': i }} />)}
              <strong>¡Lo armaste! 🐾</strong>
              <span>{moves} movimientos · {time}</span>
              <button className="mw-pop-btn" onClick={() => reset()}>Jugar otra vez</button>
            </div>
          )}
        </div>
        <aside className="mw-puz-side">
          <div className="mw-puz-pics">
            {PHOTOS.map((p, i) => (
              <button key={p.src} className={i === photo ? 'on' : ''} onClick={() => { setPhoto(i); reset() }} title={p.label}>
                <img src={p.src} alt={p.label} />
              </button>
            ))}
          </div>
          <div className={`mw-puz-ref${peek ? ' big' : ''}`} onClick={() => setPeek(!peek)} title="Ver la foto completa">
            {img && <img src={img} alt="Rocky" />}
          </div>
          <p className="mw-puz-stat"><b>{time}</b> tiempo</p>
          <p className="mw-puz-stat"><b>{moves}</b> movimientos</p>
          <p className="mw-puz-stat"><b>{order.filter((v, i) => v === i).length}/{n * n}</b> en su lugar</p>
          <button className="mw-puz-re" onClick={() => setPeek(true)}>Ver la foto completa</button>
          <button className="mw-puz-re" onClick={() => reset()}>Mezclar de nuevo</button>
          <small>Arrastra una pieza sobre otra para cambiarlas, o toca dos piezas.</small>
        </aside>
      </div>
    </div>
  )
}

// ── Música: tocadiscos con mi Spotify ──
const MUSIC = {
  profile: 'https://open.spotify.com/user/34aagcy70iepdzoyem00a6902',
  // Pega aquí el link de una playlist pública para que aparezca el reproductor (ej. https://open.spotify.com/playlist/...)
  playlist: '',
}
const embedUrl = (u) => {
  const m = u.match(/open\.spotify\.com\/(playlist|album|track|artist)\/([A-Za-z0-9]+)/)
  return m ? `https://open.spotify.com/embed/${m[1]}/${m[2]}?utm_source=generator&theme=0` : null
}
function Music() {
  const src = MUSIC.playlist && embedUrl(MUSIC.playlist)
  return (
    <>
      <p className="mw-pop-k">El tocadiscos</p>
      <h2>Lo que escucho programando</h2>
      {src ? (
        <iframe className="mw-spot" title="Playlist de Spotify" src={src} width="100%" height="352" frameBorder="0"
          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy" />
      ) : (
        <div className="mw-vinyl-card">
          <div className="mw-vinyl"><i /></div>
          <div>
            <strong>Mi Spotify</strong>
            <p>Mis playlists para concentrarme, programar y relajarme.</p>
            <div className="mw-eq">{Array.from({ length: 12 }, (_, i) => <i key={i} style={{ '--i': i }} />)}</div>
          </div>
        </div>
      )}
      <a className="mw-pop-btn mw-spot-btn" href={MUSIC.profile} target="_blank" rel="noreferrer" autoFocus>
        <FaSpotify aria-hidden="true" /> Abrir mi perfil en Spotify ↗
      </a>
    </>
  )
}

// ── Escritorio de proyectos: tarjetas con "Ver demo" que abre el trabajo dentro del mundo ──
function DemoView({ p, onBack }) {
  const [loaded, setLoaded] = useState(false)
  const url = p.demo || new URL(`${BASE}${p.demoSim}`, location.href).href
  return (
    <div className="mw-demo">
      <div className="mw-demo-bar">
        <button onClick={onBack}>← Proyectos</button>
        <span className="mw-demo-url"><i />{p.demo ? p.demo.replace(/^https?:\/\//, '') : `Demo simulada · ${p.title}`}</span>
        <a href={url} target="_blank" rel="noreferrer">Abrir en pestaña ↗</a>
      </div>
      <div className="mw-demo-frame">
        {!loaded && <p className="mw-demo-load">Cargando la demo…</p>}
        <iframe src={url} title={`Demo de ${p.title}`} loading="lazy" onLoad={() => setLoaded(true)}
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-modals allow-downloads" />
      </div>
    </div>
  )
}
function ProjectsDesk({ onSection }) {
  const [filter, setFilter] = useState('all')
  const [open, setOpen] = useState(null)
  const list = projects.filter((p) => (filter === 'demos' ? p.demo || p.demoSim : true))
  if (open) return <DemoView p={open} onBack={() => setOpen(null)} />
  return (
    <>
      <p className="mw-pop-k">El escritorio</p>
      <h2>Mis proyectos</h2>
      <div className="mw-prj-tabs">
        <button className={filter === 'demos' ? 'on' : ''} onClick={() => setFilter('demos')}>Con demo · {projects.filter((p) => p.demo || p.demoSim).length}</button>
        <button className={filter === 'all' ? 'on' : ''} onClick={() => setFilter('all')}>Todos · {projects.length}</button>
      </div>
      <div className="mw-prj-grid">
        {list.map((p, i) => (
          <article key={p.id} style={{ '--d': `${i * 50}ms` }}>
            <div className="mw-prj-img">
              <img src={`${BASE}proyectos/p${p.id}.jpg`} alt="" loading="lazy" onError={(e) => (e.currentTarget.style.display = 'none')} />
              <span>{p.category}</span>
            </div>
            <h3>{p.title}</h3>
            <p>{p.description}</p>
            <div className="mw-prj-tech">{p.tech.slice(0, 4).map((t) => <i key={t}>{t}</i>)}</div>
            <div className="mw-prj-act">
              {p.demo || p.demoSim ? (
                <button className="mw-pop-btn" onClick={() => setOpen(p)}>{p.demo ? '▶ Ver demo' : '▶ Ver demo simulada'}</button>
              ) : (
                <span className="mw-prj-soon">Demo próximamente</span>
              )}
              {p.github && <a href={p.github} target="_blank" rel="noreferrer"><FaGithub aria-hidden="true" /> Código</a>}
            </div>
          </article>
        ))}
      </div>
      <button className="mw-cert-more" onClick={onSection}>Ver la sección completa en el portafolio →</button>
    </>
  )
}

// Tarjeta flotante dentro del mundo (redes, Veyqora y certificados)
function Card({ kind, onClose, onSection }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])
  return (
    <div className="mw-pop-wrap" onPointerDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`mw-pop${kind === 'certs' || kind === 'puzzle' || kind === 'projects' ? ' wide' : ''}${kind === 'puzzle' ? ' puz' : ''}${kind === 'projects' ? ' prj' : ''}`} role="dialog" aria-modal="true">
        <button className="mw-pop-x" onClick={onClose} aria-label="Cerrar">✕</button>
        {kind === 'projects' ? (
          <ProjectsDesk onSection={() => onSection('proyectos')} />
        ) : kind === 'certs' ? (
          <CertGallery onSection={() => onSection('certificaciones')} />
        ) : kind === 'puzzle' ? (
          <Puzzle />
        ) : kind === 'music' ? (
          <Music />
        ) : kind === 'veyqora' ? (
          <>
            <p className="mw-pop-k">El póster</p>
            <h2>{veyqora.name}</h2>
            <p>Estudio de desarrollo web que fundé. Conoce los servicios, proyectos y el equipo en la página.</p>
            <a className="mw-pop-btn" href={VEYQORA_WEB} target="_blank" rel="noreferrer" autoFocus>
              Ir a la página de Veyqora ↗
            </a>
          </>
        ) : (
          <>
            <p className="mw-pop-k">El celular</p>
            <h2>Mis redes</h2>
            <div className="mw-pop-list">
              {SOCIAL.map((r, i) => (
                <a key={r.label} href={r.href} target="_blank" rel="noreferrer" autoFocus={i === 0}>
                  <i style={{ background: r.bg }}>
                    <r.Icon aria-hidden="true" />
                  </i>
                  {r.label}
                  <span>↗</span>
                </a>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}

// Vista previa (holograma) de cada punto, antes de teletransportarse
const TOP_SKILLS = stack.flatMap((g) => g.skills).filter((s) => s.daily).slice(0, 9)
const PREVIEW = {
  home: () => (
    <div className="mw-pv-row">
      <img className="mw-pv-ph" src={`${BASE}${profile.heroPhoto}`} alt="" />
      <div>
        <strong>{profile.name}</strong>
        <p>{profile.role} · {profile.city}</p>
        <small>La portada de mi portafolio</small>
      </div>
    </div>
  ),
  projects: () => (
    <>
      <p className="mw-pv-big"><b>{projects.length}</b> proyectos publicados</p>
      <ul className="mw-pv-list">
        {projects.slice(0, 3).map((p) => (
          <li key={p.id}><span>{p.category}</span>{p.title}</li>
        ))}
      </ul>
    </>
  ),
  about: () => (
    <div className="mw-pv-row">
      <img className="mw-pv-ph" src={`${BASE}${profile.photo}`} alt="" />
      <div>
        <strong>Sobre mí</strong>
        <p>De Lima, con código y café. Front y back, de la idea al despliegue.</p>
        <div className="mw-pv-chips">{manifestoTags.slice(0, 5).map((t) => <span key={t}>{t}</span>)}</div>
      </div>
    </div>
  ),
  skills: () => (
    <>
      <p className="mw-pv-big"><b>{stack.reduce((n, g) => n + g.skills.length, 0)}</b> tecnologías en {stack.length} áreas</p>
      <div className="mw-pv-chips">{TOP_SKILLS.map((s) => <span key={s.name}>{s.name}</span>)}</div>
    </>
  ),
  certs: () => (
    <div className="mw-pv-certs">
      {CERT_FILES.map((c) => <img key={c.file} src={`${BASE}certificados/${c.file}-mini.jpg`} alt={c.name} />)}
    </div>
  ),
  contact: () => (
    <>
      <p className="mw-pv-live"><i /> Disponible para proyectos</p>
      <p className="mw-pv-mono">{profile.email}</p>
      <p className="mw-pv-mono">Escríbeme por WhatsApp</p>
    </>
  ),
  social: () => (
    <div className="mw-pv-social">
      {SOCIAL.map((r) => <i key={r.label} style={{ background: r.bg }} title={r.label}><r.Icon aria-hidden="true" /></i>)}
    </div>
  ),
  puzzle: () => (
    <div className="mw-pv-row">
      <div className="mw-pv-ph mw-pv-paw">🐾</div>
      <div>
        <strong>El rompecabezas de Rocky</strong>
        <p>Arma la foto de Rocky, mi perro, para relajarte un rato.</p>
        <div className="mw-pv-chips"><span>Fácil · 9</span><span>Medio · 16</span><span>Difícil · 25</span></div>
      </div>
    </div>
  ),
  music: () => (
    <div className="mw-pv-row">
      <div className="mw-pv-ph mw-pv-spot"><FaSpotify aria-hidden="true" /></div>
      <div>
        <strong>Lo que escucho programando</strong>
        <p>Mi música en Spotify, en un mini reproductor.</p>
        <div className="mw-eq sm">{Array.from({ length: 10 }, (_, i) => <i key={i} style={{ '--i': i }} />)}</div>
      </div>
    </div>
  ),
  veyqora: () => (
    <>
      <strong>{veyqora.name}</strong>
      <p>Estudio de desarrollo web que fundé.</p>
      <small>Te lleva a su página web</small>
    </>
  ),
}

function Preview({ id, onGo }) {
  const h = HOTSPOTS.find((k) => k.id === id)
  if (!h || !PREVIEW[id]) return null
  return (
    <aside className="mw-pv" key={id} aria-live="polite">
      <header>
        <span>Vista previa</span>
        <h3>{h.label}</h3>
      </header>
      <div className="mw-pv-body">{PREVIEW[id]()}</div>
      <button className="mw-pv-go" onClick={onGo}>
        Teletransportarme {!isTouch && <kbd>E</kbd>}
      </button>
    </aside>
  )
}

// Portada: el mini mundo. Cada objeto lleva a su sección del portafolio con onEnter(sectionId).
export default function Mundo({ onEnter, onClear, leaving }) {
  const { got, toast, unlock, reset } = useLogros()
  const canvas = useRef(null)
  const world = useRef(null)
  const [near, setNear] = useState(null)
  const [hint, setHint] = useState(!walkedOnce)
  const [card, setCard] = useState(null)
  const enter = useRef(onEnter)
  enter.current = onEnter

  useEffect(() => {
    let w = null, dead = false
    const opts = {
      onNear: (id) => { setNear(id); if (id) unlock(id) },
      onOpen: (id) => {
        unlock(id)
        const h = HOTSPOTS.find((k) => k.id === id)
        if (id === 'projects') return setCard('projects')
        if (h?.card) {
          // Veyqora: abre su página web directo; si el navegador bloquea la ventana, muestra la tarjeta
          if (id === 'veyqora') {
            const tab = window.open(VEYQORA_WEB, '_blank')
            if (tab) {
              tab.opener = null
              return
            }
          }
          setCard(h.card)
        } else enter.current(h?.section || 'inicio')
      },
      onFirstMove: () => {
        walkedOnce = true
        setHint(false)
      },
    }
    const start = (make) => {
      if (dead) return
      w = make(canvas.current, opts)
      world.current = w
    }
    if (USE_3D) {
      // La oficina 3D se carga aparte para no pesar en el primer pintado; si falla, queda el mundo 2D
      import('./engine3d')
        .then((m) => (m.webglOK() ? start(m.createWorld) : start(createWorld)))
        .catch(() => start(createWorld))
    } else start(createWorld)
    return () => {
      dead = true
      w?.destroy()
    }
  }, [unlock])

  useEffect(() => {
    world.current?.setPaused(!!leaving || !!card)
  }, [leaving, card])

  return (
    <div
      className={`mw${leaving ? ' is-leaving' : ''}`}
      style={{ '--a1': theme.acc2, '--a2': theme.acc, '--bg': theme.bg[0] }}
      role="region" aria-label={USE_3D ? 'Mini mundo: la oficina de Bryan' : 'Mini mundo: el cuarto de Bryan'}>
      <canvas ref={canvas} className="mw-canvas" />

      <header className="mw-top">
        <div className="mw-title">
          <strong>{USE_3D ? 'La oficina de Bryan' : 'El cuarto de Bryan'}</strong>
          <span>Bryan Ramos · Full Stack Developer</span>
        </div>
        {!isTouch && (
          <p className="mw-help">
            <kbd>W</kbd>
            <kbd>A</kbd>
            <kbd>S</kbd>
            <kbd>D</kbd> o flechas · clic izquierdo y arrastra para girar la cámara · <kbd>E</kbd> para entrar
          </p>
        )}
        <LogrosButton got={got} reset={reset} onGo={(id) => world.current?.goTo(id)} />
        <button className="mw-skip" onClick={onClear}>
          Saltar<span className="mw-skip-l"> al portafolio</span> →
        </button>
      </header>

      {near && !card && !leaving && <Preview id={near} onGo={() => world.current?.interact()} />}

      <LogroToast toast={toast} />

      {hint && (
        <p className="mw-hint">
          {isTouch ? 'Joystick izquierdo para caminar, derecho para girar la cámara.' : 'Camina con WASD hacia los objetos que brillan. Arrastra con clic izquierdo para girar la cámara.'}
        </p>
      )}

      <nav className="mw-dock" aria-label="Ir a una sección">
        {HOTSPOTS.map((h) => (
          <button key={h.id} className={near === h.id ? 'on' : ''} onClick={() => world.current?.goTo(h.id)}>
            {h.label}
          </button>
        ))}
      </nav>

      {isTouch && !card && (
        <>
          <Joystick onMove={(x, y) => world.current?.setJoy(x, y)} />
          <Joystick look onMove={(x, y) => world.current?.setLook?.(x, y)} />
          <button className={`mw-act ${near ? 'on' : ''}`} disabled={!near} onClick={() => world.current?.interact()}>
            {near ? 'Entrar' : '·'}
          </button>
        </>
      )}
      {card && (
        <Card
          kind={card}
          onClose={() => setCard(null)}
          onSection={(id) => {
            setCard(null)
            onEnter(id || 'certificaciones')
          }}
        />
      )}
    </div>
  )
}
