// Mini mundo isométrico — motor en Canvas 2D, sin librerías.
// Coordenadas del mundo: x avanza por la pared derecha, y por la pared izquierda, z hacia arriba.

const TW = 64 // ancho de baldosa en px
const TH = 32 // alto de baldosa en px
const ZS = 34 // px por unidad de altura
const L = 32 // px locales por unidad al dibujar sobre una pared o cara
const N = 13 // el cuarto mide N x N baldosas
const DEPTH = 1.7 // alto del cubo bajo el piso
const H = 3.3 // altura de las paredes
const R = 0.26 // radio del personaje
const SPEED = 3.1 // baldosas por segundo
const NEAR = 1.0 // distancia para poder abrir un objeto
const ORANGE = '#ff6a2b'
const FONT = 'Geist, system-ui, sans-serif'
const MONO = '"Geist Mono", ui-monospace, monospace'

// Paletas del universo (fondo, cubo, paredes y neones)
const THEMES = {
  nebula: {
    bg: ['#05031a', '#160a3a'], neb: ['rgba(139,92,246,A)', 'rgba(255,61,242,A)', 'rgba(45,226,230,A)'],
    floor: ['#2a1b5c', '#22164d'], grid: 'rgba(170,130,255,.16)', wallR: '#33236b', wallL: '#2a1d5c', wallTop: '#5a46a8',
    cube: ['#1d1240', '#140c30', '#241650'], edge: ['#2de2e6', '#ff3df2'], acc: '#ff3df2', acc2: '#2de2e6',
    neon: '#ffd1f7', rug: '#3a1a6e', lights: ['#ff3df2', '#2de2e6', '#ffd166', '#a78bfa'],
  },
  aurora: {
    bg: ['#010b14', '#062430'], neb: ['rgba(16,185,129,A)', 'rgba(56,189,248,A)', 'rgba(99,102,241,A)'],
    floor: ['#113540', '#0d2c36'], grid: 'rgba(80,230,200,.16)', wallR: '#154050', wallL: '#113644', wallTop: '#2a6c7c',
    cube: ['#0b2029', '#07161d', '#0e2a34'], edge: ['#34f5c5', '#60a5fa'], acc: '#34f5c5', acc2: '#60a5fa',
    neon: '#c9fff1', rug: '#0f4545', lights: ['#34f5c5', '#60a5fa', '#facc15', '#a78bfa'],
  },
  sunset: {
    bg: ['#0a0507', '#22091f'], neb: ['rgba(255,106,43,A)', 'rgba(236,72,153,A)', 'rgba(124,58,237,A)'],
    floor: ['#3a1844', '#311439'], grid: 'rgba(255,150,130,.16)', wallR: '#452050', wallL: '#3a1a45', wallTop: '#743486',
    cube: ['#25102d', '#1b0b22', '#2e1437'], edge: ['#ff6a2b', '#ec4899'], acc: '#ff6a2b', acc2: '#ec4899',
    neon: '#ffd9c2', rug: '#4a1838', lights: ['#ff6a2b', '#ec4899', '#facc15', '#c084fc'],
  },
}
// Paletas sobrias con el naranja de marca (para comparar)
Object.assign(THEMES, {
  noche: {
    bg: ['#04080f', '#0f1e2e'], neb: ['rgba(255,106,43,A)', 'rgba(30,58,95,A)', 'rgba(94,234,212,A)'],
    floor: ['#17304a', '#132840'], grid: 'rgba(120,170,230,.14)', wallR: '#1e3a5f', wallL: '#183150', wallTop: '#2d5282',
    cube: ['#0d1a29', '#09131f', '#112236'], edge: ['#ff6a2b', '#5EEAD4'], acc: '#ff6a2b', acc2: '#5EEAD4',
    neon: '#ffd9c2', rug: '#3a2016', lights: ['#ff6a2b', '#5EEAD4', '#facc15', '#e0f2fe'],
  },
  grafito: {
    bg: ['#01040c', '#0b1a33'], neb: ['rgba(29,58,138,A)', 'rgba(37,82,170,A)', 'rgba(70,110,190,A)'],
    floor: ['#2a2e36', '#23272e'], grid: 'rgba(255,255,255,.07)', wallR: '#30353f', wallL: '#292d35', wallTop: '#454c59',
    cube: ['#16181d', '#101216', '#1c1f25'], edge: ['#ff6a2b', '#e0f2fe'], acc: '#ff6a2b', acc2: '#5EEAD4',
    neon: '#ffd9c2', rug: '#3a2016', lights: ['#ff6a2b', '#e0f2fe', '#facc15', '#5EEAD4'],
  },
  teal: {
    bg: ['#020f0f', '#0d2a2a'], neb: ['rgba(255,106,43,A)', 'rgba(20,110,110,A)', 'rgba(94,234,212,A)'],
    floor: ['#134040', '#0f3636'], grid: 'rgba(94,234,212,.13)', wallR: '#174a4a', wallL: '#134040', wallTop: '#246a68',
    cube: ['#0a2222', '#071a1a', '#0d2a2a'], edge: ['#ff6a2b', '#5EEAD4'], acc: '#ff6a2b', acc2: '#5EEAD4',
    neon: '#ffd9c2', rug: '#3a2016', lights: ['#ff6a2b', '#5EEAD4', '#facc15', '#e0f2fe'],
  },
})
let T = THEMES.grafito
export const THEME_NAMES = Object.keys(THEMES)
export function setTheme(k) {
  T = THEMES[k] || THEMES.grafito
  floorTex = null
  return T
}
// Estilo de piso: 'cuadros' (original), 'madera' o 'concreto'
let FLOOR = 'madera'
let floorTex = null
export function setFloor(k) {
  if (['cuadros', 'madera', 'concreto'].includes(k)) FLOOR = k
  floorTex = null
}
const WOOD = ['#3d2a1f', '#46301f', '#38261b', '#4b3422', '#412d1f']
function makeFloorTex() {
  const S = 2 // resolución extra para que se vea nítido
  const W = N * L * S
  const cv = document.createElement('canvas')
  cv.width = cv.height = W
  const c = cv.getContext('2d')
  let seed = 7
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
  if (FLOOR === 'madera') {
    // tablones a lo largo, uniones escalonadas y vetas suaves
    const ph = (L * S) / 2.2
    for (let y = 0, row = 0; y < W; y += ph, row++) {
      let x = -rnd() * L * S * 2
      while (x < W) {
        const len = L * S * (2.2 + rnd() * 2.6)
        c.fillStyle = WOOD[(rnd() * WOOD.length) | 0]
        c.fillRect(x, y, len, ph)
        c.strokeStyle = 'rgba(0,0,0,.14)'
        c.lineWidth = 1
        for (let k = 0; k < 3; k++) {
          const yy = y + ph * (0.2 + rnd() * 0.6)
          c.beginPath()
          c.moveTo(x + 4, yy)
          c.bezierCurveTo(x + len * 0.3, yy + (rnd() - 0.5) * 4, x + len * 0.7, yy + (rnd() - 0.5) * 4, x + len - 4, yy)
          c.stroke()
        }
        c.fillStyle = 'rgba(0,0,0,.45)'
        c.fillRect(x, y, 1.5, ph)
        x += len
      }
      c.fillStyle = 'rgba(0,0,0,.4)'
      c.fillRect(0, y, W, 1.5)
      c.fillStyle = 'rgba(255,220,180,.05)'
      c.fillRect(0, y + 1.5, W, 1)
    }
  } else {
    // concreto pulido: losas grandes, manchas suaves y juntas finas
    c.fillStyle = '#2b2e34'
    c.fillRect(0, 0, W, W)
    for (let i = 0; i < 140; i++) {
      const x = rnd() * W, y = rnd() * W, r = 20 + rnd() * 90
      const g = c.createRadialGradient(x, y, 0, x, y, r)
      const v = rnd() > 0.5 ? '255,255,255' : '0,0,0'
      g.addColorStop(0, `rgba(${v},${0.025 + rnd() * 0.03})`)
      g.addColorStop(1, `rgba(${v},0)`)
      c.fillStyle = g
      c.fillRect(x - r, y - r, r * 2, r * 2)
    }
    const slab = (W / N) * 3.25
    c.strokeStyle = 'rgba(0,0,0,.35)'
    c.lineWidth = 1.5
    for (let k = slab; k < W; k += slab) {
      c.beginPath(); c.moveTo(k, 0); c.lineTo(k, W); c.stroke()
      c.beginPath(); c.moveTo(0, k); c.lineTo(W, k); c.stroke()
    }
    // reflejo pulido en diagonal
    const g = c.createLinearGradient(0, 0, W, W)
    g.addColorStop(0, 'rgba(255,255,255,.05)')
    g.addColorStop(0.5, 'rgba(255,255,255,0)')
    g.addColorStop(1, 'rgba(255,255,255,.03)')
    c.fillStyle = g
    c.fillRect(0, 0, W, W)
  }
  return cv
}
const rgba = (hex, a) => {
  const n = parseInt(hex.slice(1), 16)
  return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`
}

// Cada objeto lleva a una sección del portafolio (section = id del <section>)
// Cada objeto lleva a una sección del portafolio (section = id del <section>),
// abre un enlace externo (url) o muestra una tarjeta en el mundo (card)
export const HOTSPOTS = [
  { id: 'home', label: 'Inicio', section: 'inicio' },
  { id: 'projects', label: 'Proyectos', section: 'proyectos' },
  { id: 'about', label: 'Sobre mí', section: 'sobre-mi' },
  { id: 'skills', label: 'Skills', section: 'skills' },
  { id: 'certs', label: 'Certificados', section: 'certificaciones', card: 'certs' },
  { id: 'contact', label: 'Contacto', section: 'contacto' },
  { id: 'social', label: 'Redes', card: 'social' },
  { id: 'veyqora', label: 'Veyqora', card: 'veyqora' },
  { id: 'puzzle', label: 'Rompecabezas', card: 'puzzle' },
  { id: 'music', label: 'Música', card: 'music' },
]
const LABEL = Object.fromEntries(HOTSPOTS.map((h) => [h.id, h.label]))

const iso = (x, y, z = 0) => [((x - y) * TW) / 2, ((x + y) * TH) / 2 - z * ZS]

/* ── utilidades de dibujo ── */

function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16)
  const f = (c) => Math.round(amt < 0 ? c * (1 + amt) : c + (255 - c) * amt)
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`
}

function poly(ctx, pts, fill, stroke, lw = 1) {
  ctx.beginPath()
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
  ctx.closePath()
  if (fill) {
    ctx.fillStyle = fill
    ctx.fill()
  }
  if (stroke) {
    ctx.strokeStyle = stroke
    ctx.lineWidth = lw
    ctx.stroke()
  }
}

// Prisma: se ven la tapa, la cara +y (abajo-izquierda) y la cara +x (abajo-derecha)
function box(ctx, x, y, z, w, d, h, color, o = {}) {
  const top = o.top || color
  const left = o.left || shade(color, -0.38)
  const right = o.right || shade(color, -0.18)
  poly(ctx, [iso(x, y + d, z), iso(x + w, y + d, z), iso(x + w, y + d, z + h), iso(x, y + d, z + h)], left, o.stroke)
  poly(ctx, [iso(x + w, y, z), iso(x + w, y + d, z), iso(x + w, y + d, z + h), iso(x + w, y, z + h)], right, o.stroke)
  poly(ctx, [iso(x, y, z + h), iso(x + w, y, z + h), iso(x + w, y + d, z + h), iso(x, y + d, z + h)], top, o.stroke)
}

function hull({ x, y, z = 0, w, d, h }) {
  return [iso(x, y, z + h), iso(x + w, y, z + h), iso(x + w, y, z), iso(x + w, y + d, z), iso(x, y + d, z), iso(x, y + d, z + h)]
}

// Dibuja sobre un plano vertical. 'y': plano y = cte (avanza en +x). 'x': plano x = cte (avanza en -y).
// Local: X hacia la derecha (L px por unidad), Y hacia abajo desde z0.
function onPlane(ctx, axis, x0, y0, z0, fn) {
  const [ox, oy] = iso(x0, y0, z0)
  ctx.save()
  if (axis === 'y') ctx.transform(TW / 2 / L, TH / 2 / L, 0, ZS / L, ox, oy)
  else ctx.transform(TW / 2 / L, -TH / 2 / L, 0, ZS / L, ox, oy)
  fn(ctx)
  ctx.restore()
}

