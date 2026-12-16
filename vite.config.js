import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Sirve el index.html de una carpeta bajo /webs/ (sitios estáticos como /webs/iskra/)
const websFolderIndex = {
  name: 'webs-folder-index',
  configureServer(s) {
    s.middlewares.use((req, _res, next) => {
      const [p, q] = (req.url || '').split('?')
      if (p.startsWith('/webs/') && p.endsWith('/')) req.url = p + 'index.html' + (q ? '?' + q : '')
      next()
    })
  },
}

export default defineConfig({
  plugins: [react(), websFolderIndex],
  base: './',
})
