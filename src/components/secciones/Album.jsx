import { useRef } from 'react'
import { useNear } from '../../hooks/useScroll'
import Titulo from '../ui/Titulo'

// Las fotos salen solas de la carpeta src/album (ver LEEME.txt): el nombre del archivo es la fecha y el texto
const files = import.meta.glob('../../album/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG}', { eager: true, query: '?url', import: 'default' })
const PHOTOS = Object.entries(files).map(([path, src]) => {
  const name = path.split('/').pop().replace(/\.\w+$/, '')
  const m = name.match(/^(\d{4})-(\d{2})-(\d{2})[\s_-]*(.*)$/)
  return m ? { src, day: `${m[1]}-${m[2]}-${m[3]}`, date: `'${m[1].slice(2)} ${m[2]} ${m[3]}`, text: m[4] } : { src, day: '', date: '', text: name }
}).sort((a, b) => b.day.localeCompare(a.day) || (a.text || '').localeCompare(b.text || ''))

// Ancho de cada foto en la fila (de 12 columnas) y qué parte se ve al recortarla
const ANCHO = [5, 4, 3, 6, 3, 3]
const FOCO = { 'Yo, sin pantalla delante': '45% 30%', 'Al espejo, con mi chompa a rayas': '75% 12%', 'Gradas de piedra en Huancavelica': '42% 60%', 'Cielo estrellado entre cerros': '60% 80%' }

// Lo que se ve en la foto, para quien usa lector de pantalla
const ALT = {
  'Atardecer huancavelicano': 'Ciudad entre cerros con las primeras luces y el cielo naranja',
  'Noche de fiesta en la plaza': 'Gente con sombrero de paja frente a un escenario en una plaza',
  'Yo, sin pantalla delante': 'Retrato en blanco y negro con casaca oscura',
  'Cielo estrellado entre cerros': 'Cielo morado con estrellas sobre un pueblo iluminado',
  'Gradas de piedra en Huancavelica': 'Escalera de piedra con pasto, rodeada de árboles',
  'Al espejo, con mi chompa a rayas': 'Selfie frente al espejo con el celular en la mano',
}

export default function Album() {
  // Las fotos se descargan un poco antes de llegar: no frenan la primera carga y ya están listas al verlas
  const ref = useRef(null)
  const near = useNear(ref, 700)
  return (
    <section id="album" className="al" ref={ref} data-tone="dark">
      <Titulo k="Álbum" lead="Lo que veo cuando apago la computadora, casi siempre con cerros al fondo.">
        Fuera del código
      </Titulo>
      <ul className="al__grid">
        {PHOTOS.map((f, i) => (
          <li key={f.src} style={{ '--w': ANCHO[i % ANCHO.length] }}>
            <figure className="al__f">
              <img src={near ? f.src : undefined} alt={ALT[f.text] || f.text} style={{ objectPosition: FOCO[f.text] }} fetchpriority="low" decoding="async" />
              <figcaption>{f.text}{f.day && <time dateTime={f.day}>{f.day.slice(0, 4)}</time>}</figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </section>
  )
}