// Dibuja sobre el piso (z0). Local X a lo largo de +x, Y a lo largo de +y.
function onFloor(ctx, x0, y0, z0, fn) {
  const [ox, oy] = iso(x0, y0, z0)
  ctx.save()
  ctx.transform(TW / 2 / L, TH / 2 / L, -TW / 2 / L, TH / 2 / L, ox, oy)
  fn(ctx)
  ctx.restore()
}

function rr(ctx, x, y, w, h, r, fill) {
  ctx.beginPath()
  if (ctx.roundRect) ctx.roundRect(x, y, w, h, r)
  else ctx.rect(x, y, w, h)
  ctx.fillStyle = fill
  ctx.fill()
}

function circle(ctx, x, y, r, fill) {
  ctx.beginPath()
  ctx.arc(x, y, r, 0, Math.PI * 2)
  ctx.fillStyle = fill
  ctx.fill()
}

function spark(ctx, x, y, s, fill) {
  ctx.beginPath()
  ctx.moveTo(x, y - s)
  ctx.lineTo(x + s * 0.28, y - s * 0.28)
  ctx.lineTo(x + s, y)
  ctx.lineTo(x + s * 0.28, y + s * 0.28)
  ctx.lineTo(x, y + s)
  ctx.lineTo(x - s * 0.28, y + s * 0.28)
  ctx.lineTo(x - s, y)
  ctx.lineTo(x - s * 0.28, y - s * 0.28)
  ctx.closePath()
  ctx.fillStyle = fill
  ctx.fill()
}

function glow(ctx, x, y, r, color, a) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, color.replace('A', a))
  g.addColorStop(1, color.replace('A', 0))
  ctx.fillStyle = g
  ctx.fillRect(x - r, y - r, r * 2, r * 2)
}

/* ── cuarto: piso y paredes ── */

function drawFloor(ctx, t, ch) {
  // el cuerpo del cubo bajo el piso
  box(ctx, -0.22, -0.22, -DEPTH, N + 0.22, N + 0.22, DEPTH, T.cube[0], { left: T.cube[1], right: T.cube[2] })
  const circuit = (c, len) => {
    c.strokeStyle = rgba(T.edge[0], 0.18)
    c.lineWidth = 1
    for (let i = 0; i < 4; i++) {
      c.beginPath()
      c.moveTo(0, 10 + i * 12)
      for (let x = 0; x < len; x += 40) c.lineTo(x + 20, 10 + i * 12 + ((x / 40 + i) % 2 ? 4 : 0))
      c.stroke()
    }
    for (let i = 0; i < len; i += 26) {
      const k = (Math.sin(t * 2 + i * 0.13) + 1) / 2
      circle(c, i + 8, 10 + ((i / 26) % 4) * 12, 1.4, rgba(T.edge[(i / 26) % 2 | 0], 0.25 + k * 0.6))
    }
  }
  onPlane(ctx, 'y', -0.22, N, 0, (c) => circuit(c, (N + 0.22) * L))
  onPlane(ctx, 'x', N, N, 0, (c) => circuit(c, (N + 0.22) * L))
  if (FLOOR !== 'cuadros') {
    if (!floorTex) floorTex = makeFloorTex()
    onFloor(ctx, 0, 0, 0, (c) => {
      c.drawImage(floorTex, 0, 0, N * L, N * L)
      // luz suave bajo el personaje (sin cuadrícula)
      const px = ch.x * L, py = ch.y * L, r = 2.2 * L
      const g = c.createRadialGradient(px, py, 0, px, py, r)
      g.addColorStop(0, rgba(T.acc, 0.16))
      g.addColorStop(1, rgba(T.acc, 0))
      c.fillStyle = g
      c.fillRect(px - r, py - r, r * 2, r * 2)
      // sombra cálida en las esquinas junto a las paredes
      const s1 = c.createLinearGradient(0, 0, 0, L * 1.2)
      s1.addColorStop(0, 'rgba(0,0,0,.35)'); s1.addColorStop(1, 'rgba(0,0,0,0)')
      c.fillStyle = s1; c.fillRect(0, 0, N * L, L * 1.2)
      const s2 = c.createLinearGradient(0, 0, L * 1.2, 0)
      s2.addColorStop(0, 'rgba(0,0,0,.35)'); s2.addColorStop(1, 'rgba(0,0,0,0)')
      c.fillStyle = s2; c.fillRect(0, 0, L * 1.2, N * L)
    })
  } else for (let i = 0; i < N; i++) {
    for (let j = 0; j < N; j++) {
      poly(ctx, [iso(i, j), iso(i + 1, j), iso(i + 1, j + 1), iso(i, j + 1)], (i + j) % 2 ? T.floor[0] : T.floor[1], T.grid, 0.6)
      // onda de luz que recorre el piso y rastro bajo el personaje
      const wave = Math.max(0, Math.sin(t * 1.4 - (i + j) * 0.45)) ** 6 * 0.1
      const d = Math.hypot(i + 0.5 - ch.x, j + 0.5 - ch.y)
      const near = Math.max(0, 1 - d / 2.4) * 0.22
      if (wave + near > 0.01) poly(ctx, [iso(i, j), iso(i + 1, j), iso(i + 1, j + 1), iso(i, j + 1)], rgba(T.acc2, wave + near))
    }
  }
  // alfombra
  onFloor(ctx, 4.6, 4.8, 0, (c) => {
    const w = 3.8 * L, d = 3.4 * L
    rr(c, 0, 0, w, d, 10, T.rug)
    c.strokeStyle = rgba(T.acc, 0.7)
    c.lineWidth = 1.5
    c.setLineDash([6, 5])
    c.lineDashOffset = -t * 8
    c.strokeRect(8, 8, w - 16, d - 16)
    c.setLineDash([])
    c.strokeStyle = rgba(T.acc2, 0.3)
    c.strokeRect(14, 14, w - 28, d - 28)
    c.fillStyle = 'rgba(255,255,255,.1)'
    c.font = `700 15px ${FONT}`
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillText('</>  FULL STACK', w / 2, d / 2)
    spark(c, w / 2, d / 2 - 20, 6, rgba(T.acc2, 0.6))
  })
}

function wallLights(c, len) {
  // guirnalda de focos colgando
  c.strokeStyle = 'rgba(255,255,255,.18)'
  c.lineWidth = 0.8
  c.beginPath()
  const seg = 40
  for (let s = 0; s < len; s += seg) {
    c.moveTo(s, 6)
    c.quadraticCurveTo(s + seg / 2, 18, s + seg, 6)
  }
  c.stroke()
  for (let s = 0; s < len; s += seg / 4) {
    const k = (s % seg) / seg
    const yy = 6 + 4 * k * (1 - k) * 6 + 2.5
    const col = T.lights[Math.round(s / 10) % T.lights.length]
    const tw = 0.55 + 0.45 * Math.sin(performance.now() / 400 + s)
    c.save()
    c.globalAlpha = tw
    c.shadowColor = col
    c.shadowBlur = 8
    circle(c, s, yy, 1.8, col)
    c.restore()
  }
}

function drawWalls(ctx, t, hl) {
  // pared derecha (y = 0) y pared izquierda (x = 0)
  box(ctx, -0.22, -0.22, 0, N + 0.22, 0.22, H, T.wallR, { left: T.wallR, right: T.wallL, top: T.wallTop })
  box(ctx, -0.22, 0, 0, 0.22, N, H, T.wallL, { right: T.wallL, left: T.wallR, top: T.wallTop })

  // ── pared derecha ──
  onPlane(ctx, 'y', 0, 0, H, (c) => {
    const len = N * L, hh = H * L
    c.fillStyle = 'rgba(255,255,255,.025)'
    for (let s = L; s < len; s += L) c.fillRect(s, 0, 1, hh)
    c.fillStyle = rgba(T.acc2, 0.6)
    c.fillRect(0, hh - 2, len, 1.2)

    // letrero de neón
    const cx = 7.8 * L, cy = 0.95 * L
    rr(c, cx - 76, cy - 15, 152, 30, 6, '#121214')
    c.strokeStyle = 'rgba(255,255,255,.08)'
    c.lineWidth = 1
    c.strokeRect(cx - 76, cy - 15, 152, 30)
    const flick = Math.sin(t * 23) > 0.96 || (t % 7 > 6.7 && t % 7 < 6.82) ? 0.35 : 1
    c.save()
    c.globalAlpha = flick
    c.shadowColor = T.acc
    c.shadowBlur = 16
    c.fillStyle = T.neon
    c.font = `800 19px ${FONT}`
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillText('ALEXIS.DEV', cx + 6, cy + 1)
    spark(c, cx - 62, cy + 1, 7, T.acc2)
    c.restore()

    // reloj con la hora de Lima
    const kx = 11.3 * L, ky = 1.15 * L
    circle(c, kx, ky, 12, '#e9e9e9')
    circle(c, kx, ky, 10.5, '#151517')
    const now = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Lima' }))
    const hA = ((now.getHours() % 12) + now.getMinutes() / 60) * (Math.PI / 6)
    const mA = now.getMinutes() * (Math.PI / 30)
    c.strokeStyle = '#e9e9e9'
    c.lineWidth = 1.6
    c.beginPath()
    c.moveTo(kx, ky)
    c.lineTo(kx + Math.sin(hA) * 5.5, ky - Math.cos(hA) * 5.5)
    c.stroke()
    c.strokeStyle = ORANGE
    c.lineWidth = 1
    c.beginPath()
    c.moveTo(kx, ky)
    c.lineTo(kx + Math.sin(mA) * 8.5, ky - Math.cos(mA) * 8.5)
    c.stroke()
    c.fillStyle = 'rgba(255,255,255,.35)'
    c.font = `500 5px ${MONO}`
    c.textAlign = 'center'
    c.fillText('LIMA', kx, ky + 19)

    wallLights(c, len)
  })

  // ── pared izquierda (se lee de y = N hacia y = 0) ──
  onPlane(ctx, 'x', 0, N, H, (c) => {
    const len = N * L, hh = H * L
    const X = (y) => (N - y) * L
    const Y = (z) => (H - z) * L
    c.fillStyle = 'rgba(255,255,255,.02)'
    for (let s = L; s < len; s += L) c.fillRect(s, 0, 1, hh)
    c.fillStyle = rgba(T.acc2, 0.6)
    c.fillRect(0, hh - 2, len, 1.2)

    // ventana: Lima de noche
    const wx = X(2.25), wy = Y(2.85), ww = 1.6 * L, wh = 1.5 * L
    rr(c, wx - 3, wy - 3, ww + 6, wh + 6, 3, '#2d2d33')
    const sky = c.createLinearGradient(0, wy, 0, wy + wh)
    sky.addColorStop(0, '#0b0d1c')
    sky.addColorStop(1, '#2a1a24')
    c.fillStyle = sky
    c.fillRect(wx, wy, ww, wh)
    circle(c, wx + ww * 0.72, wy + 11, 5, '#f1e7d0')
    circle(c, wx + ww * 0.72 + 2.5, wy + 9.5, 4.2, '#13142a')
    for (let i = 0; i < 9; i++) {
      const a = 0.3 + 0.5 * Math.abs(Math.sin(t * 1.3 + i * 2.1))
      c.fillStyle = `rgba(255,255,255,${a})`
      c.fillRect(wx + ((i * 37) % ww), wy + ((i * 13) % 18) + 2, 1, 1)
    }
    const bld = [[0, 18], [8, 26], [15, 14], [21, 30], [30, 20], [37, 24], [44, 16]]
    bld.forEach(([bx, bh], i) => {
      c.fillStyle = '#0a0a10'
      c.fillRect(wx + bx, wy + wh - bh, 8, bh)
      c.fillStyle = 'rgba(255,190,120,.7)'
      for (let k = 0; k < 3; k++) if ((i + k) % 2 === 0) c.fillRect(wx + bx + 2 + (k % 2) * 3, wy + wh - bh + 4 + k * 5, 1.5, 1.5)
    })
    c.fillStyle = '#2d2d33'
    c.fillRect(wx + ww / 2 - 1, wy, 2, wh)
    c.fillRect(wx, wy + wh / 2 - 1, ww, 2)

    // marcos con tus certificados reales (miniaturas en /public/certificados)
    let fx = X(6.3)
    CERTS.forEach((cert, i) => {
      const fw = (cert.wide ? 1.25 : 0.72) * L, fh = (cert.wide ? 0.85 : 1.02) * L
      const fy = Y(2.25) - fh / 2
      c.save()
      if (hl === 'certs') {
        c.shadowColor = T.acc
        c.shadowBlur = 16
      }
      rr(c, fx - 2.5, fy - 2.5, fw + 5, fh + 5, 2, hl === 'certs' ? T.acc : '#2a2030')
      c.restore()
      c.fillStyle = '#f4f2ee'
      c.fillRect(fx, fy, fw, fh)
      const img = cert.img
      if (img.complete && img.naturalWidth) {
        const k = Math.min((fw - 3) / img.naturalWidth, (fh - 3) / img.naturalHeight)
        const iw = img.naturalWidth * k, ih = img.naturalHeight * k
        c.drawImage(img, fx + (fw - iw) / 2, fy + (fh - ih) / 2, iw, ih)
      } else {
        c.fillStyle = '#1a1a1a'
        c.textAlign = 'center'
        c.font = `700 5px ${FONT}`
        c.fillText(cert.label, fx + fw / 2, fy + fh / 2)
      }
      // destello que cruza el vidrio del marco
      const sweep = ((t * 0.35 + i * 0.22) % 1.6) - 0.3
      if (sweep > 0 && sweep < 1) {
        c.save()
        c.beginPath()
        c.rect(fx, fy, fw, fh)
        c.clip()
        const sx = fx + sweep * (fw + 20) - 10
        const g = c.createLinearGradient(sx - 8, 0, sx + 8, 0)
        g.addColorStop(0, 'rgba(255,255,255,0)')
        g.addColorStop(0.5, 'rgba(255,255,255,.55)')
        g.addColorStop(1, 'rgba(255,255,255,0)')
        c.fillStyle = g
        c.fillRect(sx - 8, fy, 16, fh)
        c.restore()
      }
      fx += fw + 0.15 * L
    })

    // terminal en la pared: comandos de un día de trabajo full stack
    {
      const tx = X(11.35), ty = Y(2.85), tw = 2.3 * L, th = 1.45 * L
      rr(c, tx - 2, ty - 2, tw + 4, th + 4, 3, '#2a2030')
      rr(c, tx, ty, tw, th, 2, '#0b0910')
      c.fillStyle = '#1b1622'
      c.fillRect(tx, ty, tw, 6)
      ;['#ff5f57', '#febc2e', '#28c840'].forEach((col, i) => circle(c, tx + 4 + i * 4, ty + 3, 1.2, col))
      const lines = [
        ['$ git checkout -b feat/api', '#e9e9e9'], ['$ npm run dev', '#e9e9e9'], ['  VITE ready in 312 ms', '#4ade80'],
        ['$ mvn spring-boot:run', '#e9e9e9'], ['  Tomcat started on :8080', '#4ade80'], ['$ docker compose up -d', '#e9e9e9'],
        ['  ✔ mysql  ✔ api  ✔ web', '#4ade80'], ['$ git push origin main', '#e9e9e9'], ['  → deploy OK ✦', T.acc],
      ]
      const shown = Math.floor(t * 1.2) % (lines.length + 4)
      c.font = `500 3.4px ${MONO}`
      c.textAlign = 'left'
      const start = Math.max(0, Math.min(shown, lines.length) - 8)
      for (let i = start; i < Math.min(shown, lines.length); i++) {
        c.fillStyle = lines[i][1]
        c.fillText(lines[i][0], tx + 3, ty + 11 + (i - start) * 4.6)
      }
      if (Math.floor(t * 2) % 2) {
        c.fillStyle = T.acc2
        c.fillRect(tx + 3, ty + 8.5 + (Math.min(shown, lines.length) - start) * 4.6, 2, 3)
      }
    }

    // póster Veyqora
    const px = X(12.75), py = Y(2.85), pw = 1.05 * L, ph = 1.55 * L
    const pg = c.createLinearGradient(0, py, 0, py + ph)
    pg.addColorStop(0, '#1b1b22')
    pg.addColorStop(1, '#3a1c10')
    c.save()
    if (hl === 'veyqora') {
      c.shadowColor = ORANGE
      c.shadowBlur = 16
    }
    rr(c, px, py, pw, ph, 2, pg)
    c.restore()
    c.strokeStyle = 'rgba(255,255,255,.15)'
    c.strokeRect(px + 3, py + 3, pw - 6, ph - 6)
    c.save()
    c.shadowColor = ORANGE
    c.shadowBlur = 8
    c.strokeStyle = ORANGE
    c.lineWidth = 1.4
    c.beginPath()
    c.moveTo(px + pw / 2 - 9, py + 12)
    c.lineTo(px + pw / 2, py + 26)
    c.lineTo(px + pw / 2 + 9, py + 12)
    c.stroke()
    c.restore()
    c.fillStyle = '#eee'
    c.textAlign = 'center'
    c.font = `800 6px ${FONT}`
    c.fillText('VEYQORA', px + pw / 2, py + 37)
    c.fillStyle = 'rgba(255,255,255,.5)'
    c.font = `500 4px ${MONO}`
    c.fillText('DEV STUDIO', px + pw / 2, py + 43)

    wallLights(c, len)
  })
}

