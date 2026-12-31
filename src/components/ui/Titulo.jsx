import Reveal from './Reveal'

// Cabecera única de todas las secciones: nombre en una etiqueta de papel, título a la izquierda y frase a la derecha.
// Las secciones con dos partes (p. ej. Skills y Certificaciones) se distinguen con `sub`.
export default function Titulo({ k, sub, children, lead, side }) {
  return (
    <header className="ti">
      <p className="ti__k"><b>{sub || k}</b></p>
      <Reveal className="ti__t">{children}</Reveal>
      {lead && <p className="ti__p">{lead}</p>}
      {side && <div className="ti__side">{side}</div>}
    </header>
  )
}
