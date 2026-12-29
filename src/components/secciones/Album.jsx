import Titulo from '../ui/Titulo'
import { profile } from '../../data'

// Las fotos salen solas de la carpeta src/album (ver LEEME.txt): el nombre del archivo es la fecha y el texto
const files = import.meta.glob('../../album/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG}', { eager: true, query: '?url', import: 'default' })
const PHOTOS = Object.entries(files).map(([path, src]) => {
  const name = path.split('/').pop().replace(/\.\w+$/, '')
  const m = name.match(/^(\d{4})-(\d{2})-(\d{2})[\s_-]*(.*)$/)
  return m ? { src, day: `${m[1]}-${m[2]}-${m[3]}`, date: `'${m[1].slice(2)} ${m[2]} ${m[3]}`, text: m[4] } : { src, day: '', date: '', text: name }
}).sort((a, b) => b.day.localeCompare(a.day) || (a.text || '').localeCompare(b.text || ''))

const OWN = [{ src: profile.photo, text: 'Y este soy yo' }]
// Los huecos solo se ven mientras se edita (npm run dev); en la web publicada salen únicamente fotos reales
const EMPTY = import.meta.env.DEV ? Math.max(0, 6 - PHOTOS.length - OWN.length) : 0
const TILT = [-1.6, 1.4, -0.8, 1.8, -1.3, 0.9]

export default function Album() {
  const list = [...PHOTOS, ...OWN, ...Array.from({ length: EMPTY }, () => null)]
  return (
    <section id="album" className="al" data-tone="dark">
      <Titulo n="05" k="Álbum" lead="No todo es trabajo. Fotos de lo que hago cuando cierro el editor.">
        Fuera del <em>código.</em>
      </Titulo>
      <ul className="al__grid">
        {list.map((f, i) => (
          <li key={f ? f.src : `v${i}`} style={{ '--r': `${TILT[i % TILT.length]}deg` }}>
            <figure className="al__f">
              <span className="al__tape" aria-hidden="true" />
              <div className="al__print">
                {f ? <img src={f.src} alt={f.text || 'Foto del álbum'} fetchPriority="low" decoding="sync" /> : <span className="al__empty">Aquí va una foto tuya</span>}
                {f?.date && <time dateTime={f.day}>{f.date}</time>}
              </div>
              {f?.text && <figcaption>{f.text}</figcaption>}
            </figure>
          </li>
        ))}
      </ul>
    </section>
  )
}