/* ── certificados ── */

const BASE = (import.meta.env && import.meta.env.BASE_URL) || './'
const CERTS = [
  { file: 'devnet-associate', label: 'DevNet Associate', wide: true },
  { file: 'packet-tracer', label: 'Packet Tracer', wide: true },
  { file: 'it-essentials', label: 'IT Essentials', wide: false },
].map((c) => {
  const img = typeof Image !== 'undefined' ? new Image() : {}
  img.src = `${BASE}certificados/${c.file}-mini.jpg`
  return { ...c, img }
})

/* ── objetos ── */

const TECH = [
  ['#2496ed', 'DK', '#fff'], ['#00758f', 'SQL', '#fff'], ['#61dafb', 'Re', '#111'], ['#f7df1e', 'JS', '#111'],
  ['#3178c6', 'TS', '#fff'], ['#f89820', 'Jv', '#111'], ['#68a063', 'Nd', '#fff'], ['#3776ab', 'Py', '#ffd43b'],
  ['#f05032', 'Git', '#fff'], ['#38bdf8', 'Tw', '#111'],
]

function techCube(ctx, x, y, z, s, [col, label, ink]) {
  box(ctx, x, y, z, s, s, s, col)
  onPlane(ctx, 'y', x, y + s, z + s, (c) => {
    c.fillStyle = ink
    c.font = `800 ${label.length > 2 ? 4.6 : 5.6}px ${FONT}`
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillText(label, (s * L) / 2, (s * L) / 2 + 0.5)
  })
}

function drawPlant(ctx, o, t) {
  box(ctx, o.x + 0.1, o.y + 0.1, 0, 0.4, 0.4, 0.45, '#2b2b30')
  const [cx, cy] = iso(o.x + 0.3, o.y + 0.3, 0.45)
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI / 2 + (i - 4) * 0.3 + Math.sin(t * 1.4 + i) * 0.03
    const len = 22 + ((i * 7) % 3) * 6
    const tx = cx + Math.cos(a) * len, ty = cy + Math.sin(a) * len
    ctx.beginPath()
    ctx.moveTo(cx, cy)
    ctx.quadraticCurveTo(cx + Math.cos(a - 0.5) * len * 0.6, cy + Math.sin(a - 0.5) * len * 0.6, tx, ty)
    ctx.quadraticCurveTo(cx + Math.cos(a + 0.5) * len * 0.6, cy + Math.sin(a + 0.5) * len * 0.6, cx, cy)
    ctx.fillStyle = i % 2 ? '#2f6b3d' : '#3f8a4f'
    ctx.fill()
  }
}

function drawShelf(ctx, o) {
  const { x, y, w, d } = o
  box(ctx, x, y, 0, w, 0.06, 2.5, '#211a15')
  box(ctx, x, y, 0, 0.08, d, 2.5, '#3a2c22')
  const levels = [0, 0.82, 1.64]
  const fill = [
    [TECH[0], 'b', 'b', 'b', TECH[1]],
    [TECH[2], TECH[3], 'b', TECH[4]],
    [TECH[5], TECH[6], TECH[7], 'b', TECH[8]],
  ]
  const books = ['#3a3a40', ORANGE, '#e9e9e9', '#5b4636', '#2e3c52']
  levels.forEach((z, li) => {
    box(ctx, x, y, z, w, d, 0.08, '#4a382a')
    let px = x + 0.16
    let bi = li
    fill[li].forEach((it) => {
      if (it === 'b') {
        const bh = 0.45 + ((bi * 13) % 3) * 0.08
        box(ctx, px, y + 0.15, z + 0.08, 0.12, 0.45, bh, books[bi++ % books.length])
        px += 0.15
      } else {
        techCube(ctx, px, y + 0.25, z + 0.08, 0.34, it)
        px += 0.42
      }
    })
  })
  box(ctx, x, y, 2.42, w, d, 0.08, '#4a382a')
  // arriba: parlante y una taza de lápices
  box(ctx, x + 0.2, y + 0.15, 2.5, 0.35, 0.35, 0.5, '#1d1d21')
  const [sx, sy] = iso(x + 0.375, y + 0.5, 2.75)
  circle(ctx, sx - 5, sy, 3.5, '#333')
  techCube(ctx, x + 1.4, y + 0.2, 2.5, 0.34, TECH[9])
  box(ctx, x + w - 0.08, y, 0, 0.08, d, 2.5, '#3a2c22')
}

function drawDesk(ctx, o, t) {
  const { x, y, w, d } = o
  const leg = (lx, ly) => box(ctx, lx, ly, 0, 0.1, 0.1, 0.85, '#2a2a2e')
  leg(x + 0.05, y + 0.05)
  leg(x + w - 0.15, y + 0.05)
  // torre de la PC
  box(ctx, x + w - 0.8, y + 0.2, 0, 0.45, 0.8, 0.8, '#18181b')
  onPlane(ctx, 'y', x + w - 0.8, y + 1.0, 0.8, (c) => {
    c.save()
    c.shadowColor = ORANGE
    c.shadowBlur = 6
    c.fillStyle = ORANGE
    c.fillRect(2, 3, 10, 1.2)
    circle(c, 4, 9, 1.2, '#4ade80')
    c.restore()
  })
  leg(x + 0.05, y + d - 0.15)
  leg(x + w - 0.15, y + d - 0.15)
  box(ctx, x, y, 0.85, w, d, 0.08, '#30271f', { top: '#3b3027' })
  // luz led bajo el borde
  onPlane(ctx, 'y', x, y + d, 0.85, (c) => {
    c.save()
    c.shadowColor = ORANGE
    c.shadowBlur = 8
    c.fillStyle = 'rgba(255,106,43,.8)'
    c.fillRect(2, 2.2, w * L - 4, 0.8)
    c.restore()
  })

  // monitores
  const mon = (mx, kind) => {
    box(ctx, mx + 0.35, y + 0.18, 0.93, 0.45, 0.35, 0.03, '#26262a')
    box(ctx, mx + 0.52, y + 0.26, 0.93, 0.12, 0.1, 0.38, '#26262a')
    box(ctx, mx, y + 0.3, 1.22, 1.2, 0.07, 0.75, '#121214')
    onPlane(ctx, 'y', mx, y + 0.37, 1.97, (c) => {
      const sw = 1.2 * L, sh = 0.75 * L
      c.fillStyle = '#0d0f14'
      c.fillRect(1.5, 1.5, sw - 3, sh - 3)
      if (kind === 0) {
        const cols = [ORANGE, '#e9e9e9', '#7dd3fc', '#4ade80', '#a3a3a3']
        for (let i = 0; i < 6; i++) {
          const k = (i + Math.floor(t * 1.5)) % 9
          c.fillStyle = cols[k % cols.length]
          c.globalAlpha = 0.85
          c.fillRect(3 + (k % 3) * 2.5, 3.5 + i * 3.2, 6 + ((k * 7) % 16), 1.4)
        }
        c.globalAlpha = 1
        if (Math.floor(t * 2) % 2) {
          c.fillStyle = '#fff'
          c.fillRect(4, 3.5 + 5 * 3.2, 2, 1.6)
        }
      } else {
        c.fillStyle = 'rgba(255,255,255,.4)'
        c.font = `600 3.6px ${MONO}`
        c.fillText('PROYECTOS · 10', 3.5, 6)
        for (let i = 0; i < 6; i++) {
          const bh = 4 + Math.abs(Math.sin(i * 1.7 + t * 0.8)) * 10
          c.fillStyle = i === 3 ? ORANGE : 'rgba(255,106,43,.45)'
          c.fillRect(4 + i * 5.5, sh - 4 - bh, 3.6, bh)
        }
      }
    })
  }
  mon(x + 0.4, 0)
  mon(x + 1.75, 1)
  // teclado, mouse y taza
  box(ctx, x + 1.1, y + 0.78, 0.93, 1.0, 0.28, 0.03, '#26262a', { top: '#2f2f34' })
  box(ctx, x + 2.3, y + 0.82, 0.93, 0.12, 0.18, 0.04, '#2f2f34')
  box(ctx, x + 3.05, y + 0.55, 0.93, 0.2, 0.2, 0.22, '#e9e9e9')
  const [mx, my] = iso(x + 3.15, y + 0.65, 1.2)
  ctx.strokeStyle = 'rgba(255,255,255,.25)'
  ctx.lineWidth = 1
  for (let i = 0; i < 2; i++) {
    const ph = (t * 0.6 + i * 0.5) % 1
    ctx.globalAlpha = 1 - ph
    ctx.beginPath()
    ctx.moveTo(mx - 2 + i * 4, my - ph * 14)
    ctx.quadraticCurveTo(mx + 2 + i * 4, my - 5 - ph * 14, mx - 2 + i * 4, my - 10 - ph * 14)
    ctx.stroke()
  }
  ctx.globalAlpha = 1
}

