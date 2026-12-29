// Oficina 3D: el mini mundo en versión 3D (three.js) con el personaje caricatura de Bryan.
// Misma API que el motor 2D (engine.js): goTo, interact, setJoy, setPaused, destroy.
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { createChibi } from './chibi'
import { HOTSPOTS } from './engine'

const BASE = import.meta.env.BASE_URL || './'
const ORANGE = '#e9c46a', CYAN = '#5EEAD4'
const RW = 10, RD = 8, RH = 3.4
const XMIN = -RW / 2 + 0.3, XMAX = RW / 2 - 0.3, ZMIN = -RD / 2 + 0.3, ZMAX = RD / 2 - 0.25
const SPEED = 1.4, R = 0.28, NEAR = 0.75, SHOW_DIST = 1.6
const YAW0 = 0.72

// Dónde se para el personaje frente a cada módulo (x, z) y hacia dónde mira
const SPOTS = {
  home: { x: -3.95, z: -3.15, face: -Math.PI / 2 },
  projects: { x: -1.05, z: -2.15, face: Math.PI },
  skills: { x: -3.85, z: -1.55, face: -Math.PI / 2 },
  certs: { x: -3.85, z: 0.15, face: -Math.PI / 2 },
  about: { x: 1.9, z: 0.35, face: -0.6 },
  puzzle: { x: -1.55, z: 2.55, face: 0 },
  music: { x: 3.75, z: 1.9, face: Math.PI / 2 },
  contact: { x: 3.45, z: -0.4, face: Math.PI / 2 },
  social: { x: 2.6, z: -2.65, face: Math.PI },
  veyqora: { x: -3.75, z: 3.5, face: -Math.PI / 2 },
}
// Obstáculos (x1, z1, x2, z2)
const BLOCKS = [
  [-3.45, -3.75, -0.95, -2.75], // escritorio
  [-4.95, -2.65, -4.5, -0.55], // estante
  [-4.95, -0.4, -4.4, 1.95], // vitrina de trofeos
  [-0.55, 1.55, 1.75, 2.45], // sofá al centro
  [0.1, 0.65, 1.1, 1.2], // mesa de centro
  [2.75, 3.3, 3.35, 3.9], // planta 2
  [-2.05, 3.0, -1.05, 3.95], // máquina de juego
  [-0.85, 2.9, 0.15, 3.85], // camita de Rocky
  [4.25, 1.15, 4.95, 2.65], // tocadiscos
  [4.25, 2.8, 4.95, 3.45], // discos
  [3.95, -0.7, 4.5, -0.1], // buzón de contacto
  [-0.95, -3.95, -0.35, -3.3], // servidor
  [2.35, -3.95, 2.85, -3.4], // celular gigante (redes)
  [4.15, -3.65, 4.65, -3.15], // lámpara
  [0.25, -3.95, 0.85, -3.35], // planta
  [-2.55, -2.65, -1.75, -1.95], // silla
]
let saved = { x: 0.9, z: -0.7, ry: Math.PI * 0.85 }

export function webglOK() {
  try {
    const c = document.createElement('canvas')
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')))
  } catch {
    return false
  }
}

function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  draw(c.getContext('2d'), w, h)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    t.repeat.set(...repeat)
  }
  return t
}
// Logo de Veyqora (V partida)
function drawV(g, x, y, s, a, b) {
  const grad = g.createLinearGradient(x, y, x + s, y + s)
  grad.addColorStop(0, a)
  grad.addColorStop(1, b)
  g.fillStyle = grad
  const P = (pts) => {
    g.beginPath()
    pts.forEach(([px, py], i) => (i ? g.lineTo(x + px * s, y + py * s) : g.moveTo(x + px * s, y + py * s)))
    g.closePath()
    g.fill()
  }
  P(V_PARTS[0]); P(V_PARTS[1]); P(V_PARTS[2])
}
const V_PARTS = [
  [[0, 0], [0.28, 0], [0.62, 1], [0.4, 1]],
  [[0.78, 0], [0.9, 0], [0.62, 0.82], [0.56, 0.66]],
  [[0.94, 0], [1.02, 0], [0.7, 0.9], [0.66, 0.8]],
]

