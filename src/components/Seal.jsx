import { useId } from 'react'

// Logo "Sello": nombre, rol y ciudad alrededor de la chispa.
// El aro y el texto usan currentColor; la chispa usa --seal-spark (naranja por defecto).
export default function Seal({ size = 40, className = '', text = 'ALEXIS · DEV · FULL STACK · LIMA ·', title = 'ALEXIS.DEV' }) {
  const id = useId().replace(/:/g, '')
  return (
    <svg className={`seal ${className}`} width={size} height={size} viewBox="0 0 120 120" role="img" aria-label={title}>
      <defs>
        <path id={`sa${id}`} d="M60 60m-42 0a42 42 0 1 1 84 0a42 42 0 1 1-84 0" />
        <mask id={`sm${id}`}><circle className="seal__mask" cx="60" cy="60" r="42" fill="none" stroke="#fff" strokeWidth="22" pathLength="100" transform="rotate(-180 60 60)" /></mask>
      </defs>
      <circle className="seal__ring" cx="60" cy="60" r="57" fill="none" stroke="currentColor" strokeWidth="1.6" pathLength="100" />
      <g className="seal__txt" mask={`url(#sm${id})`}>
        <text fontSize="9" fill="currentColor" style={{ fontFamily: 'var(--f-m)' }}>
          <textPath href={`#sa${id}`} textLength="258" lengthAdjust="spacing">{text}</textPath>
        </text>
      </g>
      <path className="seal__spark" d="M60 38 65.5 54.5 82 60 65.5 65.5 60 82 54.5 65.5 38 60 54.5 54.5Z" />
    </svg>
  )
}