function drawChair(ctx, o) {
  const { x, y } = o
  box(ctx, x + 0.12, y + 0.12, 0.02, 0.56, 0.56, 0.05, '#2a2a2e')
  box(ctx, x + 0.36, y + 0.36, 0.07, 0.08, 0.08, 0.38, '#3a3a40')
  box(ctx, x + 0.08, y + 0.08, 0.45, 0.64, 0.58, 0.12, '#1d1d20')
  box(ctx, x + 0.08, y + 0.6, 0.5, 0.64, 0.14, 1.0, '#1d1d20')
  onPlane(ctx, 'y', x + 0.08, y + 0.74, 1.5, (c) => {
    c.fillStyle = ORANGE
    c.fillRect(0.12 * L, 0, 0.1 * L, 0.95 * L)
    c.fillRect(0.42 * L, 0, 0.1 * L, 0.95 * L)
  })
}

function drawLamp(ctx, o, t) {
  const { x, y } = o
  box(ctx, x + 0.12, y + 0.12, 0, 0.36, 0.36, 0.05, '#2a2a2e')
  box(ctx, x + 0.27, y + 0.27, 0.05, 0.06, 0.06, 1.9, '#3a3a40')
  box(ctx, x + 0.08, y + 0.08, 1.85, 0.44, 0.44, 0.38, '#f2e6d0', { left: '#d8c6a6', right: '#eadbbd' })
  const [gx, gy] = iso(x + 0.3, y + 0.3, 1.95)
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  glow(ctx, gx, gy, 70 + Math.sin(t * 2) * 2, 'rgba(255,170,90,A)', 0.22)
  ctx.restore()
}

function drawCabinet(ctx, o) {
  const { x, y, w, d } = o
  box(ctx, x, y, 0, w, d, 0.85, '#1f1f23', { top: '#2a2a2f' })
  onPlane(ctx, 'x', x + w, y + d, 0.85, (c) => {
    const len = d * L, hh = 0.85 * L
    c.strokeStyle = 'rgba(0,0,0,.45)'
    c.lineWidth = 1
    for (let i = 1; i < 3; i++) {
      c.beginPath()
      c.moveTo((len / 3) * i, 2)
      c.lineTo((len / 3) * i, hh - 2)
      c.stroke()
    }
    for (let i = 0; i < 3; i++) {
      c.fillStyle = ORANGE
      c.fillRect((len / 3) * i + len / 6 - 6, 7, 12, 1.6)
    }
  })
  // trofeos encima
  const trophy = (ty) => {
    box(ctx, x + 0.25, ty, 0.85, 0.3, 0.3, 0.1, '#2c2c30')
    const [tx, tz] = iso(x + 0.4, ty + 0.15, 0.95)
    ctx.fillStyle = '#e8b04a'
    ctx.fillRect(tx - 1.5, tz - 8, 3, 8)
    ctx.beginPath()
    ctx.moveTo(tx - 8, tz - 22)
    ctx.lineTo(tx + 8, tz - 22)
    ctx.quadraticCurveTo(tx + 7, tz - 8, tx, tz - 8)
    ctx.quadraticCurveTo(tx - 7, tz - 8, tx - 8, tz - 22)
    ctx.fill()
    ctx.fillStyle = '#ffd98a'
    ctx.fillRect(tx - 6, tz - 21, 3, 6)
  }
  trophy(y + 0.4)
  box(ctx, x + 0.2, y + 1.55, 0.85, 0.42, 0.55, 0.06, '#e9e9e9')
  box(ctx, x + 0.22, y + 1.58, 0.91, 0.42, 0.55, 0.06, ORANGE)
  box(ctx, x + 0.2, y + 1.55, 0.97, 0.42, 0.55, 0.06, '#2e3c52')
  trophy(y + 2.9)
}

function drawArcade(ctx, o, t) {
  const { x, y } = o
  box(ctx, x, y, 0, 1, 1, 1.0, '#1a1a1f')
  box(ctx, x, y, 1.0, 0.62, 1, 1.15, '#1a1a1f')
  box(ctx, x + 0.62, y, 1.0, 0.38, 1, 0.12, '#26262c', { top: '#2e2e35' })
  const btn = (bx, by, col) => {
    const [px, py] = iso(bx, by, 1.12)
    ctx.beginPath()
    ctx.ellipse(px, py, 3, 1.6, 0, 0, Math.PI * 2)
    ctx.fillStyle = col
    ctx.fill()
  }
  btn(x + 0.8, y + 0.3, ORANGE)
  btn(x + 0.8, y + 0.55, '#e9e9e9')
  btn(x + 0.8, y + 0.75, ORANGE)
  // pantalla
  onPlane(ctx, 'x', x + 0.62, y + 1, 2.05, (c) => {
    const sw = 1 * L, sh = 0.95 * L
    c.fillStyle = '#0a0806'
    c.fillRect(3, 0, sw - 6, sh - 3)
    c.save()
    c.shadowColor = ORANGE
    c.shadowBlur = 10
    c.fillStyle = ORANGE
    c.font = `800 7px ${FONT}`
    c.textAlign = 'center'
    c.fillText('ALEXIS', sw / 2, 13)
    c.restore()
    for (let i = 0; i < 5; i++) {
      const ph = (t * 0.5 + i * 0.23) % 1
      c.fillStyle = `rgba(255,${120 + i * 20},60,${1 - ph})`
      c.fillRect(6 + ((i * 11) % 20), sh - 6 - ph * 14, 1.5, 1.5)
    }
    c.fillStyle = 'rgba(255,255,255,.55)'
    c.font = `500 3.6px ${MONO}`
    c.textAlign = 'center'
    c.fillText(Math.floor(t * 1.6) % 2 ? 'SOBRE MÍ' : '', sw / 2, 22)
  })
  // marquesina
  box(ctx, x, y, 2.15, 0.78, 1, 0.3, '#ff6a2b', { right: '#ff7d45', left: '#c4501f', top: '#ff9a6a' })
  onPlane(ctx, 'x', x + 0.78, y + 1, 2.45, (c) => {
    c.fillStyle = '#1a0d06'
    c.font = `800 6.5px ${FONT}`
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillText('P1', L / 2, 0.3 * L / 2 + 0.5)
  })
  onPlane(ctx, 'y', x, y + 1, 2.0, (c) => {
    c.fillStyle = ORANGE
    c.beginPath()
    c.moveTo(0, 10)
    c.lineTo(0.62 * L, 2)
    c.lineTo(0.62 * L, 8)
    c.lineTo(0, 16)
    c.fill()
  })
}

function drawMailbox(ctx, o, t) {
  const { x, y } = o
  box(ctx, x + 0.25, y + 0.25, 0, 0.1, 0.1, 1.0, '#3a2c22')
  box(ctx, x + 0.02, y + 0.1, 1.0, 0.56, 0.4, 0.34, ORANGE, { top: '#ff8a5a', right: '#e85a20', left: '#b8451a' })
  onPlane(ctx, 'y', x + 0.02, y + 0.5, 1.34, (c) => {
    c.fillStyle = '#1a0d06'
    c.font = `800 9px ${FONT}`
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillText('@', 0.56 * L / 2, 0.34 * L / 2 + 0.5)
  })
  onPlane(ctx, 'x', x + 0.58, y + 0.5, 1.34, (c) => {
    c.fillStyle = 'rgba(0,0,0,.5)'
    c.fillRect(3, 4, 0.4 * L - 6, 1.5)
    // carta asomando
    const up = Math.sin(t * 2) * 1.2
    c.fillStyle = '#f4f1ea'
    c.fillRect(5, 0.5 + up, 0.4 * L - 10, 4)
  })
  // banderita
  const raise = 0.35 + Math.sin(t * 1.5) * 0.02
  box(ctx, x + 0.48, y + 0.5, 1.05, 0.04, 0.04, raise, '#ececec')
  box(ctx, x + 0.48, y + 0.5, 1.05 + raise - 0.12, 0.2, 0.03, 0.12, '#e11d48')
}


function drawDoor(ctx, o, t) {
  // puerta en la pared derecha: lleva a la portada (Inicio)
  onPlane(ctx, 'y', o.x, 0.01, 2.35, (c) => {
    const w = o.w * L, h = 2.35 * L
    rr(c, 0, 0, w, h, 2, '#5a5a62')
    rr(c, 3, 3, w - 6, h - 3, 1, '#4a3626')
    c.strokeStyle = 'rgba(0,0,0,.35)'
    c.lineWidth = 1
    c.strokeRect(7, 8, w - 14, h * 0.36)
    c.strokeRect(7, h * 0.5, w - 14, h * 0.42)
    circle(c, w - 9, h * 0.56, 1.8, ORANGE)
    // placa
    rr(c, w / 2 - 12, h * 0.2, 24, 9, 2, '#e9e9e9')
    c.fillStyle = '#1a1a1a'
    c.font = `800 5px ${FONT}`
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillText('INICIO', w / 2, h * 0.2 + 4.8)
    // luz por debajo de la puerta
    c.save()
    c.shadowColor = ORANGE
    c.shadowBlur = 10
    c.fillStyle = `rgba(255,140,80,${0.7 + Math.sin(t * 2) * 0.2})`
    c.fillRect(4, h - 1.5, w - 8, 1.5)
    c.restore()
  })
  const [fx, fy] = iso(o.x + o.w / 2, 0.35, 0)
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  glow(ctx, fx, fy, 34, 'rgba(255,120,60,A)', 0.14)
  ctx.restore()
}

function drawPhone(ctx, o, t) {
  // pedestal con un celular gigante: tus redes
  const { x, y } = o
  box(ctx, x, y, 0, 0.7, 0.6, 0.7, '#1f1f23', { top: '#2a2a2f' })
  onPlane(ctx, 'y', x, y + 0.6, 0.7, (c) => {
    c.fillStyle = 'rgba(255,106,43,.7)'
    c.fillRect(2, 3, 0.7 * L - 4, 1)
  })
  box(ctx, x + 0.05, y + 0.22, 0.7, 0.6, 0.1, 1.15, '#0e0e10')
  onPlane(ctx, 'y', x + 0.05, y + 0.32, 1.85, (c) => {
    const w = 0.6 * L, h = 1.15 * L
    c.scale(1.35, 1.35)
    c.translate(0.3, 0)
    rr(c, 1.2, 1.2, w / 1.35 - 2.4, h / 1.35 - 2.4, 2.5, '#15151a')
    const apps = [
      ['#d62976', 'IG'], ['#1877f2', 'f'], ['#25d366', 'W'], ['#e9e9e9', 'GH'],
    ]
    apps.forEach(([col, l], i) => {
      const ax = 2.8 + (i % 2) * 5.6, ay = 5 + Math.floor(i / 2) * 6.5
      rr(c, ax, ay, 4.6, 4.6, 1.2, col)
      c.fillStyle = i === 3 ? '#111' : '#fff'
      c.font = `800 2.6px ${FONT}`
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.fillText(l, ax + 2.3, ay + 2.4)
    })
    // notificación que late
    const k = (Math.sin(t * 3) + 1) / 2
    circle(c, 7.3, 1.7 + 0.5, 1, `rgba(255,106,43,${0.4 + k * 0.6})`)
    c.fillStyle = ORANGE
    c.font = `700 2.8px ${MONO}`
    c.textAlign = 'center'
    c.fillText('MIS REDES', w / 2.7, 21.5)
    c.fillStyle = 'rgba(255,255,255,.5)'
    c.fillRect(w / 2.7 - 3, h / 1.35 - 4, 6, 0.8)
  })
}

const noop = () => {}

