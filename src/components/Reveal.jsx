import { Children, cloneElement, isValidElement, useEffect, useRef, useState } from 'react'

// Título que se arma letra por letra en 3D cada vez que entra en pantalla.
// Respeta <em>, <br/> y cualquier envoltorio: solo parte el texto.
export default function Reveal({ as: Tag = 'h2', className = '', children, step = 18, ...rest }) {
  const ref = useRef(null)
  const [on, setOn] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    // se arma cada vez que entra (bajando o subiendo) y se reinicia al salir de pantalla
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting), { rootMargin: '0px 0px -8% 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  let c = 0
  const split = (node, key) => {
    if (typeof node === 'string') {
      return node.split(/(\s+)/).map((w, k) => {
        if (!w) return null
        if (/^\s+$/.test(w)) return ' '
        return (
          <span className="tw" key={`${key}-${k}`}>
            {[...w].map((ch, j) => <span className="tc" key={j} style={{ '--c': c++ }}>{ch}</span>)}
          </span>
        )
      })
    }
    if (isValidElement(node) && node.props.children != null) {
      return cloneElement(node, { key }, Children.map(node.props.children, (n, i) => split(n, `${key}.${i}`)))
    }
    return node
  }
  const text = (n) => typeof n === 'string' ? n : Array.isArray(n) ? n.map(text).join('') : isValidElement(n) ? (n.type === 'br' ? ' ' : text(n.props.children)) : ''

  return (
    <Tag ref={ref} className={`${className} tr${on ? ' is-in' : ''}`} style={{ '--step': `${step}ms` }} aria-label={text(children).replace(/\s+/g, ' ').trim()} {...rest}>
      <span aria-hidden="true" className="tr__in">{Children.map(children, (n, i) => split(n, i))}</span>
    </Tag>
  )
}
