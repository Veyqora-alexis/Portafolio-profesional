// Oficina 3D: el mini mundo en versión realista (three.js + avatar Rocketbox, licencia MIT).
// Misma API que el motor 2D (engine.js): goTo, interact, setJoy, setPaused, destroy.
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { loadAvatar, loadClipSet, clipSetUrl, clipSkeletonFor, AvatarAnimator } from 'rocketbox-threejs'
import { HOTSPOTS } from './engine'

const BASE = import.meta.env.BASE_URL || './'
const ORANGE = '#ff6a2b', CYAN = '#5EEAD4'
const AVATAR = 'Male_Adult_17'
const RW = 10, RD = 8, RH = 3.4
const XMIN = -RW / 2 + 0.3, XMAX = RW / 2 - 0.3, ZMIN = -RD / 2 + 0.3, ZMAX = RD / 2 - 0.25
const SPEED = 1.7, R = 0.28, NEAR = 0.75, SHOW_DIST = 1.6

// Dónde se para el personaje frente a cada módulo (x, z) y hacia dónde mira
const SPOTS = {
  home: { x: -3.95, z: -3.15, face: -Math.PI / 2 },
  projects: { x: -1.05, z: -2.15, face: Math.PI },
  skills: { x: -3.85, z: -1.55, face: -Math.PI / 2 },
  certs: { x: -3.85, z: 0.15, face: -Math.PI / 2 },
  about: { x: -2.85, z: 1.95, face: -Math.PI / 2 },
  puzzle: { x: -1.2, z: 2.45, face: 0 },
  music: { x: 3.75, z: 1.9, face: Math.PI / 2 },
  contact: { x: 3.45, z: -0.4, face: Math.PI / 2 },
  social: { x: 2.6, z: -2.65, face: Math.PI },
  veyqora: { x: -3.75, z: 3.5, face: -Math.PI / 2 },
}
// Obstáculos (x1, z1, x2, z2)
const BLOCKS = [
  [-3.45, -3.75, -0.95, -2.75], // escritorio
  [-4.95, -2.65, -4.5, -0.55], // estante
  [-4.95, 0.75, -3.4, 3.05], // sofá
  [-2.2, 2.9, -0.95, 3.55], // mesa del rompecabezas
  [4.25, 1.15, 4.95, 2.65], // tocadiscos
  [3.9, -0.7, 4.5, -0.1], // pedestal de contacto
  [2.35, -3.95, 2.85, -3.4], // celular gigante (redes)
  [4.15, -3.65, 4.65, -3.15], // lámpara
  [0.25, -3.95, 0.85, -3.35], // planta
  [-2.55, -2.65, -1.75, -1.95], // silla
]
let saved = { x: 0.6, z: 1.3, ry: Math.PI * 0.85 }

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
  renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.5 : 1.75))
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.25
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
  const cityTex = canvasTex(2048, 1024, (g, W, H) => {
    const sky = g.createLinearGradient(0, 0, 0, H)
    sky.addColorStop(0, '#020817')
    sky.addColorStop(0.65, '#0c1f45')
    sky.addColorStop(1, '#1c2f5c')
    g.fillStyle = sky
    g.fillRect(0, 0, W, H)
    for (let i = 0; i < 300; i++) {
      g.fillStyle = `rgba(255,255,255,${rnd() * 0.8})`
      g.fillRect(rnd() * W, rnd() * H * 0.5, 2, 2)
    }
    g.fillStyle = '#f1f5f9'
    g.beginPath()
    g.arc(W * 0.78, H * 0.18, 34, 0, 7)
    g.fill()
    for (let x = 0; x < W; ) {
      const bw = 50 + rnd() * 130, bh = H * (0.15 + rnd() * 0.45)
      g.fillStyle = `rgb(${8 + rnd() * 10},${14 + rnd() * 12},${30 + rnd() * 20})`
      g.fillRect(x, H - bh, bw, bh)
      for (let wy = H - bh + 10; wy < H - 8; wy += 14)
        for (let wx = x + 6; wx < x + bw - 8; wx += 12)
          if (rnd() < 0.35) {
            g.fillStyle = rnd() < 0.8 ? 'rgba(255,214,150,.85)' : 'rgba(147,197,253,.8)'
            g.fillRect(wx, wy, 6, 8)
          }
      x += bw + 4
    }
  })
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
  const wallMat = M('#4a4540', { roughness: 0.9 })
  const wallMat2 = M('#544d46', { roughness: 0.9 })
  const darkWood = M('#3b2a20', { roughness: 0.55 })
  const black = M('#16171b', { roughness: 0.4, metalness: 0.3 })
  const metal = M('#9aa0aa', { roughness: 0.3, metalness: 0.9 })
  const floor = add(new THREE.PlaneGeometry(RW, RD), M('#ffffff', { map: woodTex, roughness: 0.38 }), 0, 0, 0, { rx: -Math.PI / 2, cast: false })
  floor.userData.floor = true
  add(B(RW, RH, 0.2), wallMat, 0, RH / 2, -RD / 2 - 0.1, { cast: false })
  add(B(0.2, RH, RD), wallMat2, -RW / 2 - 0.1, RH / 2, 0, { cast: false })
  // ventanal con ciudad de noche
  add(new THREE.PlaneGeometry(4.6, 2.4), new THREE.MeshBasicMaterial({ map: cityTex }), 2.3, 1.75, -RD / 2 + 0.01, { cast: false })
  for (let i = 0; i <= 4; i++) add(B(0.06, 2.5, 0.08), black, i * 1.15, 1.75, -RD / 2 + 0.05)
  add(B(4.7, 0.08, 0.1), black, 2.3, 0.53, -RD / 2 + 0.06)
  add(B(4.7, 0.08, 0.1), black, 2.3, 2.97, -RD / 2 + 0.06)
  const glowLine = new THREE.MeshBasicMaterial({ color: ORANGE })
  add(B(RW, 0.05, 0.03), glowLine, 0, 0.04, -RD / 2 + 0.02, { cast: false })
  add(B(0.03, 0.05, RD), glowLine, -RW / 2 + 0.02, 0.04, 0, { cast: false })
  // alfombra redonda de Veyqora
  add(new THREE.PlaneGeometry(3.2, 3.2), M('#fff', { map: vegRug, roughness: 1, alphaTest: 0.5, polygonOffset: true, polygonOffsetFactor: -2 }), 0.6, 0.015, 0.6, { rx: -Math.PI / 2, cast: false })
  // neón ALEXIS.DEV
  const neon = canvasTex(1024, 200, (g, W, H) => {
    g.font = '800 120px system-ui, sans-serif'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.shadowColor = ORANGE
    g.shadowBlur = 30
    g.fillStyle = '#ffd9c2'
    g.fillText('ALEXIS.DEV', W / 2, H / 2)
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
      add(new THREE.PlaneGeometry(0.82, 0.48), new THREE.MeshBasicMaterial({ map: codeTex(s, ORANGE) }), x + Math.sin(ry) * 0.022, 1.18, -0.154, { ...o, ry, cast: false })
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
    seed = 5
    const books = ['#e34f26', '#f7df1e', '#61dafb', '#3178c6', '#68a063', '#ff6a2b', '#e0f2fe', '#7c3aed']
    const bm = books.map((c) => M(c, { roughness: 0.7 }))
    for (let i = 0; i < 4; i++) {
      add(B(0.36, 0.03, 1.9), M('#4a3628'), X + 0.02, 0.35 + i * 0.55, -1.6, { hot: 'skills' })
      let z = -2.45
      while (z < -0.8) {
        const w = 0.05 + rnd() * 0.06, h = 0.28 + rnd() * 0.16
        add(B(0.22, h, w), bm[(rnd() * 8) | 0], X + 0.06, 0.37 + i * 0.55 + h / 2, z + w / 2, { hot: 'skills' })
        z += w + 0.012
      }
    }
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
  // sofá (Sobre mí)
  {
    const sofa = M('#4b5563', { roughness: 0.95 })
    const o = { ry: Math.PI / 2, hot: 'about' }
    add(B(2.2, 0.42, 0.9), sofa, -3.9, 0.21, 1.9, o)
    add(B(2.2, 0.55, 0.22), sofa, -4.45, 0.6, 1.9, o)
    add(B(0.2, 0.56, 0.9), sofa, -3.9, 0.36, 0.85, o)
    add(B(0.2, 0.56, 0.9), sofa, -3.9, 0.36, 2.95, o)
    add(B(0.5, 0.42, 0.18), M(ORANGE, { roughness: 1 }), -4.2, 0.62, 2.4, { ry: Math.PI / 2 + 0.2, hot: 'about' })
  }
  // mesa del rompecabezas con la camita de Rocky
  {
    const o = { hot: 'puzzle' }
    add(B(1.1, 0.05, 0.6), darkWood, -1.55, 0.55, 3.22, o)
    for (const [x, z] of [[-2.05, 2.97], [-1.05, 2.97], [-2.05, 3.47], [-1.05, 3.47]]) add(B(0.05, 0.53, 0.05), black, x, 0.265, z, o)
    const pc = ['#d6a36b', '#8a5a3a', '#f4e6d0', '#5d7a3a'].map((c) => M(c))
    for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) if ((i + j * 2) % 5) add(B(0.17, 0.012, 0.15), pc[(i * 3 + j) % 4], -1.93 + i * 0.19, 0.582, 3.04 + j * 0.17, o)
    add(new THREE.CylinderGeometry(0.42, 0.45, 0.14, 32), M('#5a3420', { roughness: 1 }), -0.35, 0.07, 3.35, o)
    add(new THREE.CylinderGeometry(0.32, 0.32, 0.06, 32), M('#8a5a3a', { roughness: 1 }), -0.35, 0.12, 3.35, o)
  }
  // planta
  {
    seed = 9
    add(new THREE.CylinderGeometry(0.22, 0.17, 0.45, 24), M('#e8e2d6'), 0.55, 0.225, -3.65)
    const leaf = M('#2f6b3a', { roughness: 0.8 })
    for (let i = 0; i < 14; i++) {
      const a = rnd() * 6.3, r = 0.1 + rnd() * 0.2
      add(new THREE.SphereGeometry(0.16 + rnd() * 0.1, 12, 10), leaf, 0.55 + Math.cos(a) * r, 0.6 + rnd() * 0.7, -3.65 + Math.sin(a) * r)
    }
  }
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
  // pedestal de contacto con @
  add(new THREE.CylinderGeometry(0.22, 0.28, 1.0, 32), black, 4.2, 0.5, -0.4, { hot: 'contact' })
  add(new THREE.CylinderGeometry(0.2, 0.2, 0.03, 32), M(ORANGE, { emissive: ORANGE, emissiveIntensity: 0.6 }), 4.2, 1.015, -0.4, { hot: 'contact' })
  // lámparas colgantes
  for (const [x, z] of [[-2.2, -3.0], [2.3, -2.6], [0.6, 0.6]]) {
    add(new THREE.CylinderGeometry(0.004, 0.004, 1.1), black, x, RH - 0.55, z, { cast: false })
    add(new THREE.ConeGeometry(0.26, 0.24, 28, 1, true), M('#2a2a2e', { side: THREE.DoubleSide, metalness: 0.5, roughness: 0.4 }), x, RH - 1.2, z, { cast: false })
    add(new THREE.SphereGeometry(0.06, 12, 10), new THREE.MeshBasicMaterial({ color: '#ffe2b8' }), x, RH - 1.28, z, { cast: false })
    light(x, RH - 1.35, z, '#ffd2a0', 2.2, 4.5)
  }
  /* ── luces ── */
  scene.add(new THREE.HemisphereLight('#9db6e8', '#2a1a10', 0.35))
  const sun = new THREE.DirectionalLight('#cfe0ff', 0.6)
  sun.position.set(4, 8, 3)
  sun.castShadow = !mobile
  sun.shadow.mapSize.set(1024, 1024)
  Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7 })
  sun.shadow.bias = -0.0005
  scene.add(sun)
  light(4.4, 1.7, -3.2, '#ffc58a', 3, 6)
  light(-2.2, 1.6, -2.8, '#ff9a5a', 2.5, 5)
  light(-3.5, 3.1, 2.2, '#ffe4c4', 3, 7)
  light(2.3, 1.8, -3.4, '#6f9cff', 2.5, 6)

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
  panel('projects', { x: -2.2, y: 2.35, z: -2.9, w: 1.5, h: 0.95, kicker: 'El escritorio', icon: '</>', lines: ['Apps web completas, de la idea', 'al despliegue.'], chips: ['React', 'Spring Boot', 'Node.js', 'APIs REST'], accent: ORANGE })
  panel('skills', { x: -4.1, y: 2.85, z: -1.45, ry: 0.95, h: 0.9, kicker: 'El estante', icon: '{ }', chips: ['JavaScript', 'TypeScript', 'Java', 'SQL', 'Python', 'Git'] })
  panel('certs', { x: -4.2, y: 2.85, z: 0.75, ry: 0.95, h: 0.82, kicker: 'La pared', icon: '★', lines: ['DevNet Associate · Cisco', 'Packet Tracer · IT Essentials'] })
  panel('about', { x: -3.6, y: 1.55, z: 2.9, ry: 0.85, w: 1.15, h: 0.75, kicker: 'El sofá', icon: '☺', lines: ['De Lima, con código y café.'] })
  panel('puzzle', { x: -1.2, y: 1.45, z: 3.25, ry: 0.6, w: 1.15, h: 0.72, kicker: 'La mesa de Rocky', icon: '🐾', chips: ['9', '16', '25 piezas'], accent: ORANGE })
  panel('music', { x: 4.0, y: 1.9, z: 1.9, ry: 0.35, w: 1.2, h: 0.78, kicker: 'El tocadiscos', icon: '♫', lines: ['Lo que escucho programando'], accent: '#1DB954' })
  panel('contact', { x: 3.9, y: 2.15, z: -0.4, ry: 0.35, w: 1.2, h: 0.78, kicker: 'Disponible', icon: '@', lines: ['Hablemos de tu proyecto.'] })
  panel('social', { x: 2.6, y: 2.15, z: -3.4, ry: 0.3, w: 1.2, h: 0.62, kicker: 'Sígueme', icon: '◎', chips: ['Instagram', 'GitHub', 'WhatsApp'] })
  panel('veyqora', { x: -3.3, y: 1.75, z: 3.7, ry: 0.85, w: 1.1, h: 0.62, kicker: 'Mi estudio', icon: 'V', lines: ['La página de Veyqora Dev'], accent: '#8b5cf6' })
  panel('home', { x: -4.35, y: 2.35, z: -3.3, ry: 0.95, w: 1.1, h: 0.62, kicker: 'La puerta', icon: '⌂', lines: ['Mi portada'] })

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

  let avatar = null, animator = null, clips = null, curClip = ''
  let destroyed = false
  ;(async () => {
    try {
      const av = await loadAvatar({ id: AVATAR, lod: 'low', baseUrl: `${BASE}avatars` })
      if (destroyed) return av.dispose?.()
      av.scene.traverse((o) => {
        if (!o.isMesh) return
        o.castShadow = !mobile
        o.frustumCulled = false
        ;[].concat(o.material).forEach(tuneAvatarMaterial)
      })
      root.add(av.scene)
      avatar = av
      const skel = clipSkeletonFor(av) ?? 'male'
      clips = await loadClipSet(clipSetUrl(skel, `${BASE}avatars/animations/`))
      if (destroyed) return
      animator = new AvatarAnimator(av, { fade: 0.25 })
      play('idle')
    } catch (e) {
      console.warn('[oficina] no se pudo cargar el avatar', e)
      // respaldo: figura simple
      const body = add(new THREE.CapsuleGeometry(0.22, 1.0, 6, 12), M(ORANGE), 0, 0.75, 0, { parent: root })
      body.castShadow = true
    }
  })()
  function play(name) {
    if (!animator || !clips || curClip === name) return
    const c = clips.clipFor(name, avatar)
    if (c) {
      animator.play(c)
      curClip = name
    }
  }
  // Casaca estilo outdoor (negro + naranja con la V de Veyqora), piel más clara y cabello negro
  function tuneAvatarMaterial(m) {
    if (!m.map || !m.map.image) return
    const img = m.map.image, W = img.width, H = img.height
    const c = document.createElement('canvas')
    c.width = W
    c.height = H
    const g = c.getContext('2d')
    g.drawImage(img, 0, 0)
    const d = g.getImageData(0, 0, W, H), a = d.data
    if (/head/.test(m.name)) {
      for (let i = 0; i < a.length; i += 4) {
        const r = a[i], gg = a[i + 1], b = a[i + 2], L = (r + gg + b) / 3
        if (r > gg && gg >= b - 6 && r - b > 22 && L > 55) {
          a[i] = r + (250 - r) * 0.42
          a[i + 1] = gg + (222 - gg) * 0.45
          a[i + 2] = b + (200 - b) * 0.47
        } else if (L < 80 && Math.max(r, gg, b) - Math.min(r, gg, b) < 40) {
          a[i] = r * 0.45
          a[i + 1] = gg * 0.45
          a[i + 2] = b * 0.48
        }
      }
    } else if (/body/.test(m.name)) {
      for (let y = 0; y < H; y++)
        for (let x = 0; x < W; x++) {
          const u = x / W, v = y / H
          if ((u < 0.31 || u > 0.72) && v < 0.42) continue
          const i = (y * W + x) * 4, r = a[i], gg = a[i + 1], b = a[i + 2]
          const mx = Math.max(r, gg, b), mn = Math.min(r, gg, b), L = (r + gg + b) / 3
          if (b - r > 55 && b > gg) {
            const k = mx / 255
            a[i] = 22 + 26 * k
            a[i + 1] = 23 + 26 * k
            a[i + 2] = 27 + 28 * k
          } else if (mx - mn < 28 && L > 140 && v < 0.78 && u > 0.31 && u < 0.72) {
            const k = L / 235
            a[i] = Math.min(255, 255 * k)
            a[i + 1] = Math.min(255, 106 * k)
            a[i + 2] = Math.min(255, 43 * k)
          }
        }
    } else return
    g.putImageData(d, 0, 0)
    if (/body/.test(m.name)) {
      const cx = W * 0.53, cy = H * 0.515, sz = W * 0.075
      g.fillStyle = '#1e1f24'
      g.fillRect(cx - sz * 0.9, cy - sz * 0.5, sz * 1.8, sz)
      drawV(g, cx - sz * 0.5, cy - sz * 0.42, sz * 0.85, '#ffffff', '#e0e7ff')
    }
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    t.flipY = m.map.flipY
    t.wrapS = m.map.wrapS
    t.wrapT = m.map.wrapT
    m.map = t
    m.needsUpdate = true
    disposables.push(t)
  }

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
  let joy = { x: 0, y: 0 }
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
    firstMove()
  }
  function markAt(x, z) {
    mark.position.set(x, 0.022, z)
    markM.opacity = 0.9
  }
  function interact() {
    if (!near || tele) return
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
  const onDown = (e) => {
    if (paused || tele) return
    const p = pick(e)
    if (!p) return
    if (p.hot) {
      if (near === p.hot) interact()
      else goTo(p.hot)
    } else if (p.floor) {
      path = findPath(p.floor.x, p.floor.z)
      pendingFace = null
      pendingGo = null
      markAt(p.floor.x, p.floor.z)
      firstMove()
    }
  }
  const onMove = (e) => {
    if (mobile) return
    const p = pick(e)
    const h = p?.hot || null
    if (h !== hover) {
      hover = h
      canvas.style.cursor = h ? 'pointer' : 'default'
    }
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
  canvas.addEventListener('pointermove', onMove)
  addEventListener('keydown', onKey)
  addEventListener('keyup', onKey)
  const onBlur = () => keys.clear()
  addEventListener('blur', onBlur)

  /* ── cámara ── */
  const camOff = new THREE.Vector3()
  const look = new THREE.Vector3(-0.4, 1.05, -0.8)
  function resize() {
    const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight
    renderer.setSize(w, h, false)
    cam.aspect = w / h
    const portrait = w / h < 0.9
    cam.fov = portrait ? 58 : 42
    camOff.set(6.0, 3.8, 7.0).multiplyScalar(portrait ? 1.25 : w / h < 1.35 ? 1.1 : 1)
    cam.updateProjectionMatrix()
  }
  resize()
  const ro = new ResizeObserver(resize)
  ro.observe(canvas)
  const target = new THREE.Vector3(), camPos = new THREE.Vector3()
  const fwd = new THREE.Vector3(), right = new THREE.Vector3()
  function placeCam(k) {
    target.set(look.x + (ch.x - look.x) * 0.45, 1.05, look.z + (ch.z - look.z) * 0.45)
    camPos.copy(target).add(camOff)
    cam.position.lerp(camPos, k)
    cam.lookAt(cam.position.clone().sub(camOff))
  }
  placeCam(1)

  /* ── bucle ── */
  const clock = new THREE.Clock()
  let t = 0, raf = 0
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
    let mx = 0, mz = 0
    if (!tele && (ix || iz)) {
      path = []
      pendingGo = null
      const m = Math.min(1, Math.hypot(ix, iz))
      const dx = fwd.x * iz + right.x * ix, dz = fwd.z * iz + right.z * ix
      const len = Math.hypot(dx, dz) || 1
      mx = (dx / len) * m
      mz = (dz / len) * m
    } else if (!tele && path.length) {
      const [px, pz] = path[0]
      const dx = px - ch.x, dz = pz - ch.z, d = Math.hypot(dx, dz)
      if (d < 0.06) {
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
    ch.moving = !!(mx || mz)
    if (ch.moving) {
      const sp = SPEED * dt
      const nx = ch.x + mx * sp, nz = ch.z + mz * sp
      if (free(nx, nz)) {
        ch.x = nx
        ch.z = nz
      } else if (free(nx, ch.z)) ch.x = nx
      else if (free(ch.x, nz)) ch.z = nz
      const want = Math.atan2(mx, mz)
      let diff = want - ch.ry
      diff = Math.atan2(Math.sin(diff), Math.cos(diff))
      ch.ry += diff * Math.min(1, dt * 12)
    } else if (pendingFace != null && !path.length) {
      let diff = pendingFace - ch.ry
      diff = Math.atan2(Math.sin(diff), Math.cos(diff))
      ch.ry += diff * Math.min(1, dt * 8)
    }
    play(ch.moving ? 'walk' : 'idle')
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
    animator?.update(dt)
    placeCam(Math.min(1, dt * 3))
    renderer.render(scene, cam)
  }
  step()

  return {
    goTo,
    interact,
    setJoy(x, y) {
      joy = { x, y }
      if (x || y) firstMove()
    },
    setPaused(v) {
      paused = v
      if (v) keys.clear()
      else clock.getDelta()
    },
    destroy() {
      destroyed = true
      cancelAnimationFrame(raf)
      ro.disconnect()
      canvas.removeEventListener('pointerdown', onDown)
      canvas.removeEventListener('pointermove', onMove)
      removeEventListener('keydown', onKey)
      removeEventListener('keyup', onKey)
      removeEventListener('blur', onBlur)
      animator?.dispose?.()
      avatar?.dispose?.()
      disposables.forEach((d) => d.dispose?.())
      envTex.dispose()
      pmrem.dispose()
      renderer.dispose()
    },
  }
}
