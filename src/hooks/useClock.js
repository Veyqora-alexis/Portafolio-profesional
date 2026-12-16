import { useEffect, useState } from 'react'

const fmt = new Intl.DateTimeFormat('es-PE', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'America/Lima' })

// Hora local de Lima, actualizada cada 15 s.
export default function useClock() {
  const [now, setNow] = useState(() => fmt.format(new Date()))
  useEffect(() => {
    const id = setInterval(() => setNow(fmt.format(new Date())), 15000)
    return () => clearInterval(id)
  }, [])
  return now
}