export function createWorld(canvas, { onNear, onOpen, onFirstMove } = {}) {
  const mobile = matchMedia('(pointer: coarse)').matches || innerWidth < 720
  let seed = 3
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !mobile, powerPreference: 'high-performance' })
  const maxPR = Math.min(devicePixelRatio, mobile ? 1.5 : 1.5)
  let pr = maxPR
  renderer.setPixelRatio(pr)
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.05
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.shadowMap.enabled = !mobile
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  const scene = new THREE.Scene()
  scene.background = new THREE.Color('#02060f')
  const pmrem = new THREE.PMREMGenerator(renderer)
  const envTex = pmrem.fromScene(new RoomEnvironment(renderer), 0.04).texture
  scene.environment = envTex
  const cam = new THREE.PerspectiveCamera(42, 1, 0.1, 100)

  const disposables = []
  const M = (color, o = {}) => {
    const m = new THREE.MeshStandardMaterial({ color, roughness: 0.6, metalness: 0, envMapIntensity: 0.35, ...o })
    disposables.push(m)
    return m
  }
  const add = (geo, mat, x, y, z, o = {}) => {
    const m = new THREE.Mesh(geo, mat)
    m.position.set(x, y, z)
    if (o.ry) m.rotation.y = o.ry
    if (o.rx) m.rotation.x = o.rx
    m.castShadow = o.cast !== false
    m.receiveShadow = true
    if (o.hot) m.userData.hot = o.hot
    ;(o.parent || scene).add(m)
    disposables.push(geo)
    return m
  }
  const B = (w, h, d) => new THREE.BoxGeometry(w, h, d)
  const light = (x, y, z, c, i, d) => {
    const l = new THREE.PointLight(c, i, d, 2)
    l.position.set(x, y, z)
    scene.add(l)
    return l
  }

  /* ── texturas ── */
  const woodTex = canvasTex(1024, 1024, (g, W, H) => {
    const cols = ['#6b4a33', '#7a5539', '#5e412d', '#81593b', '#6f4c34', '#8a6243']
    const ph = H / 8
    for (let y = 0; y < H; y += ph) {
      let x = -rnd() * 300
      while (x < W) {
        const len = 260 + rnd() * 380
        g.fillStyle = cols[(rnd() * cols.length) | 0]
        g.fillRect(x, y, len, ph)
        for (let k = 0; k < 9; k++) {
          g.strokeStyle = `rgba(40,22,10,${0.08 + rnd() * 0.12})`
          g.lineWidth = 1 + rnd() * 1.5
          const yy = y + rnd() * ph
          g.beginPath()
          g.moveTo(x, yy)
          g.bezierCurveTo(x + len * 0.3, yy + (rnd() - 0.5) * 10, x + len * 0.7, yy + (rnd() - 0.5) * 10, x + len, yy)
          g.stroke()
        }
        g.fillStyle = 'rgba(20,10,4,.55)'
        g.fillRect(x, y, 2, ph)
        x += len
      }
      g.fillStyle = 'rgba(20,10,4,.5)'
      g.fillRect(0, y, W, 2)
    }
  }, [3, 3])
  // ciudad de noche realista: 3 capas de edificios con bruma, ventanas variadas, azoteas y resplandor de calles
  const cityTex = canvasTex(3072, 1536, (g, W, H) => {
    const sky = g.createLinearGradient(0, 0, 0, H)
    sky.addColorStop(0, '#04060f')
    sky.addColorStop(0.35, '#0b1430')
    sky.addColorStop(0.62, '#2a2a4a')
    sky.addColorStop(0.78, '#5a3f4a')
    sky.addColorStop(1, '#2a1c22')
    g.fillStyle = sky
    g.fillRect(0, 0, W, H)
    for (let i = 0; i < 120; i++) {
      g.fillStyle = `rgba(255,255,255,${0.15 + rnd() * 0.45})`
      g.fillRect(rnd() * W, rnd() * H * 0.3, 1.5, 1.5)
    }
    const moon = g.createRadialGradient(W * 0.8, H * 0.14, 0, W * 0.8, H * 0.14, 90)
    moon.addColorStop(0, 'rgba(255,248,230,.95)')
    moon.addColorStop(0.25, 'rgba(255,248,230,.9)')
    moon.addColorStop(0.3, 'rgba(200,210,255,.18)')
    moon.addColorStop(1, 'rgba(200,210,255,0)')
    g.fillStyle = moon
    g.fillRect(W * 0.8 - 90, H * 0.14 - 90, 180, 180)
    const blinks = []
    const layer = (base, minH, maxH, minW, maxW, shade, win, lit, fog) => {
      for (let x = -20; x < W; ) {
        const bw = minW + rnd() * (maxW - minW), bh = H * (minH + rnd() * (maxH - minH)), top = base - bh
        const glass = rnd() < 0.3
        const c = shade + rnd() * 8
        const bg = g.createLinearGradient(0, top, 0, base)
        bg.addColorStop(0, `rgb(${c + 6},${c + 8},${c + 18})`)
        bg.addColorStop(1, `rgb(${c},${c + 1},${c + 8})`)
        g.fillStyle = bg
        g.fillRect(x, top, bw, bh)
        // remates de azotea
        if (rnd() < 0.35) g.fillRect(x + bw * 0.25, top - bh * 0.04, bw * 0.5, bh * 0.04 + 1)
        if (rnd() < 0.3) {
          const ax = x + bw * (0.3 + rnd() * 0.4), ah = 20 + rnd() * 50 * win
          g.fillRect(ax, top - ah, 2, ah)
          blinks.push([ax + 1, top - ah])
        }
        // ventanas
        const ww = Math.max(2, 5 * win), wh = Math.max(2, 7 * win), gx = ww + 4 * win, gy = wh + 6 * win
        const warmth = rnd()
        for (let wy = top + 8 * win; wy < base - 4; wy += gy) {
          const floorOn = rnd() < 0.85
          for (let wx = x + 5 * win; wx < x + bw - ww - 3 * win; wx += gx) {
            if (!floorOn || rnd() > lit) continue
            const r = rnd()
            const col = r < 0.6 ? (warmth < 0.6 ? '255,206,140' : '255,232,190') : r < 0.85 ? '200,225,255' : '160,190,255'
            g.fillStyle = `rgba(${col},${0.35 + rnd() * 0.6})`
            glass ? g.fillRect(wx, wy, gx - 1, wh * 0.6) : g.fillRect(wx, wy, ww, wh)
          }
        }
        if (glass) {
          g.fillStyle = 'rgba(120,150,210,.06)'
          for (let k = x; k < x + bw; k += 6 * win) g.fillRect(k, top, 1, bh)
        }
        x += bw + rnd() * 6 * win
      }
      // bruma por profundidad
      const f = g.createLinearGradient(0, base - H * maxH, 0, base)
      f.addColorStop(0, `rgba(60,55,90,${fog * 0.4})`)
      f.addColorStop(1, `rgba(120,85,90,${fog})`)
      g.fillStyle = f
      g.fillRect(0, base - H * maxH, W, H * maxH)
    }
    layer(H * 0.62, 0.22, 0.42, 30, 80, 22, 0.55, 0.45, 0.5)
    layer(H * 0.8, 0.38, 0.6, 60, 150, 14, 0.8, 0.38, 0.3)
    layer(H * 1.0, 0.5, 0.78, 110, 260, 8, 1.1, 0.32, 0.1)
    // resplandor anaranjado de las calles
    const st = g.createLinearGradient(0, H * 0.7, 0, H)
    st.addColorStop(0, 'rgba(255,140,60,0)')
    st.addColorStop(1, 'rgba(255,140,60,.28)')
    g.fillStyle = st
    g.fillRect(0, H * 0.7, W, H * 0.3)
    // luces rojas de antenas con halo
    for (const [bx, by] of blinks) {
      const h = g.createRadialGradient(bx, by, 0, bx, by, 9)
      h.addColorStop(0, 'rgba(255,60,50,1)')
      h.addColorStop(1, 'rgba(255,60,50,0)')
      g.fillStyle = h
      g.fillRect(bx - 9, by - 9, 18, 18)
    }
  })
  cityTex.anisotropy = 8
  const codeTex = (s, tint) => {
    seed = s
    return canvasTex(512, 300, (g, W, H) => {
      g.fillStyle = '#0b1120'
      g.fillRect(0, 0, W, H)
      g.fillStyle = '#111a2e'
      g.fillRect(0, 0, W, 22)
      ;['#ff5f57', '#febc2e', '#28c840'].forEach((c, i) => {
        g.fillStyle = c
        g.beginPath()
        g.arc(14 + i * 14, 11, 4, 0, 7)
        g.fill()
      })
      const cs = ['#c678dd', '#61afef', '#e5c07b', '#98c379', '#e06c75', tint]
      for (let y = 36; y < H - 8; y += 15) {
        let x = 14 + ((rnd() * 4) | 0) * 16
        const n = 1 + ((rnd() * 4) | 0)
        for (let k = 0; k < n; k++) {
          const w = 20 + rnd() * 80
          g.fillStyle = cs[(rnd() * cs.length) | 0]
          g.fillRect(x, y, w, 6)
          x += w + 8
        }
      }
    })
  }
  const vegRug = canvasTex(1024, 1024, (g, W, H) => {
    g.fillStyle = '#e9e3d7'
    g.beginPath()
    g.arc(W / 2, H / 2, W / 2 - 4, 0, 7)
    g.fill()
    for (let i = 0; i < 14000; i++) {
      g.fillStyle = `rgba(0,0,0,${rnd() * 0.05})`
      g.fillRect(rnd() * W, rnd() * H, 2, 2)
    }
    g.globalCompositeOperation = 'destination-in'
    g.fillStyle = '#000'
    g.beginPath()
    g.arc(W / 2, H / 2, W / 2 - 4, 0, 7)
    g.fill()
    g.globalCompositeOperation = 'source-over'
    // mismo color que la V de la pared: índigo a morado con brillo
    g.lineWidth = 10
    g.strokeStyle = '#5b3fd6'
    g.beginPath()
    g.arc(W / 2, H / 2, W / 2 - 40, 0, 7)
    g.stroke()
    const glowV = g.createRadialGradient(W / 2, H / 2, 20, W / 2, H / 2, W * 0.36)
    glowV.addColorStop(0, 'rgba(139,92,246,.45)')
    glowV.addColorStop(1, 'rgba(139,92,246,0)')
    g.fillStyle = glowV
    g.fillRect(0, 0, W, H)
    g.shadowColor = 'rgba(139,92,246,.9)'
    g.shadowBlur = 40
    drawV(g, W * 0.27, H * 0.27, W * 0.46, '#2b2f9e', '#7c4dff')
    g.shadowBlur = 0
    g.font = '700 46px system-ui, sans-serif'
    g.textAlign = 'center'
    g.fillStyle = '#4c35c9'
    g.fillText('V E Y Q O R A', W / 2, H * 0.84)
  })
  const CERT_FILES = ['devnet-associate', 'packet-tracer', 'it-essentials']
  disposables.push(woodTex, cityTex, vegRug)

  /* ── cuarto ── */
  const wallMat = M('#3f686b', { roughness: 0.92 })
  const wallMat2 = M('#375d60', { roughness: 0.92 })
  const darkWood = M('#5b3a24', { roughness: 0.5 })
  const black = M('#16171b', { roughness: 0.4, metalness: 0.3 })
  const metal = M('#9aa0aa', { roughness: 0.3, metalness: 0.9 })
  const floor = add(new THREE.PlaneGeometry(RW, RD), M('#ffffff', { map: woodTex, roughness: 0.38 }), 0, 0, 0, { rx: -Math.PI / 2, cast: false })
  floor.userData.floor = true
  // cuarto cerrado de 4 paredes para verlo en 360°; las del frente y la derecha tienen ventanales al espacio
  add(B(RW, RH, 0.2), wallMat, 0, RH / 2, -RD / 2 - 0.1, { cast: false })
  add(B(0.2, RH, RD), wallMat2, -RW / 2 - 0.1, RH / 2, 0, { cast: false })
  {
    const SILL = 0.45, TOP = 3.0
    const glassM = new THREE.MeshPhysicalMaterial({ color: '#9cc4ff', transparent: true, opacity: 0.1, roughness: 0.05, metalness: 0, depthWrite: false, side: THREE.DoubleSide })
    disposables.push(glassM)
    // frente (z = +RD/2): ventanal de x 0.2 a 4.4
    const ZF = RD / 2 + 0.1, a0 = 0.2, a1 = 4.4
    add(B(a0 + RW / 2, RH, 0.2), wallMat2, (-RW / 2 + a0) / 2, RH / 2, ZF, { cast: false })
    add(B(RW / 2 - a1, RH, 0.2), wallMat2, (a1 + RW / 2) / 2, RH / 2, ZF, { cast: false })
    add(B(a1 - a0, SILL, 0.2), wallMat2, (a0 + a1) / 2, SILL / 2, ZF, { cast: false })
    add(B(a1 - a0, RH - TOP, 0.2), wallMat2, (a0 + a1) / 2, (TOP + RH) / 2, ZF, { cast: false })
    add(new THREE.PlaneGeometry(a1 - a0, TOP - SILL), glassM, (a0 + a1) / 2, (SILL + TOP) / 2, ZF, { cast: false })
    for (let k = 0; k <= 3; k++) add(B(0.06, TOP - SILL, 0.1), black, a0 + ((a1 - a0) * k) / 3, (SILL + TOP) / 2, ZF - 0.02, { cast: false })
    // derecha (x = +RW/2): ventanal de z -2.9 a 0.9
    const XR = RW / 2 + 0.1, b0 = -2.9, b1 = 0.9
    add(B(0.2, RH, b0 + RD / 2), wallMat, XR, RH / 2, (-RD / 2 + b0) / 2, { cast: false })
    add(B(0.2, RH, RD / 2 - b1), wallMat, XR, RH / 2, (b1 + RD / 2) / 2, { cast: false })
    add(B(0.2, SILL, b1 - b0), wallMat, XR, SILL / 2, (b0 + b1) / 2, { cast: false })
    add(B(0.2, RH - TOP, b1 - b0), wallMat, XR, (TOP + RH) / 2, (b0 + b1) / 2, { cast: false })
    add(new THREE.PlaneGeometry(b1 - b0, TOP - SILL), glassM, XR, (SILL + TOP) / 2, (b0 + b1) / 2, { ry: Math.PI / 2, cast: false })
    for (let k = 0; k <= 3; k++) add(B(0.1, TOP - SILL, 0.06), black, XR - 0.02, (SILL + TOP) / 2, b0 + ((b1 - b0) * k) / 3, { cast: false })
    // ciudad de noche detrás de los ventanales
    const cityM = new THREE.MeshBasicMaterial({ map: cityTex })
    disposables.push(cityM)
    add(new THREE.PlaneGeometry(22, 11), cityM, 2.3, -0.4, RD / 2 + 3.5, { ry: Math.PI, cast: false })
    add(new THREE.PlaneGeometry(22, 11), cityM, RW / 2 + 3.5, -0.4, -1.0, { ry: -Math.PI / 2, cast: false })
    // techo con luces empotradas
    add(new THREE.PlaneGeometry(RW + 0.4, RD + 0.4), M('#d9d2c7', { roughness: 0.95 }), 0, RH + 0.001, 0, { rx: Math.PI / 2, cast: false })
    const dl = new THREE.MeshBasicMaterial({ color: '#fff1d6' })
    disposables.push(dl)
    for (const x of [-3, 0, 3]) for (const z of [-2, 1.5]) add(new THREE.CircleGeometry(0.09, 20), dl, x, RH - 0.005, z, { rx: Math.PI / 2, cast: false })
  }
  // ventanal con ciudad de noche
  add(new THREE.PlaneGeometry(4.6, 2.4), new THREE.MeshBasicMaterial({ map: cityTex }), 2.3, 1.75, -RD / 2 + 0.01, { cast: false })
  for (let i = 0; i <= 4; i++) add(B(0.06, 2.5, 0.08), black, i * 1.15, 1.75, -RD / 2 + 0.05)
  add(B(4.7, 0.08, 0.1), black, 2.3, 0.53, -RD / 2 + 0.06)
  add(B(4.7, 0.08, 0.1), black, 2.3, 2.97, -RD / 2 + 0.06)
  const glowLine = M('#f1ece4', { roughness: 0.6 })
  add(B(RW, 0.1, 0.03), glowLine, 0, 0.05, -RD / 2 + 0.02, { cast: false })
  add(B(0.03, 0.1, RD), glowLine, -RW / 2 + 0.02, 0.05, 0, { cast: false })
  add(B(RW, 0.1, 0.03), glowLine, 0, 0.05, RD / 2 - 0.02, { cast: false })
  add(B(0.03, 0.1, RD), glowLine, RW / 2 - 0.02, 0.05, 0, { cast: false })
  // alfombra redonda de Veyqora
  add(new THREE.PlaneGeometry(3.2, 3.2), M('#fff', { map: vegRug, roughness: 1, alphaTest: 0.5, polygonOffset: true, polygonOffsetFactor: -2 }), 0.6, 0.015, 1.05, { rx: -Math.PI / 2, cast: false })
  // neón BRYAN RAMOS
  const neon = canvasTex(1024, 200, (g, W, H) => {
    g.font = '800 120px system-ui, sans-serif'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.shadowColor = ORANGE
    g.shadowBlur = 30
    g.fillStyle = '#f0d48f'
    g.fillText('BRYAN RAMOS', W / 2, H / 2)
  })
  add(new THREE.PlaneGeometry(2.6, 0.5), new THREE.MeshBasicMaterial({ map: neon, transparent: true }), -2.4, 2.95, -RD / 2 + 0.02, { cast: false })
  // V de Veyqora en 3D con halo morado, grande en la pared izquierda (abre su página web)
  {
    const S = 1.15, ZC = 2.95, YC = 2.0, X0 = -RW / 2 + 0.03
    const shapes = V_PARTS.map((pts) => {
      const sh = new THREE.Shape()
      pts.forEach(([x, y], i) => (i ? sh.lineTo(x * S, -y * S) : sh.moveTo(x * S, -y * S)))
      return sh
    })
    const geo = new THREE.ExtrudeGeometry(shapes, { depth: 0.07, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.01, bevelSegments: 2 })
    const v = add(geo, M('#2b2f9e', { emissive: '#4338ca', emissiveIntensity: 0.55, metalness: 0.5, roughness: 0.3 }), X0 + 0.04, YC + 0.5 * S, ZC + 0.51 * S, { ry: Math.PI / 2, hot: 'veyqora' })
    v.castShadow = true
    const halo = canvasTex(256, 256, (g, W, H) => {
      const gr = g.createRadialGradient(W / 2, H / 2, 6, W / 2, H / 2, W / 2)
      gr.addColorStop(0, 'rgba(139,92,246,.75)')
      gr.addColorStop(1, 'rgba(139,92,246,0)')
      g.fillStyle = gr
      g.fillRect(0, 0, W, H)
    })
    add(new THREE.PlaneGeometry(2.2, 2.2), new THREE.MeshBasicMaterial({ map: halo, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), X0 + 0.01, YC, ZC, { ry: Math.PI / 2, cast: false })
    light(X0 + 0.6, YC, ZC, '#8b5cf6', 4, 3.2)
  }
  // puerta (Inicio) en la pared izquierda
  {
    const z = -3.35
    add(B(0.08, 2.2, 1.02), M('#2a2c31'), -RW / 2 + 0.04, 1.1, z, { hot: 'home' })
    add(B(0.06, 2.08, 0.9), M('#5a4636', { roughness: 0.5 }), -RW / 2 + 0.08, 1.04, z, { hot: 'home' })
    add(B(0.05, 0.05, 0.2), metal, -RW / 2 + 0.14, 1.0, z + 0.3)
    const sign = canvasTex(256, 80, (g, W, H) => {
      g.fillStyle = '#0b1120'
      g.fillRect(0, 0, W, H)
      g.font = '700 40px system-ui, sans-serif'
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.fillStyle = ORANGE
      g.fillText('INICIO', W / 2, H / 2 + 2)
    })
    add(new THREE.PlaneGeometry(0.5, 0.16), new THREE.MeshBasicMaterial({ map: sign }), -RW / 2 + 0.09, 2.35, z, { ry: Math.PI / 2, cast: false })
  }
  const screens = [], stems = []
  // escritorio con dos monitores (Proyectos)
  {
    const g = new THREE.Group()
    g.position.set(-2.2, 0, -3.25)
    scene.add(g)
    const o = { parent: g, hot: 'projects' }
    add(B(2.4, 0.06, 0.9), darkWood, 0, 0.76, 0, o)
    add(B(0.06, 0.74, 0.8), black, -1.1, 0.37, 0, o)
    add(B(0.06, 0.74, 0.8), black, 1.1, 0.37, 0, o)
    for (const [x, ry, s] of [[-0.48, 0.18, 11], [0.48, -0.18, 23]]) {
      add(B(0.86, 0.52, 0.04), black, x, 1.18, -0.18, { ...o, ry })
      const ct = codeTex(s, ORANGE)
      ct.wrapT = THREE.RepeatWrapping
      ct.repeat.y = 0.85
      screens.push(ct)
      add(new THREE.PlaneGeometry(0.82, 0.48), new THREE.MeshBasicMaterial({ map: ct }), x + Math.sin(ry) * 0.022, 1.18, -0.154, { ...o, ry, cast: false })
      add(B(0.05, 0.36, 0.05), metal, x, 0.95, -0.22, o)
    }
    add(B(0.9, 0.02, 0.3), M('#1d1f24'), 0, 0.8, 0.18, o)
    add(new THREE.CylinderGeometry(0.05, 0.045, 0.11, 20), M(ORANGE), -0.85, 0.85, 0.15, o)
    const ch = new THREE.Group()
    ch.position.set(-2.15, 0, -2.3)
    ch.rotation.y = 0.3
    scene.add(ch)
    const co = { parent: ch }
    add(B(0.55, 0.08, 0.52), black, 0, 0.5, 0, co)
    add(B(0.52, 0.7, 0.07), black, 0, 0.92, 0.26, co)
    add(B(0.06, 0.7, 0.075), M(ORANGE), 0, 0.92, 0.265, co)
    add(new THREE.CylinderGeometry(0.03, 0.03, 0.42), metal, 0, 0.25, 0, co)
    add(new THREE.CylinderGeometry(0.3, 0.3, 0.04, 5), black, 0, 0.04, 0, co)
  }
  // estante con libros (Skills)
  {
    const X = -4.75
    add(B(0.4, 2.4, 2.0), darkWood, X, 1.2, -1.6, { hot: 'skills' })
    const TECH = [
      ['JS', '#f7df1e', '#111'], ['TS', '#3178c6'], ['React', '#61dafb', '#0b1120'], ['Java', '#e76f00'],
      ['Spring', '#6db33f'], ['Node', '#539e43'], ['SQL', '#336791'], ['Mongo', '#47a248'],
      ['Py', '#3776ab'], ['Git', '#f05032'], ['HTML', '#e34f26'], ['CSS', '#2965f1'],
    ]
    const side = M('#1b1d22', { roughness: 0.5 })
    for (let i = 0; i < 4; i++) add(B(0.36, 0.03, 1.9), M('#4a3628'), X + 0.02, 0.35 + i * 0.55, -1.6, { hot: 'skills' })
    TECH.forEach(([label, bg, fg = '#fff'], k) => {
      const row = (k / 3) | 0, col = k % 3
      const face = canvasTex(128, 128, (g, W, H) => {
        g.fillStyle = bg
        g.fillRect(0, 0, W, H)
        g.fillStyle = 'rgba(255,255,255,.18)'
        g.fillRect(0, 0, W, 10)
        g.fillStyle = fg
        g.font = `800 ${label.length > 4 ? 30 : label.length > 2 ? 38 : 52}px system-ui, sans-serif`
        g.textAlign = 'center'
        g.textBaseline = 'middle'
        g.fillText(label, W / 2, H / 2 + 3)
      })
      const top = M(bg, { roughness: 0.45 })
      const front = M('#fff', { map: face, roughness: 0.45, emissive: '#fff', emissiveMap: face, emissiveIntensity: 0.35 })
      const s = 0.3 + ((k * 7) % 3) * 0.02
      const cube = add(B(s, s, s), [front, side, top, top, top, top], X + 0.06, 0.365 + row * 0.55 + s / 2, -2.2 + col * 0.6, { hot: 'skills', ry: ((k * 5) % 3 - 1) * 0.12 })
      cube.userData.bob = 0
    })
  }
  // certificados reales en la pared izquierda
  {
    const loader = new THREE.TextureLoader()
    CERT_FILES.forEach((f, i) => {
      const z = -0.2 + i * 1.0
      add(B(0.04, 0.62, 0.84), black, -RW / 2 + 0.03, 1.85, z, { hot: 'certs' })
      const tex = loader.load(`${BASE}certificados/${f}-mini.jpg`)
      tex.colorSpace = THREE.SRGBColorSpace
      disposables.push(tex)
      add(new THREE.PlaneGeometry(0.76, 0.54), M('#fff', { map: tex, roughness: 0.8 }), -RW / 2 + 0.055, 1.85, z, { ry: Math.PI / 2, cast: false, hot: 'certs' })
    })
  }
  // vitrina con trofeos dorados bajo los certificados (como en el mini mundo)
  const gold = M('#f2b33d', { metalness: 1, roughness: 0.22, emissive: '#7a4a00', emissiveIntensity: 0.25, envMapIntensity: 1.2 })
  {
    const o = { hot: 'certs' }
    add(B(0.5, 0.82, 2.3), black, -4.72, 0.41, 0.8, o)
    add(B(0.52, 0.03, 2.32), M('#2a2c31'), -4.72, 0.835, 0.8, o)
    add(B(0.02, 0.6, 2.2), new THREE.MeshBasicMaterial({ color: ORANGE }), -4.46, 0.45, 0.8, { cast: false })
    const cup = new THREE.LatheGeometry(
      [[0, 0], [0.11, 0], [0.11, 0.035], [0.035, 0.06], [0.03, 0.17], [0.05, 0.2], [0.13, 0.26], [0.15, 0.42], [0.14, 0.43]].map(([x, y]) => new THREE.Vector2(x, y)),
      28,
    )
    ;[[-0.1, 1.0], [0.8, 1.25], [1.7, 1.0]].forEach(([z, sc]) => {
      add(B(0.24, 0.12, 0.24), M('#1d1f24'), -4.68, 0.91, z, o)
      const c = add(cup, gold, -4.68, 0.97, z, o)
      c.scale.setScalar(sc)
      const hd = new THREE.TorusGeometry(0.07 * sc, 0.014 * sc, 8, 20, Math.PI)
      add(hd, gold, -4.68, 0.97 + 0.33 * sc, z - 0.15 * sc, { ...o, ry: Math.PI / 2 })
      add(hd, gold, -4.68, 0.97 + 0.33 * sc, z + 0.15 * sc, { ...o, ry: -Math.PI / 2 })
    })
    light(-4.1, 1.5, 0.8, '#ffcf7a', 2.2, 2.6)
  }
  // sofá (Sobre mí) casi al medio del cuarto, sobre la alfombra, con mesa de centro
  {
    const sofa = M('#9aa1ab', { roughness: 0.95 })
    const g = new THREE.Group()
    g.position.set(0.6, 0, 2.0)
    scene.add(g)
    const o = { hot: 'about', parent: g }
    add(B(2.2, 0.26, 0.86), sofa, 0, 0.3, 0, o)
    for (const x of [-0.53, 0.53]) add(B(1.04, 0.14, 0.78), sofa, x, 0.5, -0.03, o)
    add(B(2.2, 0.5, 0.2), sofa, 0, 0.66, 0.36, o)
    for (const x of [-1.0, 1.0]) add(B(0.2, 0.32, 0.86), sofa, x, 0.53, 0, o)
    for (const [x, z] of [[-1.0, -0.36], [1.0, -0.36], [-1.0, 0.36], [1.0, 0.36]]) add(B(0.05, 0.17, 0.05), black, x, 0.085, z, o)
    add(B(0.46, 0.4, 0.14), M(ORANGE, { roughness: 1 }), -0.65, 0.75, 0.2, { ...o, rx: -0.25, ry: 0.15 })
    add(B(0.42, 0.36, 0.13), M('#5EEAD4', { roughness: 1 }), 0.68, 0.74, 0.2, { ...o, rx: -0.25, ry: -0.1 })
    // mesa de centro
    const t = { hot: 'about' }
    add(B(1.0, 0.05, 0.55), M('#1d1f24', { roughness: 0.3, metalness: 0.4 }), 0.6, 0.4, 0.93, t)
    for (const [x, z] of [[0.15, 0.7], [1.05, 0.7], [0.15, 1.16], [1.05, 1.16]]) add(B(0.04, 0.38, 0.04), metal, x, 0.19, z, t)
    add(B(0.34, 0.04, 0.24), M('#e9e4dc'), 0.5, 0.445, 0.95, { ...t, ry: 0.2 })
    add(new THREE.CylinderGeometry(0.045, 0.04, 0.1, 18), M(ORANGE), 0.85, 0.475, 0.88, t)
  }
  // máquina de juego con el rompecabezas de Rocky
  const arcadeScr = document.createElement('canvas')
  arcadeScr.width = 512
  arcadeScr.height = 400
  const arcadeTex = new THREE.CanvasTexture(arcadeScr)
  arcadeTex.colorSpace = THREE.SRGBColorSpace
  disposables.push(arcadeTex)
  {
    const g = new THREE.Group()
    g.position.set(-1.55, 0, 3.55)
    g.rotation.y = Math.PI
    scene.add(g)
    const o = { parent: g, hot: 'puzzle' }
    const body = M('#17181d', { roughness: 0.45, metalness: 0.2 })
    const orange = M(ORANGE, { roughness: 0.5, emissive: ORANGE, emissiveIntensity: 0.25 })
    add(B(0.86, 1.0, 0.72), body, 0, 0.5, 0, o)
    add(B(0.86, 0.95, 0.5), body, 0, 1.47, -0.11, o)
    add(B(0.9, 0.1, 0.76), orange, 0, 0.05, 0, o)
    for (const sx of [-0.44, 0.44]) {
      add(B(0.025, 1.9, 0.78), M('#22242b'), sx, 0.97, -0.02, o)
      add(B(0.03, 1.2, 0.06), orange, sx * 1.02, 1.0, 0.22, { ...o, rx: 0.32 })
    }
    const cp = add(B(0.84, 0.08, 0.42), M('#22242b'), 0, 1.02, 0.28, { ...o, rx: 0.25 })
    add(new THREE.CylinderGeometry(0.015, 0.015, 0.12), metal, -0.2, 1.11, 0.27, o)
    add(new THREE.SphereGeometry(0.04, 14, 10), M('#e11d48'), -0.2, 1.18, 0.27, o)
    ;['#22d3ee', '#facc15', '#f43f5e', '#a3e635'].forEach((c, i) =>
      add(new THREE.CylinderGeometry(0.03, 0.03, 0.025, 16), M(c, { emissive: c, emissiveIntensity: 0.6 }), 0.04 + (i % 2) * 0.1, 1.09 + ((i / 2) | 0) * -0.01, 0.22 + ((i / 2) | 0) * 0.1, o),
    )
    cp.castShadow = false
    add(new THREE.PlaneGeometry(0.72, 0.56), new THREE.MeshBasicMaterial({ map: arcadeTex }), 0, 1.47, 0.15, { ...o, rx: -0.12, cast: false })
    const marq = canvasTex(512, 128, (gg, W, H) => {
      const gr = gg.createLinearGradient(0, 0, W, 0)
      gr.addColorStop(0, '#ff3d00')
      gr.addColorStop(1, ORANGE)
      gg.fillStyle = gr
      gg.fillRect(0, 0, W, H)
      gg.fillStyle = '#fff'
      gg.font = '900 64px system-ui, sans-serif'
      gg.textAlign = 'center'
      gg.textBaseline = 'middle'
      gg.fillText('ROCKY P1', W / 2, H / 2 + 3)
    })
    add(B(0.86, 0.24, 0.5), body, 0, 2.06, -0.1, o)
    add(new THREE.PlaneGeometry(0.8, 0.2), new THREE.MeshBasicMaterial({ map: marq }), 0, 2.06, 0.152, { ...o, cast: false })
    light(-1.55, 1.6, 2.95, ORANGE, 2.2, 2.4)
  }
  {
    const o = { hot: 'puzzle' }
    add(new THREE.CylinderGeometry(0.42, 0.45, 0.14, 32), M('#5a3420', { roughness: 1 }), -0.35, 0.07, 3.35, o)
    add(new THREE.CylinderGeometry(0.32, 0.32, 0.06, 32), M('#8a5a3a', { roughness: 1 }), -0.35, 0.12, 3.35, o)
    // huesito
    const bone = M('#f5efe4', { roughness: 0.8 })
    add(new THREE.CylinderGeometry(0.025, 0.025, 0.2, 10), bone, -0.25, 0.18, 3.3, { ...o, rx: Math.PI / 2, ry: 0.6 })
  }
  const rockyImg = new Image()
  rockyImg.onload = () => drawArcade(0)
  rockyImg.src = `${BASE}rocky.jpg`
  function drawArcade(tt) {
    const g = arcadeScr.getContext('2d'), W = arcadeScr.width, H = arcadeScr.height
    g.fillStyle = '#050816'
    g.fillRect(0, 0, W, H)
    const N = 3, S = 100, ox = (W - N * S) / 2 + 60, oy = 60
    const gap = (Math.floor(tt) % 9)
    if (rockyImg.complete && rockyImg.naturalWidth) {
      const iw = rockyImg.naturalWidth, ih = rockyImg.naturalHeight, m = Math.min(iw, ih)
      for (let i = 0; i < N * N; i++) {
        if (i === gap) continue
        const cx = i % N, cy = (i / N) | 0
        g.drawImage(rockyImg, (iw - m) / 2 + (cx * m) / N, (ih - m) / 2 + (cy * m) / N, m / N, m / N, ox + cx * S + 2, oy + cy * S + 2, S - 4, S - 4)
      }
    }
    g.strokeStyle = ORANGE
    g.lineWidth = 3
    g.strokeRect(ox + (gap % N) * S + 4, oy + ((gap / N) | 0) * S + 4, S - 8, S - 8)
    g.fillStyle = '#fff'
    g.font = '800 30px ui-monospace, monospace'
    g.fillText('ROCKY', 24, 110)
    g.fillStyle = ORANGE
    g.fillText('PUZZLE', 24, 148)
    g.fillStyle = '#5EEAD4'
    g.font = '600 18px ui-monospace, monospace'
    g.fillText('PRESS E', 24, 200)
    g.fillStyle = 'rgba(255,255,255,.05)'
    for (let y = 0; y < H; y += 4) g.fillRect(0, y, W, 1)
    arcadeTex.needsUpdate = true
  }

  // plantas con hojas de verdad (como en una oficina real)
  const leafGeo = (() => {
    const sh = new THREE.Shape()
    sh.moveTo(0, 0)
    sh.bezierCurveTo(0.09, 0.1, 0.08, 0.32, 0, 0.42)
    sh.bezierCurveTo(-0.08, 0.32, -0.09, 0.1, 0, 0)
    const g = new THREE.ShapeGeometry(sh, 6)
    disposables.push(g)
    return g
  })()
  const leafM = M('#2f7a3c', { roughness: 0.55, side: THREE.DoubleSide })
  const leafM2 = M('#3f9150', { roughness: 0.55, side: THREE.DoubleSide })
  function plant(x, z, sc, sd) {
    seed = sd
    add(new THREE.CylinderGeometry(0.2 * sc, 0.15 * sc, 0.42 * sc, 24), M('#ece7de', { roughness: 0.5 }), x, 0.21 * sc, z)
    add(new THREE.CylinderGeometry(0.18 * sc, 0.18 * sc, 0.02, 24), M('#3b2a1e', { roughness: 1 }), x, 0.42 * sc, z, { cast: false })
    for (let i = 0; i < 22; i++) {
      const a = rnd() * Math.PI * 2, h = 0.45 + rnd() * 0.9
      const stem = new THREE.Group()
      stem.position.set(x, 0.42 * sc, z)
      stem.rotation.y = a
      stem.userData.ph = rnd() * 6
      stems.push(stem)
      scene.add(stem)
      const lf = new THREE.Mesh(leafGeo, rnd() < 0.5 ? leafM : leafM2)
      lf.position.set(0, h * sc, 0.06 * sc + rnd() * 0.12 * sc)
      lf.rotation.x = 0.5 + rnd() * 0.9
      lf.scale.setScalar(sc * (0.8 + rnd() * 0.6))
      lf.castShadow = !mobile
      stem.add(lf)
      const st = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.008, h * sc, 5), leafM)
      disposables.push(st.geometry)
      st.position.set(0, (h * sc) / 2, 0.04 * sc)
      st.rotation.x = 0.08
      stem.add(st)
    }
  }
  plant(0.55, -3.65, 1, 9)
  plant(3.05, 3.6, 1.05, 21)
  // lámpara de pie
  add(new THREE.CylinderGeometry(0.02, 0.02, 1.6), metal, 4.4, 0.8, -3.4)
  add(new THREE.CylinderGeometry(0.2, 0.2, 0.03, 24), black, 4.4, 0.015, -3.4)
  add(new THREE.CylinderGeometry(0.16, 0.26, 0.3, 24, 1, true), M('#f5ecd9', { emissive: '#ffd7a0', emissiveIntensity: 0.9, side: THREE.DoubleSide }), 4.4, 1.7, -3.4)
  // celular gigante (Redes)
  {
    const o = { hot: 'social' }
    add(B(0.5, 0.5, 0.45), black, 2.6, 0.25, -3.68, o)
    add(B(0.44, 0.86, 0.06), M('#0e0e10', { metalness: 0.4, roughness: 0.3 }), 2.6, 0.95, -3.6, o)
    const scr = canvasTex(256, 512, (g, W, H) => {
      g.fillStyle = '#15151a'
      g.fillRect(0, 0, W, H)
      const apps = [['#d62976', 'IG'], ['#1877f2', 'f'], ['#25d366', 'W'], ['#e9e9e9', 'GH']]
      apps.forEach(([c, l], i) => {
        const x = 40 + (i % 2) * 100, y = 90 + ((i / 2) | 0) * 110
        g.fillStyle = c
        g.beginPath()
        g.roundRect(x, y, 76, 76, 18)
        g.fill()
        g.fillStyle = c === '#e9e9e9' ? '#111' : '#fff'
        g.font = '800 30px system-ui, sans-serif'
        g.textAlign = 'center'
        g.textBaseline = 'middle'
        g.fillText(l, x + 38, y + 40)
      })
      g.fillStyle = ORANGE
      g.font = '600 26px system-ui, sans-serif'
      g.textAlign = 'center'
      g.fillText('@alexis', W / 2, 400)
    })
    add(new THREE.PlaneGeometry(0.4, 0.8), new THREE.MeshBasicMaterial({ map: scr }), 2.6, 0.95, -3.568, { cast: false, ...o })
  }
  // tocadiscos (Música)
  {
    const TX = 4.55, TZ = 1.9, o = { hot: 'music' }
    add(B(0.5, 0.6, 1.3), darkWood, TX, 0.3, TZ, o)
    add(B(0.4, 0.05, 0.5), M('#e9e4dc'), TX, 0.625, TZ, o)
    const disc = add(new THREE.CylinderGeometry(0.17, 0.17, 0.012, 40), M('#0c0c0c', { roughness: 0.25 }), TX, 0.655, TZ, o)
    disc.userData.spin = true
    add(new THREE.CylinderGeometry(0.05, 0.05, 0.014, 20), M('#1DB954'), TX, 0.658, TZ, o)
    add(B(0.28, 0.42, 0.28), black, TX, 0.81, TZ - 0.5, o)
    add(B(0.28, 0.42, 0.28), black, TX, 0.81, TZ + 0.5, o)
    var vinyl = disc
  }
  // cuadro de Rocky sobre el tocadiscos: marco de madera, paspartú blanco y lámpara de cuadro
  {
    const X = RW / 2, Z = 2.65, Y = 1.95, o = { hot: "music" }
    add(B(0.05, 1.12, 1.12), M('#3b2417', { roughness: 0.55 }), X - 0.025, Y, Z, o)
    add(new THREE.PlaneGeometry(1.0, 1.0), M('#f4efe6', { roughness: 0.9 }), X - 0.052, Y, Z, { ry: -Math.PI / 2, cast: false, ...o })
    const tex = new THREE.TextureLoader().load(`${BASE}rocky.jpg`)
    tex.colorSpace = THREE.SRGBColorSpace
    disposables.push(tex)
    add(new THREE.PlaneGeometry(0.74, 0.74), M('#fff', { map: tex, roughness: 0.6 }), X - 0.054, Y, Z, { ry: -Math.PI / 2, cast: false, ...o })
    const brass = M('#c9a25a', { metalness: 0.9, roughness: 0.3 })
    add(B(0.16, 0.03, 0.03), brass, X - 0.08, Y + 0.66, Z, { cast: false })
    add(new THREE.CylinderGeometry(0.035, 0.035, 0.5, 16), brass, X - 0.16, Y + 0.68, Z, { rx: Math.PI / 2, cast: false })
    light(X - 0.45, Y + 0.6, Z, '#ffe2b8', 1.6, 1.8)
  }
  // buzón naranja con @ (Contacto), como en el mini mundo
  {
    const g = new THREE.Group()
    g.position.set(4.22, 0, -0.4)
    g.rotation.y = -Math.PI / 2
    scene.add(g)
    const o = { parent: g, hot: 'contact' }
    const mb = M(ORANGE, { roughness: 0.4, metalness: 0.3, emissive: '#5c4308', emissiveIntensity: 0.25 })
    add(new THREE.CylinderGeometry(0.035, 0.035, 1.0, 14), black, 0, 0.5, 0, o)
    add(B(0.36, 0.26, 0.55), mb, 0, 1.13, 0, o)
    const roof = add(new THREE.CylinderGeometry(0.18, 0.18, 0.55, 24, 1, false, 0, Math.PI), mb, 0, 1.26, 0, { ...o, rx: Math.PI / 2 })
    roof.rotation.z = Math.PI / 2
    add(B(0.3, 0.02, 0.02), black, 0, 1.2, 0.28, o)
    const at = canvasTex(128, 128, (gg, W, H) => {
      gg.fillStyle = '#fff'
      gg.font = '900 96px system-ui, sans-serif'
      gg.textAlign = 'center'
      gg.textBaseline = 'middle'
      gg.fillText('@', W / 2, H / 2 + 6)
    })
    add(new THREE.PlaneGeometry(0.22, 0.22), new THREE.MeshBasicMaterial({ map: at, transparent: true }), 0.182, 1.16, 0, { ...o, ry: Math.PI / 2, cast: false })
    add(new THREE.PlaneGeometry(0.22, 0.22), new THREE.MeshBasicMaterial({ map: at, transparent: true }), -0.182, 1.16, 0, { ...o, ry: -Math.PI / 2, cast: false })
    var flag = add(B(0.02, 0.22, 0.08), M('#e11d48'), 0.19, 1.3, -0.15, o)
    add(new THREE.CylinderGeometry(0.2, 0.24, 0.04, 24), black, 0, 0.02, 0, o)
  }
  // servidor junto al escritorio (Proyectos) con luces que parpadean
  const leds = []
  {
    const o = { hot: 'projects' }
    add(B(0.55, 1.5, 0.55), M('#121318', { roughness: 0.35, metalness: 0.4 }), -0.65, 0.75, -3.62, o)
    for (let i = 0; i < 7; i++) {
      add(B(0.5, 0.012, 0.01), M('#2a2c33'), -0.65, 0.2 + i * 0.18, -3.34, o)
      for (let k = 0; k < 4; k++) {
        const c = k === 3 ? ORANGE : i % 3 ? '#22c55e' : '#5EEAD4'
        const lm = new THREE.MeshBasicMaterial({ color: c })
        disposables.push(lm)
        add(B(0.03, 0.02, 0.01), lm, -0.85 + k * 0.05, 0.28 + i * 0.18, -3.34, { cast: false })
        leds.push({ m: lm, c: new THREE.Color(c), ph: Math.random() * 6, sp: 1 + Math.random() * 5 })
      }
    }
  }
  // cajón de vinilos y notas que flotan (Música)
  {
    const o = { hot: 'music' }
    add(B(0.55, 0.45, 0.55), M('#5a3a26', { roughness: 0.8 }), 4.6, 0.225, 3.12, o)
    ;['#1DB954', '#e9c46a', '#e11d48', '#facc15', '#5EEAD4', '#8b5cf6', '#f8fafc'].forEach((c, i) =>
      add(B(0.42, 0.42, 0.012), M(c, { roughness: 0.6 }), 4.6, 0.5, 2.92 + i * 0.06, { ...o, rx: -0.12 + i * 0.03 }),
    )
  }
  // lámparas colgantes
  for (const [x, z] of [[-2.2, -3.0], [2.3, -2.6], [0.6, 0.6]]) {
    add(new THREE.CylinderGeometry(0.004, 0.004, 1.1), black, x, RH - 0.55, z, { cast: false })
    add(new THREE.ConeGeometry(0.26, 0.24, 28, 1, true), M('#2a2a2e', { side: THREE.DoubleSide, metalness: 0.5, roughness: 0.4 }), x, RH - 1.2, z, { cast: false })
    add(new THREE.SphereGeometry(0.06, 12, 10), new THREE.MeshBasicMaterial({ color: '#ffe2b8' }), x, RH - 1.28, z, { cast: false })
    light(x, RH - 1.35, z, '#ffd2a0', 2.2, 4.5)
  }
  /* ── luces ── */
  scene.add(new THREE.HemisphereLight('#fff1de', '#4a3020', 0.7))
  const sun = new THREE.DirectionalLight('#cfe0ff', 0.6)
  sun.position.set(4, 8, 3)
  sun.castShadow = !mobile
  sun.shadow.mapSize.set(1024, 1024)
  Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7 })
  sun.shadow.bias = -0.0005
  scene.add(sun)
  // pocas luces puntuales: el relleno lo da el entorno y la luz hemisférica (más fluido en cualquier PC)
  scene.add(new THREE.AmbientLight('#ffe8d0', 0.25))

  /* ── el cuarto flota en el espacio, como el mini mundo ── */
  scene.background = canvasTex(64, 512, (g, W, H) => {
    const gr = g.createLinearGradient(0, 0, 0, H)
    gr.addColorStop(0, '#071226')
    gr.addColorStop(0.55, '#0d2552')
    gr.addColorStop(1, '#163a7a')
    g.fillStyle = gr
    g.fillRect(0, 0, W, H)
  })
  disposables.push(scene.background)
  {
    // losa del piso con bordes que brillan
    const T = 0.75
    add(B(RW + 0.2, T, RD + 0.2), M('#2a1c14', { roughness: 0.9 }), 0, -T / 2 - 0.001, 0, { cast: false })
    const edge = new THREE.MeshBasicMaterial({ color: '#e9c46a' })
    const soft = new THREE.MeshBasicMaterial({ color: ORANGE, transparent: true, opacity: 0.25, depthWrite: false, blending: THREE.AdditiveBlending })
    disposables.push(edge, soft)
    const X2 = RW / 2 + 0.1, Z2 = RD / 2 + 0.1
    for (const y of [0, -T]) {
      add(B(RW + 0.24, 0.035, 0.035), edge, 0, y, Z2, { cast: false })
      add(B(0.035, 0.035, RD + 0.24), edge, X2, y, 0, { cast: false })
      add(B(RW + 0.3, 0.12, 0.12), soft, 0, y, Z2, { cast: false })
      add(B(0.12, 0.12, RD + 0.3), soft, X2, y, 0, { cast: false })
    }
    add(B(0.035, T, 0.035), edge, X2, -T / 2, Z2, { cast: false })
    add(B(0.035, T, 0.035), edge, -X2, -T / 2, Z2, { cast: false })
    add(B(0.035, T, 0.035), edge, X2, -T / 2, -Z2, { cast: false })
    // borde de luz arriba de las paredes y en las esquinas abiertas
    const glass = new THREE.MeshBasicMaterial({ color: '#f8e8c0', transparent: true, opacity: 0.8 })
    disposables.push(glass)
    add(B(RW + 0.2, 0.03, 0.03), glass, 0, RH, -RD / 2 - 0.2, { cast: false })
    add(B(0.03, 0.03, RD + 0.2), glass, -RW / 2 - 0.2, RH, 0, { cast: false })
    add(B(0.03, RH, 0.03), glass, -RW / 2 - 0.2, RH / 2, RD / 2, { cast: false })
    add(B(0.03, RH, 0.03), glass, RW / 2, RH / 2, -RD / 2 - 0.2, { cast: false })
  }
  // estrellas
  {
    const N = 1400, pos = new Float32Array(N * 3), col = new Float32Array(N * 3)
    for (let i = 0; i < N; i++) {
      const u = rnd() * 2 - 1, a = rnd() * Math.PI * 2, r = 28 + rnd() * 20
      const q = Math.sqrt(1 - u * u)
      pos.set([Math.cos(a) * q * r, u * r * 0.8 + 4, Math.sin(a) * q * r], i * 3)
      const b = 0.35 + rnd() * 0.65
      col.set([b, b, Math.min(1, b + 0.1)], i * 3)
    }
    const gg = new THREE.BufferGeometry()
    gg.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    gg.setAttribute('color', new THREE.BufferAttribute(col, 3))
    const sm = new THREE.PointsMaterial({ size: 0.14, vertexColors: true, transparent: true, depthWrite: false })
    scene.add(new THREE.Points(gg, sm))
    disposables.push(gg, sm)
  }
  // íconos de código flotando alrededor
  const floaters = []
  {
    const icon = (draw) => {
      const tex = canvasTex(256, 256, draw)
      const m = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false })
      disposables.push(tex, m)
      return m
    }
    const txt = (t, c, size = 120) => (g, W, H) => {
      g.font = `800 ${size}px ui-monospace, monospace`
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.shadowColor = c
      g.shadowBlur = 24
      g.fillStyle = c
      g.fillText(t, W / 2, H / 2)
    }
    const db = (g, W, H) => {
      g.shadowColor = '#60a5fa'
      g.shadowBlur = 20
      for (let i = 2; i >= 0; i--) {
        g.fillStyle = i % 2 ? '#3b82f6' : '#60a5fa'
        g.beginPath()
        g.ellipse(W / 2, 70 + i * 50, 70, 26, 0, 0, 7)
        g.fill()
        g.fillRect(W / 2 - 70, 70 + i * 50, 140, 40)
        g.beginPath()
        g.ellipse(W / 2, 110 + i * 50, 70, 26, 0, 0, 7)
        g.fill()
      }
    }
    const cloud = (g, W, H) => {
      g.shadowColor = ORANGE
      g.shadowBlur = 24
      g.fillStyle = '#e9c46a'
      g.beginPath()
      g.arc(100, 140, 50, 0, 7)
      g.arc(150, 115, 60, 0, 7)
      g.arc(190, 150, 40, 0, 7)
      g.fill()
      g.fillRect(60, 140, 160, 50)
      g.shadowBlur = 0
      g.fillStyle = '#5c4308'
      g.font = '700 30px ui-monospace, monospace'
      g.textAlign = 'center'
      g.fillText('deploy', 140, 175)
    }
    const term = (g, W, H) => {
      g.shadowColor = '#22c55e'
      g.shadowBlur = 24
      g.fillStyle = '#052e16'
      g.strokeStyle = '#22c55e'
      g.lineWidth = 8
      g.beginPath()
      g.roundRect(30, 60, 196, 136, 18)
      g.fill()
      g.stroke()
      g.shadowBlur = 0
      g.fillStyle = '#86efac'
      for (let i = 0; i < 4; i++) g.fillRect(56, 100 + i * 22, 60 + ((i * 37) % 80), 8)
    }
    const items = [
      [txt('</>', '#e9c46a'), -8.5, 4.6, -3, 1.6],
      [db, -9.5, 1.8, 2.5, 1.5],
      [txt('{ }', '#facc15'), 9.8, 2.6, 0.5, 1.5],
      [txt('( ) =>', '#c084fc', 70), -7.5, 0.6, 6.5, 1.6],
      [cloud, 8.5, 4.4, -5, 1.8],
      [term, 6.8, 0.2, 7.0, 1.5],
      [txt('</>', '#5EEAD4', 100), 3.5, 6.2, -9, 1.3],
      [txt(';', '#60a5fa', 140), 1.5, -2.6, 8.5, 1.0],
    ]
    items.forEach(([draw, x, y, z, sc], i) => {
      const sp = new THREE.Sprite(icon(draw))
      sp.position.set(x, y, z)
      sp.scale.setScalar(sc)
      scene.add(sp)
      floaters.push({ sp, y, ph: i * 1.7 })
    })
    // líneas de constelación
    const lm = new THREE.LineDashedMaterial({ color: '#7dd3fc', dashSize: 0.18, gapSize: 0.14, transparent: true, opacity: 0.55 })
    disposables.push(lm)
    for (const pts of [[[-14, 1, -6], [-9.5, 3, -2], [-7.2, 4.2, -1]], [[7, -1.5, 6], [10.5, 0, 3], [14, 1.4, 1]]]) {
      const lg = new THREE.BufferGeometry().setFromPoints(pts.map((p) => new THREE.Vector3(...p)))
      const line = new THREE.Line(lg, lm)
      line.computeLineDistances()
      scene.add(line)
      disposables.push(lg)
      for (const p of pts) add(new THREE.SphereGeometry(0.07, 10, 8), new THREE.MeshBasicMaterial({ color: '#bae6fd' }), ...p, { cast: false })
    }
  }
  // destellos sobre cada módulo para que se noten desde lejos
  const beacons = []
  {
    const starTex = (c) => canvasTex(128, 128, (g, W, H) => {
      const gr = g.createRadialGradient(W / 2, H / 2, 2, W / 2, H / 2, W / 2)
      gr.addColorStop(0, 'rgba(255,255,255,.9)')
      gr.addColorStop(0.25, c + '88')
      gr.addColorStop(1, c + '00')
      g.fillStyle = gr
      g.fillRect(0, 0, W, H)
      g.fillStyle = '#fff'
      g.beginPath()
      g.moveTo(W / 2, 8)
      g.quadraticCurveTo(W / 2 + 6, H / 2 - 6, W - 8, H / 2)
      g.quadraticCurveTo(W / 2 + 6, H / 2 + 6, W / 2, H - 8)
      g.quadraticCurveTo(W / 2 - 6, H / 2 + 6, 8, H / 2)
      g.quadraticCurveTo(W / 2 - 6, H / 2 - 6, W / 2, 8)
      g.fill()
    })
    const st = [starTex('#5EEAD4'), starTex('#e9c46a')]
    disposables.push(...st)
    const at = {
      home: [-4.75, 2.65, -3.35], projects: [-2.2, 1.85, -3.3], skills: [-4.6, 2.75, -1.6], certs: [-4.5, 1.75, 0.8],
      about: [0.6, 1.25, 2.2], puzzle: [-1.55, 2.45, 3.45], music: [4.55, 1.4, 1.9], contact: [4.22, 1.7, -0.4],
      social: [2.6, 1.7, -3.6], veyqora: [-4.6, 3.05, 2.95],
    }
    Object.entries(at).forEach(([id, p], i) => {
      const m = new THREE.SpriteMaterial({ map: st[i % 2], transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })
      const sp = new THREE.Sprite(m)
      sp.position.set(...p)
      sp.scale.setScalar(0.22)
      scene.add(sp)
      disposables.push(m)
      beacons.push({ id, sp, m, y: p[1], ph: i })
    })
  }
  // notas musicales que suben del tocadiscos
  const notes = []
  {
    const nt = ['♪', '♫'].map((t) => canvasTex(128, 128, (g, W, H) => {
      g.font = '700 100px system-ui, sans-serif'
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.shadowColor = '#1DB954'
      g.shadowBlur = 16
      g.fillStyle = '#4ade80'
      g.fillText(t, W / 2, H / 2)
    }))
    disposables.push(...nt)
    for (let i = 0; i < 4; i++) {
      const m = new THREE.SpriteMaterial({ map: nt[i % 2], transparent: true, depthWrite: false })
      const sp = new THREE.Sprite(m)
      sp.scale.setScalar(0.22)
      scene.add(sp)
      disposables.push(m)
      notes.push({ sp, m, t: i * 0.75 })
    }
  }

  /* ── paneles de cristal flotantes ── */
  const panels = {}
  function panel(id, { x, y, z, ry = 0, w = 1.3, h = 0.8, kicker, icon, lines = [], chips = [], accent = CYAN }) {
    const label = HOTSPOTS.find((k) => k.id === id)?.label || id
    const PX = 512, PY = Math.round((PX * h) / w)
    const tex = canvasTex(PX * 2, PY * 2, (g) => {
      g.scale(2, 2)
      g.beginPath()
      g.roundRect(2, 2, PX - 4, PY - 4, 26)
      const bg = g.createLinearGradient(0, 0, PX, PY)
      bg.addColorStop(0, 'rgba(30,58,110,.6)')
      bg.addColorStop(1, 'rgba(8,16,36,.78)')
      g.fillStyle = bg
      g.fill()
      g.lineWidth = 2.5
      g.strokeStyle = accent
      g.stroke()
      const sh = g.createLinearGradient(0, 0, PX * 0.6, PY)
      sh.addColorStop(0, 'rgba(255,255,255,.16)')
      sh.addColorStop(0.4, 'rgba(255,255,255,0)')
      g.fillStyle = sh
      g.fill()
      g.fillStyle = accent
      g.globalAlpha = 0.18
      g.beginPath()
      g.roundRect(26, 26, 64, 64, 16)
      g.fill()
      g.globalAlpha = 1
      g.font = '700 30px system-ui, sans-serif'
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.fillStyle = accent
      g.fillText(icon, 58, 59)
      g.textAlign = 'left'
      g.textBaseline = 'alphabetic'
      g.font = '600 15px ui-monospace, monospace'
      g.fillStyle = ORANGE
      g.fillText(kicker.toUpperCase(), 108, 48)
      g.font = '700 34px system-ui, sans-serif'
      g.fillStyle = '#f8fafc'
      g.fillText(label, 108, 86)
      let yy = 132
      g.font = '400 19px system-ui, sans-serif'
      g.fillStyle = 'rgba(226,232,240,.88)'
      for (const l of lines) {
        g.fillText(l, 30, yy)
        yy += 30
      }
      let cx = 30
      yy += 6
      g.font = '500 16px system-ui, sans-serif'
      for (const c of chips) {
        const tw = g.measureText(c).width + 26
        if (cx + tw > PX - 30) {
          cx = 30
          yy += 40
        }
        g.fillStyle = 'rgba(255,255,255,.09)'
        g.beginPath()
        g.roundRect(cx, yy - 22, tw, 32, 16)
        g.fill()
        g.fillStyle = '#e2e8f0'
        g.fillText(c, cx + 13, yy)
        cx += tw + 8
      }
    })
    disposables.push(tex)
    const grp = new THREE.Group()
    grp.position.set(x, y, z)
    grp.rotation.y = ry
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, side: THREE.DoubleSide, opacity: 0.92 })
    const glass = add(new THREE.PlaneGeometry(w, h), mat, 0, 0, 0, { parent: grp, cast: false, hot: id })
    glass.renderOrder = 2
    const beamMat = new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: 0 })
    disposables.push(beamMat, mat)
    const beam = add(new THREE.PlaneGeometry(0.012, y - 0.1), beamMat, 0, -(y - 0.1) / 2 - h / 2 + 0.05, 0, { parent: grp, cast: false })
    beam.renderOrder = 1
    // ocultos al inicio: aparecen cuando el personaje se acerca
    mat.opacity = 0
    grp.visible = false
    grp.scale.setScalar(0.6)
    scene.add(grp)
    panels[id] = { grp, mat, beamMat, y0: y, vis: 0 }
  }

  // plataformas de teletransporte frente a cada módulo
  const pads = {}
  const ringGeo = new THREE.RingGeometry(0.26, 0.32, 40)
  const discGeo = new THREE.CircleGeometry(0.3, 40)
  disposables.push(ringGeo, discGeo)
  Object.entries(SPOTS).forEach(([id, s], i) => {
    const col = i % 2 ? ORANGE : CYAN
    const ringM = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.7, depthWrite: false })
    const discM = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.12, depthWrite: false })
    const ring = new THREE.Mesh(ringGeo, ringM)
    ring.rotation.x = -Math.PI / 2
    ring.position.set(s.x, 0.02, s.z)
    const disc = new THREE.Mesh(discGeo, discM)
    disc.rotation.x = -Math.PI / 2
    disc.position.set(s.x, 0.018, s.z)
    scene.add(ring, disc)
    pads[id] = { ring, disc, ringM, discM }
    disposables.push(ringM, discM)
  })

  // haz del teletransporte
  const beamTex = canvasTex(64, 256, (g, W, H) => {
    const gr = g.createLinearGradient(0, 0, 0, H)
    gr.addColorStop(0, 'rgba(94,234,212,0)')
    gr.addColorStop(0.6, 'rgba(94,234,212,.5)')
    gr.addColorStop(1, 'rgba(255,255,255,.9)')
    g.fillStyle = gr
    g.fillRect(0, 0, W, H)
  })
  const teleMat = new THREE.MeshBasicMaterial({ map: beamTex, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })
  const teleBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 3.2, 32, 1, true), teleMat)
  teleBeam.visible = false
  scene.add(teleBeam)
  disposables.push(teleMat, beamTex, teleBeam.geometry)
  const sparkGeo = new THREE.BufferGeometry()
  const SP = 60
  const sparkPos = new Float32Array(SP * 3), sparkVel = []
  sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3))
  const sparkMat = new THREE.PointsMaterial({ color: ICE(), size: 0.05, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })
  function ICE() { return '#E0F2FE' }
  const sparks = new THREE.Points(sparkGeo, sparkMat)
  sparks.visible = false
  scene.add(sparks)
  disposables.push(sparkGeo, sparkMat)

  /* ── personaje ── */
  const ch = { x: saved.x, z: saved.z, ry: saved.ry, moving: false }
  const root = new THREE.Group()
  root.position.set(ch.x, 0, ch.z)
  root.rotation.y = ch.ry
  scene.add(root)
  // marcador de destino
  const markM = new THREE.MeshBasicMaterial({ color: ORANGE, transparent: true, opacity: 0, depthWrite: false })
  const mark = new THREE.Mesh(new THREE.RingGeometry(0.1, 0.15, 32), markM)
  mark.rotation.x = -Math.PI / 2
  scene.add(mark)
  disposables.push(markM, mark.geometry)

  // personaje caricatura de Bryan, hecho en three.js
  let destroyed = false
  const vTex = canvasTex(128, 128, (g, W, H) => drawV(g, W * 0.12, H * 0.12, W * 0.76, '#ffffff', '#e0e7ff'))
  disposables.push(vTex)
  const hero = createChibi({ vTex })
  hero.root.traverse((o) => {
    if (o.isMesh) o.castShadow = !mobile
  })
  root.add(hero.root)
  setTimeout(() => !destroyed && hero.wave(), 1200)

  /* ── movimiento ── */
  const free = (x, z) => {
    if (x < XMIN || x > XMAX || z < ZMIN || z > ZMAX) return false
    for (const [x1, z1, x2, z2] of BLOCKS) {
      const cx = Math.max(x1, Math.min(x, x2)), cz = Math.max(z1, Math.min(z, z2))
      if ((x - cx) ** 2 + (z - cz) ** 2 < R * R) return false
    }
    return true
  }
  const G = 0.2, GX = Math.round(RW / G), GZ = Math.round(RD / G)
  const cellOf = (x, z) => [Math.max(0, Math.min(GX - 1, Math.floor((x + RW / 2) / G))), Math.max(0, Math.min(GZ - 1, Math.floor((z + RD / 2) / G)))]
  const center = (i, j) => [(i + 0.5) * G - RW / 2, (j + 0.5) * G - RD / 2]
  const walk = new Uint8Array(GX * GZ)
  for (let i = 0; i < GX; i++) for (let j = 0; j < GZ; j++) walk[i * GZ + j] = free(...center(i, j)) ? 1 : 0
  const clear = (ax, az, bx, bz) => {
    const n = Math.ceil(Math.hypot(bx - ax, bz - az) / 0.08)
    for (let k = 1; k <= n; k++) if (!free(ax + ((bx - ax) * k) / n, az + ((bz - az) * k) / n)) return false
    return true
  }
  function findPath(tx, tz) {
    if (clear(ch.x, ch.z, tx, tz)) return [[tx, tz]]
    const [si, sj] = cellOf(ch.x, ch.z)
    let [ti, tj] = cellOf(tx, tz)
    if (!walk[ti * GZ + tj]) {
      // el punto libre más cercano al destino
      let best = null, bd = 1e9
      for (let i = 0; i < GX; i++) for (let j = 0; j < GZ; j++) if (walk[i * GZ + j]) {
        const d = (i - ti) ** 2 + (j - tj) ** 2
        if (d < bd) { bd = d; best = [i, j] }
      }
      if (!best) return []
      ;[ti, tj] = best
      ;[tx, tz] = center(ti, tj)
    }
    const prev = new Int32Array(GX * GZ).fill(-1)
    const start = si * GZ + sj, goal = ti * GZ + tj
    prev[start] = start
    const queue = [start]
    for (let h = 0; h < queue.length && prev[goal] < 0; h++) {
      const k = queue[h], i = (k / GZ) | 0, j = k % GZ
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        const ni = i + di, nj = j + dj
        if (ni < 0 || nj < 0 || ni >= GX || nj >= GZ) continue
        const nk = ni * GZ + nj
        if (prev[nk] >= 0 || !walk[nk]) continue
        prev[nk] = k
        queue.push(nk)
      }
    }
    if (prev[goal] < 0) return []
    const pts = [[tx, tz]]
    for (let k = prev[goal]; k !== start; k = prev[k]) pts.unshift(center((k / GZ) | 0, k % GZ))
    // suavizado con línea de vista
    const out = []
    let ax = ch.x, az = ch.z, idx = 0
    while (idx < pts.length) {
      let far = idx
      for (let k = pts.length - 1; k > idx; k--) if (clear(ax, az, pts[k][0], pts[k][1])) { far = k; break }
      out.push(pts[far])
      ;[ax, az] = pts[far]
      idx = far + 1
    }
    return out
  }

  let path = [], pendingFace = null, pendingGo = null
  let joy = { x: 0, y: 0 }, look = { x: 0, y: 0 }
  const keys = new Set()
  let first = false
  const firstMove = () => {
    if (!first) {
      first = true
      onFirstMove?.()
    }
  }
  let near = null, paused = false, tele = null
  function goTo(id) {
    const s = SPOTS[id]
    if (!s || tele) return
    path = findPath(s.x, s.z)
    pendingFace = s.face
    pendingGo = id
    markAt(s.x, s.z)
    // desde el menú: la cámara se coloca detrás del personaje mirando el módulo
    const want = s.face + Math.PI
    orbit.yawT += Math.atan2(Math.sin(want - orbit.yawT), Math.cos(want - orbit.yawT))
    orbit.pitchT = Math.max(orbit.pitchT, 0.3)
    firstMove()
  }
  function markAt(x, z) {
    mark.position.set(x, 0.022, z)
    markM.opacity = 0.9
  }
  // Proyectos: se sienta en su silla, teclea y la cámara entra a la pantalla
  const CHAIR = { x: -2.15, z: -2.3 }, SCREEN = new THREE.Vector3(-2.2, 1.18, -3.43)
  let seq = null
  const seqCam = new THREE.Vector3(), seqLook = new THREE.Vector3(), lookNow = new THREE.Vector3()
  // otros módulos: se gira hacia el objeto, hace un gesto (saluda o usa las manos) y la cámara se acerca
  const HANDS = { puzzle: 1, music: 1, skills: 1, certs: 0, about: 0, contact: 0, social: 1 }
  function startAction(id) {
    const s = SPOTS[id]
    const b = beacons.find((x) => x.id === id)
    seq = { phase: 'act', t: 0, id, face: s?.face ?? ch.ry, focus: b ? b.sp.position.clone() : new THREE.Vector3(ch.x, 1.2, ch.z) }
    path = []
    pendingGo = null
    lookNow.copy(target)
    if (!HANDS[id]) hero.wave()
  }
  function startDesk() {
    seq = { phase: 'toChair', t: 0, x0: ch.x, z0: ch.z }
    path = []
    pendingGo = null
    lookNow.copy(target)
  }
  function stepSeq(dt) {
    const q = seq
    q.t += dt
    const k = (d) => Math.min(1, q.t / d)
    const ease = (x) => x * x * (3 - 2 * x)
    let pose = { sit: 0, type: 0 }, spd = 0
    if (q.phase === 'act') {
      let diff = q.face - ch.ry
      diff = Math.atan2(Math.sin(diff), Math.cos(diff))
      ch.ry += diff * Math.min(1, dt * 8)
      pose.type = HANDS[q.id] ? 1 : 0
      const e = ease(k(1.4))
      // la cámara se acerca al objeto desde detrás del personaje
      const back = new THREE.Vector3(ch.x - Math.sin(q.face) * 1.9 + Math.cos(q.face) * 0.7, 2.05, ch.z - Math.cos(q.face) * 1.9 - Math.sin(q.face) * 0.7)
      seqCam.copy(back).lerp(q.focus, e * 0.55)
      seqLook.copy(q.focus)
      fadeM.opacity = Math.max(0, (k(1.4) - 0.6) / 0.4)
      if (q.t >= 1.4) {
        q.phase = 'inside'
        q.t = 0
        onOpen?.(q.id)
      }
      return { pose, spd }
    }
    if (q.phase === 'inside') {
      pose = q.id ? { type: HANDS[q.id] ? 1 : 0 } : { sit: 1, type: 1 }
      fadeM.opacity = 1
      // si el módulo abrió otra pestaña (no pausa el mundo), regresa solo
      if (!paused && q.t > 0.5) Object.assign(q, { phase: 'out', t: 0 })
      return { pose, spd }
    }
    if (q.phase === 'toChair') {
      const e = ease(k(0.8))
      ch.x = q.x0 + (CHAIR.x - q.x0) * e
      ch.z = q.z0 + (CHAIR.z - q.z0) * e
      spd = k(0.8) < 1 ? 1.0 : 0
      let diff = Math.PI - ch.ry
      diff = Math.atan2(Math.sin(diff), Math.cos(diff))
      ch.ry += diff * Math.min(1, dt * 7)
      if (q.t >= 0.8) Object.assign(q, { phase: 'sit', t: 0 })
    } else if (q.phase === 'sit') {
      ch.ry = Math.PI
      pose.sit = 1
      if (q.t >= 0.45) Object.assign(q, { phase: 'type', t: 0 })
    } else if (q.phase === 'type') {
      pose = { sit: 1, type: 1 }
      if (q.t >= 0.9) Object.assign(q, { phase: 'dive', t: 0 })
    } else if (q.phase === 'dive') {
      pose = { sit: 1, type: 1 }
      if (q.t >= 1.15) {
        q.phase = 'inside'
        q.t = 0
        onOpen?.('projects')
      }
    } else if (q.phase === 'out') {
      pose = { sit: q.id ? 0 : k(0.5) < 1 ? 1 : 0, type: 0 }
      // se levanta y sale de la silla hasta su punto frente al escritorio
      if (!q.id) {
        q.x1 ??= ch.x
        q.z1 ??= ch.z
        const e = ease(Math.max(0, Math.min(1, (q.t - 0.35) / 0.55)))
        ch.x = q.x1 + (SPOTS.projects.x - q.x1) * e
        ch.z = q.z1 + (SPOTS.projects.z - q.z1) * e
        spd = e > 0 && e < 1 ? 1.0 : 0
      }
      if (q.t >= 0.9) seq = null
    }
    // cámara: por encima del hombro y luego dentro del monitor
    const over = new THREE.Vector3(CHAIR.x + 1.0, 2.05, CHAIR.z + 1.55)
    const inScreen = new THREE.Vector3(SCREEN.x, SCREEN.y + 0.02, SCREEN.z + 0.32)
    if (q.phase === 'toChair' || q.phase === 'sit' || q.phase === 'type') {
      seqCam.copy(over)
      seqLook.copy(SCREEN)
    } else if (q.phase === 'dive' || q.phase === 'inside') {
      const e = ease(k(1.15))
      seqCam.copy(over).lerp(inScreen, e)
      seqLook.copy(SCREEN)
      fadeM.opacity = Math.max(0, (k(1.15) - 0.55) / 0.45)
    }
    if (q.phase === 'out') {
      fadeM.opacity = Math.max(0, 1 - q.t * 3)
      return { pose, spd, free: true }
    }
    return { pose, spd }
  }
  // fundido blanco al entrar a la pantalla
  const fadeM = new THREE.MeshBasicMaterial({ color: '#f8fafc', transparent: true, opacity: 0, depthTest: false, depthWrite: false })
  const fade = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), fadeM)
  fade.position.z = -0.3
  fade.renderOrder = 99
  cam.add(fade)
  scene.add(cam)
  disposables.push(fadeM, fade.geometry)

  function interact() {
    if (!near || tele || seq) return
    if (near === 'projects') return startDesk()
    if (near !== 'home' && near !== 'veyqora') return startAction(near)
    tele = { id: near, t: 0, phase: 'out' }
    path = []
    const s = SPOTS[near]
    if (s) ch.ry = s.face
    teleBeam.position.set(ch.x, 1.6, ch.z)
    teleBeam.visible = true
    sparks.visible = true
    for (let i = 0; i < SP; i++) {
      const a = Math.random() * 6.28, r = Math.random() * 0.35
      sparkPos.set([ch.x + Math.cos(a) * r, Math.random() * 0.4, ch.z + Math.sin(a) * r], i * 3)
      sparkVel[i] = 1 + Math.random() * 2.2
    }
  }

  /* ── entrada ── */
  const ray = new THREE.Raycaster()
  const ndc = new THREE.Vector2()
  let hover = null
  function pick(e) {
    const r = canvas.getBoundingClientRect()
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1)
    ray.setFromCamera(ndc, cam)
    const hits = ray.intersectObjects(scene.children, true)
    for (const h of hits) {
      let o = h.object
      while (o && !o.userData.hot && !o.userData.floor) o = o.parent
      if (o?.userData.hot) return { hot: o.userData.hot }
      if (o?.userData.floor) return { floor: h.point }
    }
    return null
  }
  let drag = null
  const ptrs = new Map()
  let pinch = 0
  const onDown = (e) => {
    if (paused || tele) return
    if (e.pointerType === 'mouse' && e.button !== 0) return
    ptrs.set(e.pointerId, [e.clientX, e.clientY])
    if (ptrs.size === 2) {
      // dos dedos: acercar o alejar
      const [a, b] = [...ptrs.values()]
      pinch = Math.hypot(a[0] - b[0], a[1] - b[1])
      if (drag) drag.moved = true
      return
    }
    drag = { x: e.clientX, y: e.clientY, moved: false, id: e.pointerId }
    canvas.setPointerCapture?.(e.pointerId)
  }
  const onDrag = (e) => {
    if (ptrs.has(e.pointerId)) ptrs.set(e.pointerId, [e.clientX, e.clientY])
    if (ptrs.size === 2 && pinch) {
      const [a, b] = [...ptrs.values()]
      const d = Math.hypot(a[0] - b[0], a[1] - b[1])
      orbit.distT = Math.max(1.6, Math.min(orbit.base * 1.5, orbit.distT * (pinch / d)))
      pinch = d
      return
    }
    if (!drag || e.pointerId !== drag.id) return
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y
    if (!drag.moved && Math.hypot(dx, dy) < 6) return
    if (!drag.moved) canvas.style.cursor = 'grabbing'
    drag.moved = true
    drag.x = e.clientX
    drag.y = e.clientY
    orbit.yawT -= dx * 0.008
    orbit.pitchT = Math.max(-0.05, Math.min(1.2, orbit.pitchT + dy * 0.005))
    firstMove()
  }
  const onUp = (e) => {
    ptrs.delete(e.pointerId)
    if (ptrs.size < 2) pinch = 0
    if (!drag || e.pointerId !== drag.id) return
    drag = null
    canvas.style.cursor = 'grab'
  }
  const onKey = (e) => {
    if (e.target.closest?.('input, textarea, [role=dialog]')) return
    const k = e.key.toLowerCase()
    if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
      if (e.type === 'keydown') keys.add(k)
      else keys.delete(k)
      if (e.type === 'keydown') {
        e.preventDefault()
        firstMove()
      }
    } else if (e.type === 'keydown' && (k === 'e' || k === 'enter' || k === ' ')) {
      if (near) {
        e.preventDefault()
        interact()
      }
    }
  }
  canvas.addEventListener('pointerdown', onDown)
  canvas.addEventListener('pointermove', onDrag)
  canvas.addEventListener('pointerup', onUp)
  canvas.addEventListener('pointercancel', onUp)
  canvas.style.touchAction = 'none'
  canvas.style.cursor = 'grab'
  addEventListener('keydown', onKey)
  addEventListener('keyup', onKey)
  const onBlur = () => keys.clear()
  addEventListener('blur', onBlur)

  /* ── cámara ── */
  // Cámara orbital: tú la giras 360° alrededor del personaje (arrastrar), rueda para acercar
  const orbit = { yaw: YAW0, yawT: YAW0, pitch: 1.1, pitchT: 0.36, dist: 4.4, distT: 4.4, base: 4.4 }
  function resize() {
    const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight
    renderer.setSize(w, h, false)
    cam.aspect = w / h
    const portrait = w / h < 0.9
    cam.fov = portrait ? 68 : 58
    const ratio = orbit.distT / orbit.base
    orbit.base = portrait ? 5.0 : w / h < 1.35 ? 4.7 : 4.4
    orbit.distT = orbit.base * ratio
    cam.updateProjectionMatrix()
  }
  resize()
  const ro = new ResizeObserver(resize)
  ro.observe(canvas)
  const target = new THREE.Vector3(), camPos = new THREE.Vector3()
  const fwd = new THREE.Vector3(), right = new THREE.Vector3()
  target.set(ch.x, 1.15, ch.z)
  let camD = orbit.dist
  // lo que tape al personaje se vuelve transparente (para girar 360° sin perderlo de vista)
  const byHot = {}
  scene.traverse((o) => {
    if (!o.isMesh) return
    let q = o
    while (q && !q.userData.hot) q = q.parent
    const h = q?.userData.hot
    if (h) (byHot[h] ||= []).push(o)
  })
  const faded = new Map()
  const occRay = new THREE.Raycaster(), occTo = new THREE.Vector3(), occDir = new THREE.Vector3()
  const occList = []
  const heroMeshes = new Set()
  hero.root.traverse((o) => o.isMesh && heroMeshes.add(o))
  scene.traverse((o) => {
    // el personaje nunca se vuelve transparente (si no, desde arriba se pierde su cabello)
    if (!o.isMesh || heroMeshes.has(o) || o.isInstancedMesh || o.userData.floor || o === teleBeam) return
    if (o.material === wallMat || o.material === wallMat2) return
    const m0 = [].concat(o.material)[0]
    if (m0.transparent || m0.blending === THREE.AdditiveBlending) return
    o.geometry.computeBoundingSphere()
    occList.push(o)
  })
  function fadeMesh(m, on) {
    if (on) {
      if (!m.userData.solid) {
        const mats = [].concat(m.material)
        m.userData.solid = m.material
        const ghost = mats.map((x) => {
          const c = x.clone()
          c.transparent = true
          c.opacity = 0.16 * (x.opacity ?? 1)
          c.depthWrite = false
          disposables.push(c)
          return c
        })
        m.userData.ghost = Array.isArray(m.material) ? ghost : ghost[0]
      }
      m.material = m.userData.ghost
      m.castShadow = false
    } else if (m.userData.solid) {
      m.material = m.userData.solid
      m.castShadow = true
    }
  }
  let occT = 0
  function updateOcclusion() {
    const hit = new Set()
    for (const y of [0.5, 1.0, 1.6]) {
      occTo.set(ch.x, y, ch.z)
      occDir.subVectors(occTo, cam.position)
      const far = occDir.length() - 0.35
      occRay.set(cam.position, occDir.normalize())
      occRay.far = far
      for (const h of occRay.intersectObjects(occList, false)) {
        const o = h.object
        if (!o.isMesh || o.userData.floor || o.material === wallMat || o.material === wallMat2) continue
        if (o.material?.transparent && !o.userData.solid) continue
        let q = o
        while (q && !q.userData.hot) q = q.parent
        const list = q?.userData.hot ? byHot[q.userData.hot] : [o]
        for (const m of list) if (!m.material?.blending || m.userData.solid || m.material.blending === THREE.NormalBlending) hit.add(m)
      }
    }
    for (const m of faded.keys()) if (!hit.has(m)) {
      fadeMesh(m, false)
      faded.delete(m)
    }
    for (const m of hit) if (!faded.has(m)) {
      // paneles de cristal: no se tocan
      if (m.parent && Object.values(panels).some((p) => p.grp === m.parent)) continue
      fadeMesh(m, true)
      faded.set(m, true)
    }
  }
  function placeCam(dt) {
    const k = Math.min(1, dt * 6)
    orbit.yaw += (orbit.yawT - orbit.yaw) * k
    orbit.pitch += (orbit.pitchT - orbit.pitch) * k
    orbit.dist += (orbit.distT - orbit.dist) * Math.min(1, dt * 2.5)
    target.x += (ch.x - target.x) * Math.min(1, dt * 5)
    target.z += (ch.z - target.z) * Math.min(1, dt * 5)
    // dirección de la cámara y distancia recortada para no salir del cuarto
    const cp = Math.cos(orbit.pitch)
    const dx = Math.sin(orbit.yaw) * cp, dy = Math.sin(orbit.pitch), dz = Math.cos(orbit.yaw) * cp
    let d = orbit.dist
    const M2 = 0.22
    if (dx > 0) d = Math.min(d, (RW / 2 - M2 - target.x) / dx)
    if (dx < 0) d = Math.min(d, (-RW / 2 + M2 - target.x) / dx)
    if (dz > 0) d = Math.min(d, (RD / 2 - M2 - target.z) / dz)
    if (dz < 0) d = Math.min(d, (-RD / 2 + M2 - target.z) / dz)
    if (dy > 0) d = Math.min(d, (RH - 0.25 - target.y) / dy)
    d = Math.max(0.9, d)
    camD += (d - camD) * Math.min(1, dt * (d < camD ? 14 : 4))
    cam.position.set(target.x + dx * camD, target.y + dy * camD, target.z + dz * camD)
    cam.lookAt(target)
    if ((occT += dt) > 0.1) {
      occT = 0
      updateOcclusion()
    }
  }
  placeCam(0.016)

  /* ── bucle ── */
  const clock = new THREE.Clock()
  let t = 0, raf = 0, stillFor = 1, arcT = 0, arcN = 0, ft = 0.016, pt = 0
  const vel = { x: 0, z: 0 }
  function step() {
    raf = requestAnimationFrame(step)
    const dt = Math.min(clock.getDelta(), 0.05)
    if (paused) return
    t += dt
    // dirección por teclado o joystick (relativa a la cámara)
    fwd.subVectors(target, cam.position).setY(0).normalize()
    right.crossVectors(fwd, new THREE.Vector3(0, 1, 0)).normalize()
    let ix = 0, iz = 0
    if (keys.has('w') || keys.has('arrowup')) iz += 1
    if (keys.has('s') || keys.has('arrowdown')) iz -= 1
    if (keys.has('a') || keys.has('arrowleft')) ix -= 1
    if (keys.has('d') || keys.has('arrowright')) ix += 1
    ix += joy.x
    iz -= joy.y
    // joystick derecho (celular): gira la cámara
    if (look.x || look.y) {
      orbit.yawT -= look.x * dt * 2.4
      orbit.pitchT = Math.max(-0.05, Math.min(1.2, orbit.pitchT + look.y * dt * 1.3))
    }
    let mx = 0, mz = 0, want = SPEED
    if (seq) ix = iz = 0
    if (!tele && !seq && (ix || iz)) {
      path = []
      pendingGo = null
      const m = Math.min(1, Math.hypot(ix, iz))
      const dx = fwd.x * iz + right.x * ix, dz = fwd.z * iz + right.z * ix
      const len = Math.hypot(dx, dz) || 1
      mx = dx / len
      mz = dz / len
      want = SPEED * m
    } else if (!tele && !seq && path.length) {
      const [px, pz] = path[0]
      const dx = px - ch.x, dz = pz - ch.z, d = Math.hypot(dx, dz)
      const last = path.length === 1
      // frena suave al llegar y no se detiene en las esquinas del camino
      if (last) want = SPEED * Math.min(1, 0.25 + d / 0.45)
      if (d < (last ? 0.05 : 0.22)) {
        path.shift()
        if (!path.length) {
          if (pendingFace != null) ch.ry = pendingFace
          markM.opacity = 0
        }
      } else {
        mx = dx / d
        mz = dz / d
      }
    }
    // velocidad con aceleración: arranca y frena sin tirones
    const tvx = mx * want, tvz = mz * want
    const acc = Math.min(1, dt * (mx || mz ? 8 : 11))
    vel.x += (tvx - vel.x) * acc
    vel.z += (tvz - vel.z) * acc
    let speed = Math.hypot(vel.x, vel.z)
    if (speed < 0.02) {
      vel.x = vel.z = 0
      speed = 0
    }
    ch.moving = speed > 0.12
    if (speed) {
      const nx = ch.x + vel.x * dt, nz = ch.z + vel.z * dt
      if (free(nx, nz) || !free(ch.x, ch.z)) {
        ch.x = nx
        ch.z = nz
      } else if (free(nx, ch.z)) {
        ch.x = nx
        vel.z *= 0.5
      } else if (free(ch.x, nz)) {
        ch.z = nz
        vel.x *= 0.5
      } else vel.x = vel.z = 0
    }
    if (speed > 0.15) {
      let diff = Math.atan2(vel.x, vel.z) - ch.ry
      diff = Math.atan2(Math.sin(diff), Math.cos(diff))
      ch.ry += diff * Math.min(1, dt * 10)
    } else if (pendingFace != null && !path.length) {
      let diff = pendingFace - ch.ry
      diff = Math.atan2(Math.sin(diff), Math.cos(diff))
      ch.ry += diff * Math.min(1, dt * 8)
    }
    // caminar/quieto con un margen para que no parpadee la animación
    stillFor = ch.moving ? 0 : stillFor + dt
    let sq = null
    if (seq) {
      sq = stepSeq(dt)
      vel.x = vel.z = 0
    }
    hero.update(dt, sq ? sq.spd : speed, sq ? sq.pose : undefined)
    root.position.set(ch.x, 0, ch.z)
    root.rotation.y = ch.ry
    saved = { x: ch.x, z: ch.z, ry: ch.ry }
    // ¿cerca de algún módulo?
    let nn = null, nd = NEAR
    for (const [id, s] of Object.entries(SPOTS)) {
      const d = Math.hypot(s.x - ch.x, s.z - ch.z)
      if (d < nd) { nd = d; nn = id }
    }
    if (nn !== near && !tele) {
      near = nn
      onNear?.(near)
    }
    // paneles y plataformas
    for (const [id, p] of Object.entries(panels)) {
      const sp = SPOTS[id]
      const d = sp ? Math.hypot(sp.x - ch.x, sp.z - ch.z) : 99
      const on = id === near || id === hover
      // aparece al acercarse (a menos de ~2.2 m) o al pasar el mouse por su objeto
      const want = on || d < SHOW_DIST ? 1 : 0
      p.vis += (want - p.vis) * Math.min(1, dt * (want ? 6 : 4))
      if (p.vis < 0.01 && !want) {
        p.grp.visible = false
        continue
      }
      p.grp.visible = true
      const e = p.vis * p.vis * (3 - 2 * p.vis)
      p.grp.position.y = p.y0 - (1 - e) * 0.35 + Math.sin(t * 1.3 + p.y0 * 3) * 0.03
      p.grp.scale.setScalar((0.6 + 0.4 * e) * (id === near ? 1.1 : 1))
      p.mat.opacity = e * (on ? 1 : 0.92)
      p.beamMat.opacity = e * 0.35
    }
    for (const [id, p] of Object.entries(pads)) {
      const on = id === near
      const pulse = (Math.sin(t * 3 + p.ring.position.x) + 1) / 2
      p.ringM.opacity = on ? 1 : 0.45 + pulse * 0.3
      p.discM.opacity = on ? 0.4 : 0.08 + pulse * 0.06
      p.ring.scale.setScalar(on ? 1.15 + pulse * 0.08 : 1)
    }
    if (markM.opacity > 0 && !path.length) markM.opacity = Math.max(0, markM.opacity - dt * 2)
    mark.scale.setScalar(1 + Math.sin(t * 6) * 0.15)
    vinyl.rotation.y += dt * 3.5
    // código que corre en los monitores y hojas que se mecen
    for (let i = 0; i < screens.length; i++) screens[i].offset.y = (t * (0.035 + i * 0.012)) % 1
    for (const st of stems) st.rotation.x = Math.sin(t * 1.1 + st.userData.ph) * 0.035
    for (const f of floaters) f.sp.position.y = f.y + Math.sin(t * 0.8 + f.ph) * 0.25
    for (const b of beacons) {
      b.sp.position.y = b.y + Math.sin(t * 2 + b.ph) * 0.06
      b.m.rotation = t * 0.8 + b.ph
      const on = b.id === near || b.id === hover
      b.sp.scale.setScalar((on ? 0.34 : 0.2) + Math.sin(t * 3 + b.ph) * 0.03)
      b.m.opacity = panels[b.id]?.vis > 0.5 ? 0.35 : 1
    }
    for (const n of notes) {
      n.t = (n.t + dt * 0.45) % 3
      const k = n.t / 3
      n.sp.position.set(4.55 + Math.sin(n.t * 2.3) * 0.15, 0.9 + k * 1.3, 1.9 + (n.t % 1.5) * 0.3 - 0.2)
      n.m.opacity = Math.sin(k * Math.PI)
    }
    for (const l of leds) l.m.color.copy(l.c).multiplyScalar(Math.sin(t * l.sp + l.ph) > -0.3 ? 1 : 0.15)
    if ((arcT += dt) > 1.1) {
      arcT = 0
      drawArcade(++arcN)
    }
    flag.rotation.x = near === 'contact' ? -1.2 : 0
    // resolución adaptable si la PC va lenta
    ft = ft * 0.95 + dt * 0.05
    if (t > 3 && (pt += dt) > 2) {
      pt = 0
      const np = ft > 0.024 ? Math.max(0.75, pr - 0.25) : ft < 0.014 ? Math.min(maxPR, pr + 0.25) : pr
      if (np !== pr) {
        pr = np
        renderer.setPixelRatio(pr)
        resize()
      }
    }
    // teletransporte
    if (tele) {
      tele.t += dt
      const dur = tele.phase === 'out' ? 0.95 : 0.6
      const k = Math.min(1, tele.t / dur)
      const a = tele.phase === 'out' ? k : 1 - k
      teleMat.opacity = Math.sin(Math.min(1, a * 1.2) * Math.PI * 0.5) * 0.85
      teleBeam.scale.set(1 - a * 0.4, 1, 1 - a * 0.4)
      root.scale.set(1 - a * 0.65, 1 + a * 0.5, 1 - a * 0.65)
      root.visible = a < 0.97
      sparkMat.opacity = a * 0.9
      for (let i = 0; i < SP; i++) {
        sparkPos[i * 3 + 1] += sparkVel[i] * dt
        if (sparkPos[i * 3 + 1] > 3) sparkPos[i * 3 + 1] = 0
      }
      sparkGeo.attributes.position.needsUpdate = true
      if (k >= 1) {
        if (tele.phase === 'out') {
          const id = tele.id
          tele = { id, t: 0, phase: 'in' }
          onOpen?.(id)
        } else {
          tele = null
          teleBeam.visible = false
          sparks.visible = false
          root.scale.set(1, 1, 1)
          root.visible = true
        }
      }
    }
    if (seq && !seq.free && seq.phase !== 'out') {
      // cámara guiada por la escena de la computadora
      cam.position.lerp(seqCam, Math.min(1, dt * (seq.phase === 'dive' ? 6 : 3)))
      lookNow.lerp(seqLook, Math.min(1, dt * 4))
      cam.lookAt(lookNow)
    } else {
      const prev = cam.position.clone()
      placeCam(dt)
      if (seq?.phase === 'out') {
        // vuelve suave a la cámara normal
        const k = Math.min(1, seq.t / 0.9)
        cam.position.lerpVectors(prev, cam.position, 0.15 + 0.85 * k * k)
        cam.lookAt(target)
      }
    }
    renderer.render(scene, cam)
  }
  step()

  return {
    goTo,
    interact,
    setLook(x, y) {
      look = { x, y }
    },
    setJoy(x, y) {
      joy = { x, y }
      if (x || y) firstMove()
    },
    setPaused(v) {
      paused = v
      if (v) keys.clear()
      else {
        clock.getDelta()
        // al cerrar Proyectos: se levanta y la cámara vuelve
        if (seq?.phase === 'inside') Object.assign(seq, { phase: 'out', t: 0 })
      }
    },
    destroy() {
      destroyed = true
      cancelAnimationFrame(raf)
      ro.disconnect()
      canvas.removeEventListener('pointerdown', onDown)
      canvas.removeEventListener('pointermove', onDrag)
      canvas.removeEventListener('pointerup', onUp)
      canvas.removeEventListener('pointercancel', onUp)
      removeEventListener('keydown', onKey)
      removeEventListener('keyup', onKey)
      removeEventListener('blur', onBlur)
      hero.dispose()
      disposables.forEach((d) => d.dispose?.())
      envTex.dispose()
      pmrem.dispose()
      renderer.dispose()
    },
  }
}