function drawRack(ctx, o, t) {
  // rack de servidores con luces que parpadean
  const { x, y, w, d } = o
  box(ctx, x, y, 0, w, d, 2.2, '#15151c', { top: '#22222c', right: '#1c1c25', left: '#101016' })
  onPlane(ctx, 'y', x, y + d, 2.2, (c) => {
    const W = w * L, Hh = 2.2 * L
    const labels = ['WEB', 'API', 'AUTH', 'DB', 'CACHE', 'CI/CD', 'LOGS']
    for (let i = 0; i < 7; i++) {
      const yy = 3 + i * (Hh - 6) / 7
      rr(c, 2, yy, W - 4, (Hh - 6) / 7 - 1.5, 1, '#1f1f2a')
      for (let k = 0; k < 4; k++) {
        const on = Math.sin(t * (3 + k) + i * 1.7 + k) > -0.2
        circle(c, 5 + k * 2.6, yy + 3.2, 0.8, on ? (k === 3 ? T.acc : '#4ade80') : '#333')
      }
      c.fillStyle = 'rgba(255,255,255,.55)'
      c.font = `600 2.6px ${MONO}`
      c.textAlign = 'right'
      c.fillText(labels[i], W - 4, yy + 4)
    }
  })
  const [gx, gy] = iso(x + w / 2, y + d, 1.1)
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  glow(ctx, gx, gy, 46, 'rgba(74,222,128,A)', 0.08)
  ctx.restore()
}

function cylinder(ctx, cx, cy, rx, h, col, label) {
  const ry = rx / 2
  ctx.fillStyle = shade(col, -0.35)
  ctx.beginPath()
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI)
  ctx.lineTo(cx - rx, cy - h)
  ctx.ellipse(cx, cy - h, rx, ry, 0, Math.PI, 0, true)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = shade(col, -0.15)
  ctx.fillRect(cx, cy - h, rx, h)
  ctx.beginPath()
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI)
  ctx.fill()
  ctx.beginPath()
  ctx.ellipse(cx, cy - h, rx, ry, 0, 0, Math.PI * 2)
  ctx.fillStyle = col
  ctx.fill()
  if (label) {
    ctx.fillStyle = 'rgba(255,255,255,.85)'
    ctx.font = `700 6px ${MONO}`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(label, cx, cy - h / 2 + 2)
  }
}

function drawDB(ctx, o, t) {
  // pila de bases de datos con un anillo de datos girando
  const [cx, cy] = iso(o.x + o.w / 2, o.y + o.d / 2, 0)
  ctx.beginPath()
  ctx.ellipse(cx, cy, 26, 13, 0, 0, Math.PI * 2)
  ctx.fillStyle = 'rgba(0,0,0,.35)'
  ctx.fill()
  const dbs = [['#00758f', 'MySQL'], ['#47a248', 'Mongo'], ['#a91d22', 'SQL Srv']]
  dbs.forEach(([col, l], i) => cylinder(ctx, cx, cy - 2 - i * 15, 20, 13, col, l))
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  ctx.strokeStyle = rgba(T.acc2, 0.7)
  ctx.lineWidth = 1.2
  ctx.setLineDash([4, 6])
  ctx.lineDashOffset = -t * 30
  ctx.beginPath()
  ctx.ellipse(cx, cy - 24, 32, 14, 0, 0, Math.PI * 2)
  ctx.stroke()
  ctx.setLineDash([])
  const a = t * 1.6
  circle(ctx, cx + Math.cos(a) * 32, cy - 24 + Math.sin(a) * 14, 2, T.acc)
  ctx.restore()
}

function drawPuzzle(ctx, o, t) {
  // mesa con un rompecabezas a medio armar y la camita de Rocky al lado
  const { x, y } = o
  const leg = (lx, ly) => box(ctx, lx, ly, 0, 0.08, 0.08, 0.5, '#3a2c22')
  leg(x + 0.05, y + 0.05)
  leg(x + 1.07, y + 0.05)
  leg(x + 0.05, y + 0.67)
  leg(x + 1.07, y + 0.67)
  box(ctx, x, y, 0.5, 1.2, 0.8, 0.06, '#5b4636', { top: '#6b5442' })
  onFloor(ctx, x + 0.1, y + 0.1, 0.56, (c) => {
    const cols = [T.acc, T.acc2, '#facc15', '#e0f2fe', '#a78bfa', '#4ade80']
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) {
      if ((i * 3 + j) % 5 === 4) continue
      const lift = (i * 3 + j) === 7 ? Math.abs(Math.sin(t * 2)) * 3 : 0
      rr(c, i * 8.6, j * 6.8 - lift, 7.8, 6, 1.2, cols[(i + j * 2) % cols.length])
      circle(c, i * 8.6 + 7.8, j * 6.8 + 3 - lift, 1.4, cols[(i + j * 2) % cols.length])
    }
  })
  // camita de Rocky con un hueso
  const [bx, by] = iso(x + 1.75, y + 0.45, 0)
  ctx.beginPath()
  ctx.ellipse(bx, by, 22, 11, 0, 0, Math.PI * 2)
  ctx.fillStyle = '#5a3420'
  ctx.fill()
  ctx.beginPath()
  ctx.ellipse(bx, by - 2, 16, 7.5, 0, 0, Math.PI * 2)
  ctx.fillStyle = '#8a5a3a'
  ctx.fill()
  ctx.fillStyle = '#f4f1ea'
  ctx.fillRect(bx - 6, by - 4, 12, 3)
  circle(ctx, bx - 6, by - 4, 2, '#f4f1ea')
  circle(ctx, bx - 6, by - 1, 2, '#f4f1ea')
  circle(ctx, bx + 6, by - 4, 2, '#f4f1ea')
  circle(ctx, bx + 6, by - 1, 2, '#f4f1ea')
}

function drawMusic(ctx, o, t) {
  // mueble con tocadiscos girando, dos parlantes y notas que flotan: mi música en Spotify
  const { x, y } = o
  box(ctx, x, y, 0, 1.6, 0.8, 0.62, '#3b2a20', { top: '#4a3628', right: '#2f2119', left: '#3b2a20' })
  onPlane(ctx, 'y', x, y + 0.8, 0.62, (c) => {
    // discos guardados en el mueble
    const cols = ['#1DB954', '#ff6a2b', '#e0f2fe', '#facc15', '#93c5fd', '#ec4899']
    cols.forEach((col, i) => { c.fillStyle = col; c.fillRect(6 + i * 4.2, 5, 3, 0.62 * L - 9) })
    c.fillStyle = 'rgba(0,0,0,.35)'
    c.fillRect(0.8 * L, 3, 1.5, 0.62 * L - 6)
  })
  // parlantes
  const spk = (sx) => {
    box(ctx, sx, y + 0.12, 0.62, 0.34, 0.34, 0.5, '#141417', { top: '#232328' })
    onPlane(ctx, 'y', sx, y + 0.46, 1.12, (c) => {
      const beat = 1 + Math.max(0, Math.sin(t * 8)) * 0.12
      circle(c, 0.17 * L, 0.32 * L, 3.4 * beat, '#2a2a30')
      circle(c, 0.17 * L, 0.32 * L, 1.4, '#1DB954')
      circle(c, 0.17 * L, 0.1 * L, 1.5, '#2a2a30')
    })
  }
  spk(x + 0.04)
  spk(x + 1.22)
  // tocadiscos
  box(ctx, x + 0.45, y + 0.1, 0.62, 0.7, 0.62, 0.08, '#d9d4cc', { top: '#ece7df' })
  onFloor(ctx, x + 0.45, y + 0.1, 0.7, (c) => {
    const cx = 0.31 * L, cy = 0.31 * L, r = 0.27 * L
    circle(c, cx, cy, r, '#111')
    c.strokeStyle = 'rgba(255,255,255,.08)'
    c.lineWidth = 0.6
    for (let k = 3; k < r - 1; k += 1.8) { c.beginPath(); c.arc(cx, cy, k, 0, Math.PI * 2); c.stroke() }
    // brillo que gira con el disco
    const a = t * 3.2
    c.strokeStyle = 'rgba(255,255,255,.35)'
    c.lineWidth = 1.2
    c.beginPath(); c.arc(cx, cy, r * 0.7, a, a + 0.7); c.stroke()
    circle(c, cx, cy, 2.6, '#1DB954')
    // brazo
    c.strokeStyle = '#9a958d'
    c.lineWidth = 1.2
    c.beginPath(); c.moveTo(0.64 * L - 2, 2); c.lineTo(cx + 3, cy - 3); c.stroke()
  })
  // notas musicales flotando
  ctx.save()
  ctx.font = `700 14px ${FONT}`
  ctx.textAlign = 'center'
  for (let i = 0; i < 3; i++) {
    const k = (t * 0.45 + i / 3) % 1
    const [nx, ny] = iso(x + 0.8 + Math.sin(k * 6 + i) * 0.3, y + 0.4, 1.0 + k * 1.3)
    ctx.globalAlpha = Math.sin(k * Math.PI)
    ctx.shadowColor = i % 2 ? '#1DB954' : T.acc
    ctx.shadowBlur = 8
    ctx.fillStyle = i % 2 ? '#1DB954' : T.acc
    ctx.fillText(i === 1 ? '\u266B' : '\u266A', nx, ny)
  }
  ctx.restore()
}

/* ── personaje ── */

function drawCharacter(ctx, c, t) {
  const [px, py] = iso(c.x, c.y)
  ctx.save()
  ctx.translate(px, py)
  ctx.beginPath()
  ctx.ellipse(0, 0, 15, 7, 0, 0, Math.PI * 2)
  ctx.fillStyle = 'rgba(0,0,0,.5)'
  ctx.fill()
  const s = c.moving ? Math.sin(c.phase) : 0
  const bob = c.moving ? -Math.abs(Math.cos(c.phase)) * 1.8 : Math.sin(t * 2.4) * 0.6
  ctx.scale(c.flip ? -1.3 : 1.3, 1.3)
  const SKIN = '#c68a62', HOOD = '#17171a', HOOD2 = '#25252a', JEANS = '#283047', HAIR = '#141010'

  // piernas
  for (const [lx, k] of [[-6, s], [1, -s]]) {
    const lift = Math.max(0, k) * 2.4
    const ox = k * 2.2
    rr(ctx, lx + ox, -19 + bob * 0.3, 5.5, 16 - lift, 2, JEANS)
    rr(ctx, lx + ox - 1, -5.5 - lift, 8, 4.8, 2, '#ececec')
    ctx.fillStyle = ORANGE
    ctx.fillRect(lx + ox - 1, -1.6 - lift, 8, 1.2)
  }
  // brazo de atrás
  const arm = (ax, k, col) => {
    const sw = k * 2.2
    rr(ctx, ax + sw * 0.4, -38 + bob, 4.6, 18, 2.2, col)
    circle(ctx, ax + 2.3 + sw * 0.4, -19.5 + bob, 2.5, SKIN)
  }
  if (c.front) arm(-13.8, -s, '#121214')
  // polera con capucha
  rr(ctx, -10.5, -41 + bob, 21, 25, 6, HOOD)
  rr(ctx, 2, -40 + bob, 8, 23, 5, HOOD2)
  if (c.front) {
    ctx.fillStyle = ORANGE
    ctx.fillRect(-10.5, -19.5 + bob, 21, 1.4)
    rr(ctx, -5, -26 + bob, 13, 6, 3, 'rgba(255,255,255,.06)')
    ctx.strokeStyle = ORANGE
    ctx.lineWidth = 1.2
    ctx.beginPath()
    ctx.moveTo(0, -38 + bob)
    ctx.lineTo(-0.5, -31 + bob)
    ctx.moveTo(5, -38 + bob)
    ctx.lineTo(5.5, -31 + bob)
    ctx.stroke()
    spark(ctx, -5.5, -33 + bob, 2.6, ORANGE)
  } else {
    rr(ctx, -8.5, -43 + bob, 17, 10, 5, HOOD2)
    spark(ctx, 0, -28 + bob, 4, ORANGE)
  }
  if (!c.front) arm(-13.8, -s, HOOD)
  arm(9.4, s, HOOD2)

  // cabeza
  const hy = -62 + bob
  rr(ctx, -3, -44 + bob, 6, 4, 1, '#a8704d')
  if (c.front) rr(ctx, -9, -43.5 + bob, 18, 5, 3, HOOD2)
  rr(ctx, -9.5, hy, 19, 20, 7, SKIN)
  if (c.front) {
    circle(ctx, -7.6, hy + 12, 2.4, '#b87b55')
    rr(ctx, -10, hy - 2.5, 20, 9, 6, HAIR)
    ctx.beginPath()
    ctx.moveTo(-10, hy + 4)
    ctx.lineTo(-10, hy + 10)
    ctx.lineTo(-6.5, hy + 6.5)
    ctx.lineTo(-2, hy + 8.5)
    ctx.lineTo(2.5, hy + 6)
    ctx.lineTo(7, hy + 8)
    ctx.lineTo(10, hy + 4.5)
    ctx.closePath()
    ctx.fillStyle = HAIR
    ctx.fill()
    const blink = t % 4 < 0.12
    ctx.fillStyle = '#1a1210'
    ctx.fillRect(1, hy + 11.5, 2.2, blink ? 0.6 : 3.2)
    ctx.fillRect(6, hy + 11.5, 2.2, blink ? 0.6 : 3.2)
    ctx.fillRect(0.5, hy + 9.5, 3.2, 0.9)
    ctx.fillRect(5.6, hy + 9.5, 3.2, 0.9)
    ctx.fillStyle = '#8a4a34'
    ctx.fillRect(3.4, hy + 16.6, 3, 1)
  } else {
    circle(ctx, -9.4, hy + 12, 2.2, '#b87b55')
    circle(ctx, 9.4, hy + 12, 2.2, '#b87b55')
    rr(ctx, -10, hy - 2.5, 20, 19.5, 7, HAIR)
  }
  ctx.restore()
}

