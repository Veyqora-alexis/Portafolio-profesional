import Reveal from './Reveal'

// Cabecera única de todas las secciones: número del menú, nombre, título a la izquierda y frase a la derecha.
// Las secciones con dos partes (p. ej. Skills y Certificaciones) comparten número y se distinguen con `sub`.
export default function Titulo({ n, k, sub, children, lead, side }) {
  return (
    <header className="ti">
      <p className="ti__k"><b>{n}</b><span>{k}</span>{sub && <span className="ti__sub">{sub}</span>}</p>
      <Reveal className="ti__t">{children}</Reveal>
      {lead && <p className="ti__p">{lead}</p>}
      {side && <div className="ti__side">{side}</div>}
    </header>
  )
}
