import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'
import './estilo.css'
import './lib/vuesax/index.js'

// Al recargar, siempre empezar desde el inicio (sin recordar el scroll ni el #ancla)
if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
// (excepto /#perfil, que entra directo al portafolio)
if (location.hash && location.hash !== '#perfil') history.replaceState(null, '', location.pathname + location.search)
window.scrollTo(0, 0)
window.addEventListener('beforeunload', () => window.scrollTo(0, 0))

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