/* ── escena ── */

const OBJECTS = [
  { id: 'plant', x: 0.2, y: 0.2, w: 0.6, d: 0.6, h: 1.4, draw: drawPlant },
  { id: 'shelf', x: 1.2, y: 0.05, w: 2.2, d: 0.7, h: 3.0, draw: drawShelf, hot: 'skills', ix: 2.3, iy: 1.55, mz: 3.4 },
  { id: 'desk', x: 6.0, y: 0.05, w: 3.6, d: 1.2, h: 2.0, draw: drawDesk, hot: 'projects', ix: 7.1, iy: 2.05, mz: 2.5 },
  { id: 'chair', x: 8.4, y: 1.45, w: 0.8, d: 0.8, h: 1.5, draw: drawChair },
  { id: 'lamp', x: 12.05, y: 0.25, w: 0.6, d: 0.6, h: 2.3, draw: drawLamp },
  {
    id: 'cabinet', x: 0.05, y: 2.7, w: 0.8, d: 3.6, h: 1.3, draw: drawCabinet, hot: 'certs', ix: 1.65, iy: 4.5, mz: 3.2,
    hit: { x: 0, y: 2.5, z: 0, w: 0.85, d: 4.0, h: 2.9 },
  },
  { id: 'arcade', x: 0.1, y: 7.6, w: 1.0, d: 1.0, h: 2.45, draw: drawArcade, hot: 'about', ix: 1.9, iy: 8.1, mz: 3.1 },
  { id: 'rack', x: 10.05, y: 0.1, w: 1.0, d: 0.85, h: 2.3, draw: drawRack },
  { id: 'db', x: 10.4, y: 4.4, w: 1.0, d: 1.0, h: 1.4, draw: drawDB },
  {
    id: 'door', x: 4.2, y: 0, w: 1.05, d: 0.08, h: 2.35, draw: drawDoor, hot: 'home', ix: 4.72, iy: 1.05, mz: 3.0,
    hit: { x: 4.2, y: 0, z: 0, w: 1.05, d: 0.1, h: 2.4 },
  },
  { id: 'phone', x: 6.3, y: 11.7, w: 0.7, d: 0.6, h: 1.9, draw: drawPhone, hot: 'social', ix: 6.65, iy: 10.9, mz: 2.2 },
  {
    id: 'poster', x: 0, y: 11.65, w: 0.08, d: 1.15, h: 0.01, draw: noop, hot: 'veyqora', ix: 1.0, iy: 12.2, mz: 3.2,
    hit: { x: 0, y: 11.65, z: 1.25, w: 0.08, d: 1.15, h: 1.65 },
  },
  { id: 'puzzle', x: 2.6, y: 9.8, w: 2.2, d: 0.85, h: 1.0, draw: drawPuzzle, hot: 'puzzle', ix: 3.2, iy: 9.0, mz: 2.0 },
  { id: 'music', x: 8.9, y: 11.6, w: 1.6, d: 0.8, h: 1.3, draw: drawMusic, hot: 'music', ix: 9.7, iy: 10.8, mz: 2.2 },
  { id: 'mailbox', x: 11.3, y: 9.3, w: 0.6, d: 0.6, h: 1.5, draw: drawMailbox, hot: 'contact', ix: 10.55, iy: 9.6, mz: 2.2 },
]
OBJECTS.sort((a, b) => a.x + a.w / 2 + a.y + a.d / 2 - (b.x + b.w / 2 + b.y + b.d / 2))

function inPoly(px, py, pts) {
  let inside = false
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i], [xj, yj] = pts[j]
    if (yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) inside = !inside
  }
  return inside
}

function collides(x, y) {
  if (x < R || y < R || x > N - R || y > N - R) return true
  for (const o of OBJECTS) {
    const cx = Math.max(o.x, Math.min(x, o.x + o.w))
    const cy = Math.max(o.y, Math.min(y, o.y + o.d))
    if ((x - cx) ** 2 + (y - cy) ** 2 < R * R) return true
  }
  return false
}

// Ruta en una grilla de medio tile (BFS con 8 direcciones) y luego se suaviza con línea de vista
const G = 0.5
const GN = N / G
function clearLine(ax, ay, bx, by) {
  const steps = Math.ceil(Math.hypot(bx - ax, by - ay) / 0.1)
  for (let i = 1; i <= steps; i++) {
    const k = i / steps
    if (collides(ax + (bx - ax) * k, ay + (by - ay) * k)) return false
  }
  return true
}
function findPath(sx, sy, tx, ty) {
  const cell = (v) => Math.max(0, Math.min(GN - 1, Math.floor(v / G)))
  const free = (i, j) => !collides((i + 0.5) * G, (j + 0.5) * G)
  let gi = cell(tx), gj = cell(ty)
  if (!free(gi, gj)) {
    let best = null
    for (let i = 0; i < GN; i++) for (let j = 0; j < GN; j++) {
      if (!free(i, j)) continue
      const dd = (i - gi) ** 2 + (j - gj) ** 2
      if (!best || dd < best[2]) best = [i, j, dd]
    }
    if (!best) return []
    ;[gi, gj] = best
    tx = (gi + 0.5) * G
    ty = (gj + 0.5) * G
  }
  if (clearLine(sx, sy, tx, ty)) return [[tx, ty]]
  const si = cell(sx), sj = cell(sy)
  const prev = new Map([[si * GN + sj, -1]])
  const q = [[si, sj]]
  let found = false
  while (q.length) {
    const [i, j] = q.shift()
    if (i === gi && j === gj) {
      found = true
      break
    }
    for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) {
      if (!di && !dj) continue
      const ni = i + di, nj = j + dj
      if (ni < 0 || nj < 0 || ni >= GN || nj >= GN || prev.has(ni * GN + nj) || !free(ni, nj)) continue
      if (di && dj && (!free(i + di, j) || !free(i, j + dj))) continue
      prev.set(ni * GN + nj, i * GN + j)
      q.push([ni, nj])
    }
  }
  if (!found) return []
  const pts = []
  for (let k = gi * GN + gj; k !== -1 && k !== si * GN + sj; k = prev.get(k)) {
    pts.unshift([(Math.floor(k / GN) + 0.5) * G, ((k % GN) + 0.5) * G])
  }
  pts[pts.length - 1] = [tx, ty]
  const out = []
  let ax = sx, ay = sy
  for (let i = 0; i < pts.length; i++) {
    if (i === pts.length - 1 || !clearLine(ax, ay, pts[i + 1][0], pts[i + 1][1])) {
      out.push(pts[i])
      ;[ax, ay] = pts[i]
    }
  }
  return out
}

// Recuerda dónde quedó el personaje al salir, para volver al mismo lugar
let saved = null

export function createWorld(canvas, opts = {}) {
  const ctx = canvas.getContext('2d')
  const touch = window.matchMedia('(pointer: coarse)').matches
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  // Calidad adaptativa: en celulares y equipos modestos se dibuja con menos píxeles y sin sombras
  // difusas (shadowBlur es lo más caro del canvas en iPhone/Android). Si aun así va lento, baja más.
  const lite = touch || window.innerWidth < 900 || (navigator.hardwareConcurrency || 8) <= 4
  let maxDpr = lite ? 1.5 : 2
  let shadows = true
  function noShadows() {
    if (!shadows) return
    shadows = false
    ctx.shadowBlur = 0
    Object.defineProperty(ctx, 'shadowBlur', { get: () => 0, set() {}, configurable: true })
  }
  if (lite) noShadows()
  const ch = { x: saved?.x ?? 6.5, y: saved?.y ?? 7.2, front: true, flip: false, phase: 0, moving: false }
  let path = []
  let pending = null
  let near = null
  let hover = null
  let paused = false
  let marker = null
  let moved = false
  const keys = new Set()
  const joy = { x: 0, y: 0 }
  const sparks = []
  const cam = { x: 0, y: 0, s: 1, bob: 0, follow: false, ready: false }
  let tele = null // teletransporte en curso
  const TELE_OUT = 0.95
  let stars = []
  let shoot = null
  // cubitos que flotan alrededor del cuarto (x, y, z, tamaño)
  // objetos de tecnología flotando en el espacio (x, y, z, tipo, texto)
  // cada ícono con su color real: HTML naranja, JS amarillo, sintaxis de editor, PostgreSQL azul, AWS naranja, terminal verde
  const debris = [
    [-6, 4, 3, 'code', '</>', '#E34F26'], [17, 1, 3.5, 'code', '{ }', '#F7DF1E'], [-9, 10, 1, 'db', '', '#4F8CC9'], [20, 8, 1.5, 'term', '', '#4AF626'],
    [-3, 16, 1.2, 'code', '( ) =>', '#C678DD'], [13, -4, 5, 'cloud', '', '#FF9900'], [-7, -1, 5.5, 'term', '', '#61DAFB'], [18, 13, -0.5, 'code', ';', '#61AFEF'],
  ]
  // nodos de red conectados (topología) con paquetes de datos viajando
  const net = [[-5, 7, 0], [-8, 13, -0.5], [19, 4, 0], [16, 11, -1]]
  // blanco hielo y azul claro sobre el cielo nocturno
  const SPACE = ['#E0F2FE', '#93C5FD']
  function makeStars() {
    stars = Array.from({ length: Math.round((W * Hh) / 5200) }, () => ({
      x: Math.random() * W, y: Math.random() * Hh, r: Math.random() < 0.08 ? 1.6 : 0.5 + Math.random() * 0.8,
      ph: Math.random() * 6.3, sp: 0.6 + Math.random() * 2,
    }))
  }
  let W = 0, Hh = 0, dpr = 1
  const RIGHT = N * (TW / 2) + 24

  function resize() {
    const r = canvas.getBoundingClientRect()
    W = r.width
    Hh = r.height
    dpr = Math.min(window.devicePixelRatio || 1, maxDpr)
    canvas.width = Math.round(W * dpr)
    canvas.height = Math.round(Hh * dpr)
    const top = H * ZS + 80
    const bh = top + N * TH + DEPTH * ZS + 30
    const padTop = W < 720 ? 64 : 64
    const padBot = W < 720 ? 150 : 84
    const avail = Math.max(200, Hh - padTop - padBot)
    let s = Math.min(W / (RIGHT * 2), avail / bh)
    cam.follow = false
    makeStars()
    if (W < 720 && s < 0.78) {
      s = Math.min(0.8, Math.max(s, (avail / bh) * 0.9))
      cam.follow = RIGHT * 2 * s > W
    }
    cam.s = s
    cam.y = padTop + top * s + (avail - bh * s) / 2
    if (!cam.follow || !cam.ready) cam.x = W / 2
    cam.ready = true
  }

  const toWorld = (px, py) => [(px - cam.x) / cam.s, (py - cam.y - cam.bob) / cam.s]

  function hitTest(px, py) {
    const [wx, wy] = toWorld(px, py)
    for (let i = OBJECTS.length - 1; i >= 0; i--) {
      const o = OBJECTS[i]
      if (!o.hot) continue
      if (inPoly(wx, wy, hull(o.hit || o))) return o
    }
    return null
  }

  const dist = (o) => Math.hypot(ch.x - o.ix, ch.y - o.iy)

  // Teletransporte: rayo de luz, el personaje se desarma en partículas y luego se abre la sección
  function open(id) {
    if (tele) return
    path = []
    pending = null
    marker = null
    keys.clear()
    tele = { id, t: 0, phase: 'out' }
    for (let i = 0; i < (reduce ? 0 : 34); i++) {
      sparks.push({
        x: ch.x + (Math.random() - 0.5) * 0.7, y: ch.y + (Math.random() - 0.5) * 0.7, z: Math.random() * 0.4,
        v: 1.2 + Math.random() * 2.2, w: Math.random() * 6, life: 0, max: 0.8 + Math.random() * 0.7,
        col: Math.random() < 0.5 ? T.acc2 : T.acc, big: Math.random() < 0.4,
      })
    }
  }

  function goTo(id) {
    const o = OBJECTS.find((k) => k.hot === id)
    if (!o) return
    if (dist(o) < NEAR) return open(id)
    path = findPath(ch.x, ch.y, o.ix, o.iy)
    pending = id
    marker = null
    if (!moved) {
      moved = true
      opts.onFirstMove?.()
    }
  }

  function walkTo(wx, wy) {
    const x = (wx / (TW / 2) + wy / (TH / 2)) / 2
    const y = (wy / (TH / 2) - wx / (TW / 2)) / 2
    if (x < 0 || y < 0 || x > N || y > N) return
    path = findPath(ch.x, ch.y, x, y)
    pending = null
    if (path.length) marker = { x: path[path.length - 1][0], y: path[path.length - 1][1], t: 0 }
    if (!moved) {
      moved = true
      opts.onFirstMove?.()
    }
  }

  /* entrada */
  const KEYMAP = {
    ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down',
    ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
  }
  function onKeyDown(e) {
    if (paused || e.metaKey || e.ctrlKey || e.altKey) return
    const tag = e.target?.tagName
    const onControl = tag === 'BUTTON' || tag === 'A' || tag === 'INPUT' || tag === 'TEXTAREA'
    if (KEYMAP[e.code]) {
      keys.add(KEYMAP[e.code])
      e.preventDefault()
      if (!moved) {
        moved = true
        opts.onFirstMove?.()
      }
    } else if (!onControl && (e.code === 'KeyE' || e.code === 'Enter' || e.code === 'Space')) {
      if (near) {
        e.preventDefault()
        open(near)
      }
    }
  }
  function onKeyUp(e) {
    if (KEYMAP[e.code]) keys.delete(KEYMAP[e.code])
  }
  function point(e) {
    const r = canvas.getBoundingClientRect()
    return [e.clientX - r.left, e.clientY - r.top]
  }
  function onPointerDown(e) {
    if (paused) return
    const [px, py] = point(e)
    const o = hitTest(px, py)
    if (o) return near === o.hot ? open(o.hot) : goTo(o.hot)
    walkTo(...toWorld(px, py))
  }
  function onPointerMove(e) {
    if (touch) return
    const o = hitTest(...point(e))
    hover = o ? o.hot : null
    canvas.style.cursor = o ? 'pointer' : 'default'
  }
  const onBlur = () => keys.clear()

  window.addEventListener('keydown', onKeyDown)
  window.addEventListener('keyup', onKeyUp)
  window.addEventListener('blur', onBlur)
  canvas.addEventListener('pointerdown', onPointerDown)
  canvas.addEventListener('pointermove', onPointerMove)
  const ro = new ResizeObserver(resize)
  ro.observe(canvas)
  resize()

  /* lógica */
  function update(dt, t) {
    if (tele) {
      tele.t += dt
      if (tele.phase === 'out' && tele.t >= TELE_OUT) {
        const id = tele.id
        tele = { id, t: 0, phase: 'in' }
        opts.onOpen?.(id)
      } else if (tele.phase === 'in' && tele.t >= 0.6) tele = null
    }
    let kx = 0, ky = 0
    if (!paused && !tele) {
      if (keys.has('up')) ky -= 1
      if (keys.has('down')) ky += 1
      if (keys.has('left')) kx -= 1
      if (keys.has('right')) kx += 1
      kx += joy.x
      ky += joy.y
    }
    let mx = 0, my = 0
    const mag = Math.min(1, Math.hypot(kx, ky))
    if (mag > 0.15) {
      path = []
      pending = null
      marker = null
      // dirección en pantalla → dirección en el mundo isométrico
      const dx = kx + ky, dy = ky - kx
      const m = Math.hypot(dx, dy)
      mx = (dx / m) * mag
      my = (dy / m) * mag
    } else if (path.length && !paused && !tele) {
      const [tx, ty] = path[0]
      const dx = tx - ch.x, dy = ty - ch.y
      const d = Math.hypot(dx, dy)
      if (d < 0.05) {
        path.shift()
        if (!path.length) {
          marker = null
          pending = null // al llegar se muestra la vista previa; se entra con E o el botón
        }
      } else {
        const k = Math.min(1, d / (SPEED * dt))
        mx = (dx / d) * k
        my = (dy / d) * k
      }
    }
    if (mx || my) {
      const ox = ch.x, oy = ch.y
      const nx = ch.x + mx * SPEED * dt
      const ny = ch.y + my * SPEED * dt
      if (!collides(nx, ch.y)) ch.x = nx
      if (!collides(ch.x, ny)) ch.y = ny
      const prog = Math.hypot(ch.x - ox, ch.y - oy)
      if (prog < 1e-4 && path.length) {
        path = []
        if (pending) {
          const o = OBJECTS.find((k) => k.hot === pending)
          void o
          pending = null
        }
      }
      ch.moving = prog > 1e-4
      const sx = mx - my, sy = mx + my
      if (Math.abs(sx) > 0.05) ch.flip = sx < 0
      ch.front = sy > -0.05
      ch.phase += dt * 11
    } else {
      ch.moving = false
    }

    let best = null
    for (const o of OBJECTS) if (o.hot && dist(o) < NEAR && (!best || dist(o) < dist(best))) best = o
    const id = best ? best.hot : null
    if (id !== near) {
      near = id
      opts.onNear?.(id)
    }

    if (cam.follow) {
      const target = W / 2 - iso(ch.x, ch.y)[0] * cam.s
      const lim = RIGHT * cam.s
      const clamped = Math.max(W - lim, Math.min(lim, target))
      cam.x += (clamped - cam.x) * Math.min(1, dt * 5)
    }

    if (!reduce && sparks.length < 70 && Math.random() < dt * 14) {
      sparks.push({
        x: Math.random() * N, y: Math.random() * N, z: 0, v: 0.35 + Math.random() * 0.6, w: Math.random() * 6, life: 0,
        max: 2.5 + Math.random() * 2.5, col: T.lights[(Math.random() * T.lights.length) | 0], big: Math.random() < 0.15,
      })
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const p = sparks[i]
      p.life += dt
      p.z += p.v * dt
      p.x += Math.sin(t * 2 + p.w) * dt * 0.15
      if (p.life > p.max) sparks.splice(i, 1)
    }
    if (marker) marker.t += dt
    if (!reduce && !shoot && Math.random() < dt * 0.25) {
      shoot = { x: Math.random() * W * 0.8, y: Math.random() * Hh * 0.4, life: 0 }
    }
    if (shoot && (shoot.life += dt) > 1.1) shoot = null
  }

  /* dibujo */
  // El cielo con nebulosas se pinta una sola vez en un canvas aparte y luego solo se copia:
  // cinco degradados a pantalla completa por cuadro eran lo que más pesaba en móvil.
  const bgCv = document.createElement('canvas')
  const bgCtx = bgCv.getContext('2d')
  let bgKey = ''
  function paintSky() {
    bgCv.width = canvas.width
    bgCv.height = canvas.height
    const c = bgCtx
    c.setTransform(dpr, 0, 0, dpr, 0, 0)
    const sky = c.createLinearGradient(0, 0, 0, Hh)
    sky.addColorStop(0, T.bg[0])
    sky.addColorStop(1, T.bg[1])
    c.fillStyle = sky
    c.fillRect(0, 0, W, Hh)
    c.globalCompositeOperation = 'lighter'
    const neb = [[0.18, 0.28, 0.55, 0], [0.82, 0.22, 0.5, 1], [0.7, 0.85, 0.6, 2], [0.25, 0.8, 0.45, 1], [0.5, 0.5, 0.7, 0]]
    neb.forEach(([fx, fy, fr, ci], i) => {
      const r = Math.max(W, Hh) * fr
      glow(c, fx * W + Math.sin(i) * 30, fy * Hh + Math.cos(i) * 20, r, T.neb[ci], i === 4 ? 0.12 : 0.2)
    })
    c.globalCompositeOperation = 'source-over'
  }

  function render(t) {
    const key = `${canvas.width}x${canvas.height}|${T.bg}|${T.neb}`
    if (key !== bgKey) {
      bgKey = key
      paintSky()
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.drawImage(bgCv, 0, 0)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    // estrellas que titilan y estrellas fugaces
    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    for (const st of stars) {
      const a = 0.35 + 0.65 * Math.abs(Math.sin(t * st.sp + st.ph))
      ctx.fillStyle = `rgba(255,255,255,${a})`
      ctx.fillRect(st.x, st.y, st.r, st.r)
      if (st.r > 1.5) {
        ctx.fillStyle = `rgba(255,255,255,${a * 0.35})`
        ctx.fillRect(st.x - 3, st.y + 0.3, 7, 0.8)
        ctx.fillRect(st.x + 0.3, st.y - 3, 0.8, 7)
      }
    }
    if (shoot) {
      const k = shoot.life / 1.1
      const sx = shoot.x + k * 380, sy = shoot.y + k * 160
      const g = ctx.createLinearGradient(sx - 120, sy - 50, sx, sy)
      g.addColorStop(0, 'rgba(255,255,255,0)')
      g.addColorStop(1, `rgba(255,255,255,${1 - k})`)
      ctx.strokeStyle = g
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.moveTo(sx - 120, sy - 50)
      ctx.lineTo(sx, sy)
      ctx.stroke()
    }
    ctx.restore()

    cam.bob = reduce ? 0 : Math.sin(t * 0.9) * 6 * cam.s
    ctx.setTransform(dpr * cam.s, 0, 0, dpr * cam.s, dpr * cam.x, dpr * (cam.y + cam.bob))
    const hl = near || hover

    // halo bajo el cubo y cubitos flotando
    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    const [hx, hy] = iso(N / 2, N / 2, -DEPTH)
    glow(ctx, hx, hy + 60, 420, T.neb[1], 0.22)
    ctx.restore()
    // red: líneas entre nodos y paquetes viajando
    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    ;[[0, 1], [2, 3]].forEach(([p, q], i) => {
      const A = iso(...net[p]), B = iso(...net[q])
      ctx.strokeStyle = rgba(SPACE[1], 0.5)
      ctx.setLineDash([4, 5])
      ctx.beginPath()
      ctx.moveTo(...A)
      ctx.lineTo(...B)
      ctx.stroke()
      ctx.setLineDash([])
      const k = (t * 0.4 + i * 0.5) % 1
      circle(ctx, A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k, 2.6, SPACE[0])
    })
    net.forEach((n, i) => {
      const [nx, ny] = iso(...n)
      circle(ctx, nx, ny, 6, rgba(SPACE[1], 0.3))
      circle(ctx, nx, ny, 2.8, SPACE[i % 2])
    })
    ctx.restore()
    debris.forEach(([x, y, z, kind, txt, real], i) => {
      const zz = z + Math.sin(t * 0.8 + i * 1.7) * 0.4
      const [px, py] = iso(x, y, zz)
      const col = real || SPACE[i % 2]
      ctx.save()
      ctx.shadowColor = col
      ctx.shadowBlur = 12
      if (kind === 'code') {
        ctx.shadowColor = col
        ctx.shadowBlur = 14
        ctx.fillStyle = col
        ctx.font = `800 ${txt.length > 3 ? 20 : 32}px ${MONO}`
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.translate(px, py)
        ctx.rotate(Math.sin(t * 0.5 + i) * 0.12)
        ctx.fillText(txt, 0, 0)
      } else if (kind === 'db') {
        ;[0, 1, 2].forEach((k) => cylinder(ctx, px, py - k * 11, 14, 9, k % 2 ? '#336791' : '#4F8CC9'))
        ctx.strokeStyle = rgba(col, 0.8)
        ctx.beginPath()
        ctx.ellipse(px, py - 31, 14, 7, 0, 0, Math.PI * 2)
        ctx.stroke()
      } else if (kind === 'term') {
        ctx.translate(px, py)
        rr(ctx, -34, -22, 68, 44, 5, 'rgba(8,20,28,.9)')
        ctx.strokeStyle = rgba(col, 0.8)
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.roundRect?.(-34, -22, 68, 44, 5)
        ctx.stroke()
        ;['#ff5f57', '#febc2e', '#28c840'].forEach((c2, k) => circle(ctx, -28 + k * 5, -17, 1.5, c2))
        for (let k = 0; k < 4; k++) {
          ctx.fillStyle = k % 2 ? rgba(col, 0.8) : 'rgba(255,255,255,.6)'
          ctx.fillRect(-28, -9 + k * 7, 14 + ((k * 13 + i * 7) % 30), 2)
        }
      } else if (kind === 'cloud') {
        ctx.shadowColor = col
        ctx.shadowBlur = 12
        ctx.fillStyle = rgba(col, 0.9)
        ctx.strokeStyle = col
        ctx.lineWidth = 1.4
        ctx.beginPath()
        ctx.arc(px - 14, py, 11, Math.PI * 0.5, Math.PI * 1.5)
        ctx.arc(px - 2, py - 10, 14, Math.PI, Math.PI * 1.9)
        ctx.arc(px + 14, py - 2, 10, Math.PI * 1.3, Math.PI * 0.5)
        ctx.closePath()
        ctx.fill()
        ctx.stroke()
        ctx.shadowBlur = 0
        ctx.fillStyle = '#232F3E'
        ctx.font = `800 8px ${MONO}`
        ctx.textAlign = 'center'
        ctx.fillText('deploy', px, py + 1)
      }
      ctx.restore()
    })

    drawFloor(ctx, t, ch)
    // charcos de luz
    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    const [lx, ly] = iso(12.35, 0.55, 0)
    glow(ctx, lx, ly, 100, 'rgba(255,190,120,A)', 0.12)
    const [dx, dy] = iso(7.8, 1.4, 0)
    glow(ctx, dx, dy, 160, T.neb[1], 0.12)
    ctx.restore()
    drawWalls(ctx, t, hl)

    // plataformas de teletransporte frente a cada objeto
    OBJECTS.filter((o) => o.hot).forEach((o, i) => {
      const col = i % 2 ? T.acc : T.acc2
      const on = near === o.hot
      onFloor(ctx, o.ix, o.iy, 0, (c) => {
        const pulse = (Math.sin(t * 3 + i) + 1) / 2
        const g = c.createRadialGradient(0, 0, 0, 0, 0, 15)
        g.addColorStop(0, rgba(col, on ? 0.55 : 0.18 + pulse * 0.1))
        g.addColorStop(1, rgba(col, 0))
        c.fillStyle = g
        c.beginPath()
        c.arc(0, 0, 15, 0, Math.PI * 2)
        c.fill()
        c.strokeStyle = rgba(col, on ? 1 : 0.6)
        c.lineWidth = 1.3
        c.beginPath()
        c.arc(0, 0, 13, 0, Math.PI * 2)
        c.stroke()
        c.setLineDash([3, 4])
        c.lineDashOffset = -t * (on ? 30 : 10)
        c.beginPath()
        c.arc(0, 0, 9, 0, Math.PI * 2)
        c.stroke()
        c.setLineDash([])
      })
      if (on) {
        const [px, py] = iso(o.ix, o.iy, 0)
        ctx.save()
        ctx.globalCompositeOperation = 'lighter'
        const g = ctx.createLinearGradient(0, py - 90, 0, py)
        g.addColorStop(0, rgba(col, 0))
        g.addColorStop(1, rgba(col, 0.35))
        ctx.fillStyle = g
        ctx.fillRect(px - 16, py - 90, 32, 90)
        ctx.restore()
      }
    })

    if (marker) {
      const k = (marker.t * 1.5) % 1
      onFloor(ctx, marker.x, marker.y, 0, (c) => {
        c.strokeStyle = rgba(T.acc2, 1 - k)
        c.lineWidth = 1.5
        c.beginPath()
        c.arc(0, 0, 4 + k * 10, 0, Math.PI * 2)
        c.stroke()
      })
    }

    // orden de profundidad: lo que queda detrás del personaje, el personaje, y lo de adelante
    const cx0 = ch.x - R, cy0 = ch.y - R, cx1 = ch.x + R, cy1 = ch.y + R
    const behind = (o) => o.x + o.w <= cx0 + 0.01 || o.y + o.d <= cy0 + 0.01
    const ahead = (o) => !behind(o) && (o.x >= cx1 - 0.01 || o.y >= cy1 - 0.01)
    const front = []
    for (const o of OBJECTS) {
      if (ahead(o)) {
        front.push(o)
        continue
      }
      o.draw(ctx, o, t)
      if (o.hot && hl === o.hot && o.id !== 'cabinet') outline(o)
    }
    if (tele) {
      const k = tele.phase === 'out' ? Math.min(1, tele.t / TELE_OUT) : 1 - Math.min(1, tele.t / 0.6)
      const [fx, fy] = iso(ch.x, ch.y)
      ctx.save()
      ctx.globalAlpha = Math.max(0, 1 - k * k * 1.15)
      ctx.translate(fx, fy)
      ctx.scale(1 - k * 0.75, 1 + k * 0.9)
      ctx.translate(-fx, -fy)
      drawCharacter(ctx, ch, t)
      ctx.restore()
      beam(fx, fy, k, t)
    } else drawCharacter(ctx, ch, t)
    for (const o of front) {
      o.draw(ctx, o, t)
      if (o.hot && hl === o.hot && o.id !== 'cabinet') outline(o)
    }
    if (hl === 'certs') outline(OBJECTS.find((o) => o.id === 'cabinet'))

    // bordes de neón del cubo, con energía que corre por ellos
    const e = (a, b, c) => iso(a, b, c)
    const edges = () => {
      ctx.beginPath()
      ctx.moveTo(...e(-0.22, N, -DEPTH))
      ctx.lineTo(...e(-0.22, N, H))
      ctx.lineTo(...e(-0.22, -0.22, H))
      ctx.lineTo(...e(N, -0.22, H))
      ctx.lineTo(...e(N, -0.22, -DEPTH))
      ctx.moveTo(...e(N, -0.22, 0))
      ctx.lineTo(...e(N, N, 0))
      ctx.lineTo(...e(-0.22, N, 0))
      ctx.moveTo(...e(N, -0.22, -DEPTH))
      ctx.lineTo(...e(N, N, -DEPTH))
      ctx.lineTo(...e(-0.22, N, -DEPTH))
      ctx.moveTo(...e(N, N, 0))
      ctx.lineTo(...e(N, N, -DEPTH))
    }
    const eg = ctx.createLinearGradient(e(-0.22, N, 0)[0], 0, e(N, -0.22, 0)[0], 0)
    eg.addColorStop(0, T.edge[0])
    eg.addColorStop(1, T.edge[1])
    ctx.save()
    ctx.lineJoin = 'round'
    ctx.shadowColor = T.edge[0]
    ctx.shadowBlur = 14
    ctx.strokeStyle = eg
    ctx.lineWidth = 2
    edges()
    ctx.stroke()
    ctx.shadowBlur = 6
    ctx.shadowColor = '#fff'
    ctx.strokeStyle = 'rgba(255,255,255,.9)'
    ctx.lineWidth = 1.4
    ctx.setLineDash([14, 110])
    ctx.lineDashOffset = -t * 70
    edges()
    ctx.stroke()
    ctx.restore()

    // chispas
    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    for (const p of sparks) {
      const a = Math.sin((p.life / p.max) * Math.PI)
      const [sx, sy] = iso(p.x, p.y, p.z)
      if (p.big) spark(ctx, sx, sy, 3, rgba(p.col || T.acc, a))
      else {
        ctx.fillStyle = rgba(p.col || T.acc, a * 0.9)
        ctx.fillRect(sx - 1, sy - 1, 2, 2)
      }
    }
    // luz del neón
    const [nx, ny] = iso(7.8, 0, 2.4)
    glow(ctx, nx, ny + 20, 240, T.neb[1], 0.14)
    const [ax, ay] = iso(0.9, 8.1, 1.6)
    glow(ctx, ax, ay, 100, T.neb[2], 0.14)
    ctx.restore()

    // marcadores sobre los objetos
    OBJECTS.filter((o) => o.hot).forEach((o, i) => {
      const [mx, my] = iso(o.x + o.w / 2, o.y + o.d / 2, o.mz)
      const b = Math.sin(t * 3 + o.x) * 3
      const active = hl === o.hot
      const col = i % 2 ? T.acc : T.acc2
      ctx.save()
      ctx.shadowColor = col
      ctx.shadowBlur = active ? 18 : 10
      spark(ctx, mx, my + b, (active ? 8 : 6) * (1 + Math.sin(t * 4 + i) * 0.12), active ? '#fff' : col)
      ctx.restore()
      if (active) label(mx, my + b - 16, o.hot, near === o.hot)
    })
  }

  function beam(fx, fy, k, t) {
    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    const a = Math.min(1, k * 1.6)
    const w = 14 + k * 26
    const g = ctx.createLinearGradient(0, fy - 520, 0, fy)
    g.addColorStop(0, rgba(T.acc2, 0))
    g.addColorStop(0.7, rgba(T.acc2, 0.45 * a))
    g.addColorStop(1, rgba('#ffffff', 0.8 * a))
    ctx.fillStyle = g
    ctx.fillRect(fx - w / 2, fy - 520, w, 520)
    ctx.fillStyle = rgba('#ffffff', 0.7 * a)
    ctx.fillRect(fx - 1.5, fy - 520, 3, 520)
    ctx.strokeStyle = rgba(T.acc, a)
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.ellipse(fx, fy, 12 + k * 34, (12 + k * 34) / 2, 0, 0, Math.PI * 2)
    ctx.stroke()
    for (let i = 0; i < 4; i++) {
      const yy = fy - ((t * 140 + i * 32) % 120)
      ctx.strokeStyle = rgba(T.acc2, 0.8 * a)
      ctx.lineWidth = 1.2
      ctx.beginPath()
      ctx.ellipse(fx, yy, 18, 7, 0, 0, Math.PI * 2)
      ctx.stroke()
    }
    glow(ctx, fx, fy - 40, 120, T.neb[2], 0.35 * a)
    ctx.restore()
  }

  function outline(o) {
    ctx.save()
    ctx.shadowColor = T.acc2
    ctx.shadowBlur = 16
    poly(ctx, hull(o.hit || o), null, rgba(T.acc2, 0.95), 1.6)
    ctx.restore()
  }

  function label(x, y, id, canOpen) {
    const text = canOpen ? `${touch ? 'Toca' : 'E'} · ${LABEL[id]}` : LABEL[id]
    ctx.font = `600 11px ${FONT}`
    const w = ctx.measureText(text).width + 18
    rr(ctx, x - w / 2, y - 12, w, 22, 11, 'rgba(10,6,24,.92)')
    ctx.strokeStyle = canOpen ? T.acc2 : 'rgba(255,255,255,.25)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.roundRect?.(x - w / 2, y - 12, w, 22, 11)
    ctx.stroke()
    ctx.fillStyle = '#f2f2f2'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(text, x, y - 0.5)
  }

  let raf = 0
  let last = performance.now()
  // Vigila los cuadros: si van lentos un rato seguido, primero quita sombras y luego baja la resolución
  let slow = 0
  function watch(raw) {
    if (document.hidden || raw > 0.25) return
    slow = raw > 0.024 ? slow + 1 : Math.max(0, slow - 1)
    if (slow < 50) return
    slow = 0
    if (shadows) noShadows()
    else if (maxDpr > 1) {
      maxDpr = maxDpr > 1.5 ? 1.5 : 1
      resize()
    }
  }
  function frame(now) {
    const raw = (now - last) / 1000
    const dt = Math.min(0.05, raw)
    last = now
    watch(raw)
    update(dt, now / 1000)
    render(now / 1000)
    raf = requestAnimationFrame(frame)
  }
  raf = requestAnimationFrame(frame)

  return {
    goTo: (id) => !paused && goTo(id),
    interact: () => near && open(near),
    setJoy: (x, y) => {
      joy.x = x
      joy.y = y
      if ((x || y) && !moved) {
        moved = true
        opts.onFirstMove?.()
      }
    },
    setPaused: (p) => {
      paused = p
      keys.clear()
    },
    destroy() {
      saved = { x: ch.x, y: ch.y }
      cancelAnimationFrame(raf)
      ro.disconnect()
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      window.removeEventListener('blur', onBlur)
      canvas.removeEventListener('pointerdown', onPointerDown)
      canvas.removeEventListener('pointermove', onPointerMove)
    },
  }
}
