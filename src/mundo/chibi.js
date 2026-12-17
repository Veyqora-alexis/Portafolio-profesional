// Personaje caricatura de Bryan, hecho solo con piezas de three.js (sin modelos externos).
// Cabeza grande, cabello negro, piel clara, casaca negra con naranja y la V de Veyqora.
// La caminata es procedural: el paso avanza con la distancia recorrida, así los pies no patinan.
import * as THREE from 'three'

const STRIDE = 0.95 // metros por ciclo completo (dos pasos)

export function createChibi({ vTex } = {}) {
  const disposables = []
  const M = (color, o = {}) => {
    const m = new THREE.MeshStandardMaterial({ color, roughness: 0.62, metalness: 0, envMapIntensity: 0.5, ...o })
    disposables.push(m)
    return m
  }
  const skin = M('#f6d2b8', { roughness: 0.7 })
  const hairM = M('#141416', { roughness: 0.5 })
  const jacket = M('#1f2025', { roughness: 0.75 })
  const orange = M('#ff6a2b', { roughness: 0.7 })
  const denim = M('#2f3f5c', { roughness: 0.85 })
  const white = M('#f4f4f2', { roughness: 0.5 })
  const sole = M('#9aa0aa', { roughness: 0.6 })
  const dark = M('#1a1210', { roughness: 0.3 })

  const geo = (g) => (disposables.push(g), g)
  const mesh = (g, m, parent, x = 0, y = 0, z = 0) => {
    const o = new THREE.Mesh(geo(g), m)
    o.position.set(x, y, z)
    o.castShadow = true
    parent.add(o)
    return o
  }
  const pivot = (parent, x, y, z) => {
    const g = new THREE.Group()
    g.position.set(x, y, z)
    parent.add(g)
    return g
  }

  const root = new THREE.Group() // en el piso
  const body = pivot(root, 0, 0, 0) // sube y baja al caminar
  const hips = pivot(body, 0, 0.47, 0)

  // ── piernas ──
  const legs = [-1, 1].map((s) => {
    const thigh = pivot(hips, s * 0.09, 0, 0)
    mesh(new THREE.CapsuleGeometry(0.078, 0.13, 6, 14), denim, thigh, 0, -0.1, 0)
    const knee = pivot(thigh, 0, -0.2, 0)
    mesh(new THREE.CapsuleGeometry(0.072, 0.13, 6, 14), denim, knee, 0, -0.1, 0)
    const ankle = pivot(knee, 0, -0.2, 0)
    const shoe = mesh(new THREE.BoxGeometry(0.13, 0.07, 0.22, 2, 2, 2), white, ankle, 0, -0.035, 0.04)
    roundBox(shoe.geometry, 0.03)
    mesh(new THREE.BoxGeometry(0.135, 0.022, 0.225), sole, ankle, 0, -0.065, 0.04)
    return { thigh, knee, ankle, s }
  })

  // ── torso con casaca ──
  const chest = pivot(hips, 0, 0, 0)
  const torso = mesh(new THREE.CapsuleGeometry(0.18, 0.2, 8, 20), jacket, chest, 0, 0.19, 0)
  torso.scale.set(1, 1, 0.78)
  const band = mesh(new THREE.CylinderGeometry(0.185, 0.185, 0.11, 24, 1, true), orange, chest, 0, 0.09, 0)
  band.scale.set(1, 1, 0.8)
  mesh(new THREE.CylinderGeometry(0.17, 0.18, 0.05, 24), jacket, chest, 0, 0.0, 0).scale.set(1, 1, 0.8)
  // cierre y logo V en el pecho
  mesh(new THREE.BoxGeometry(0.012, 0.3, 0.01), M('#3a3b40'), chest, 0, 0.17, 0.142)
  if (vTex) {
    const logo = new THREE.Mesh(geo(new THREE.PlaneGeometry(0.085, 0.085)), new THREE.MeshBasicMaterial({ map: vTex, transparent: true }))
    disposables.push(logo.material)
    logo.position.set(0.075, 0.27, 0.137)
    logo.rotation.y = 0.35
    chest.add(logo)
  }
  // capucha detrás del cuello
  const hood = mesh(new THREE.TorusGeometry(0.11, 0.045, 10, 24), jacket, chest, 0, 0.39, -0.04)
  hood.rotation.x = Math.PI / 2 - 0.25

  // ── brazos ──
  const arms = [-1, 1].map((s) => {
    const shoulder = pivot(chest, s * 0.215, 0.34, 0)
    shoulder.rotation.z = s * 0.12
    mesh(new THREE.SphereGeometry(0.07, 14, 12), jacket, shoulder, 0, 0, 0)
    mesh(new THREE.CapsuleGeometry(0.062, 0.12, 6, 12), jacket, shoulder, 0, -0.09, 0)
    const elbow = pivot(shoulder, 0, -0.18, 0)
    mesh(new THREE.CapsuleGeometry(0.058, 0.1, 6, 12), jacket, elbow, 0, -0.07, 0)
    mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.03, 14), orange, elbow, 0, -0.15, 0)
    const hand = mesh(new THREE.SphereGeometry(0.058, 14, 12), skin, elbow, 0, -0.2, 0)
    hand.scale.set(0.9, 1.05, 0.8)
    return { shoulder, elbow, s }
  })

  // ── cabeza ──
  const neck = pivot(chest, 0, 0.42, 0)
  mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.08, 14), skin, neck, 0, 0.02, 0)
  const head = pivot(neck, 0, 0.27, 0.01)
  const face = mesh(new THREE.SphereGeometry(0.27, 32, 24), skin, head, 0, 0, 0)
  face.scale.set(1, 0.97, 0.94)
  for (const s of [-1, 1]) {
    const ear = mesh(new THREE.SphereGeometry(0.06, 14, 12), skin, head, s * 0.262, -0.01, -0.01)
    ear.scale.set(0.55, 1, 0.8)
  }
  // ojos (con brillo), cejas, nariz y sonrisa
  const eyes = [-1, 1].map((s) => {
    const e = new THREE.Group()
    e.position.set(s * 0.1, 0.0, 0.232)
    e.rotation.y = s * 0.3
    head.add(e)
    const iris = mesh(new THREE.SphereGeometry(0.05, 16, 14), dark, e)
    iris.scale.set(0.85, 1.1, 0.5)
    const shine = mesh(new THREE.SphereGeometry(0.012, 8, 8), new THREE.MeshBasicMaterial({ color: '#ffffff' }), e, 0.012, 0.018, 0.022)
    disposables.push(shine.material)
    const brow = mesh(new THREE.CapsuleGeometry(0.013, 0.065, 4, 8), hairM, head, s * 0.1, 0.1, 0.232)
    brow.rotation.z = Math.PI / 2 - s * 0.1
    brow.rotation.y = s * 0.3
    return e
  })
  mesh(new THREE.SphereGeometry(0.022, 10, 8), M('#efbfa2', { roughness: 0.7 }), head, 0, -0.045, 0.262)
  const smile = mesh(new THREE.TorusGeometry(0.04, 0.008, 6, 16, Math.PI * 0.8), M('#9a4a3a'), head, 0, -0.1, 0.25)
  smile.rotation.z = Math.PI + Math.PI * 0.1
  // cabello negro con copete de lado (deja la cara despejada)
  const shell = mesh(new THREE.SphereGeometry(0.279, 32, 24), hairM, head, 0, 0.03, -0.05)
  shell.scale.set(1.02, 1, 1)
  const quiff = mesh(new THREE.SphereGeometry(0.17, 24, 16), hairM, head, 0.04, 0.215, 0.1)
  quiff.scale.set(1.35, 0.55, 0.95)
  quiff.rotation.z = -0.22
  const tuft = mesh(new THREE.SphereGeometry(0.1, 16, 12), hairM, head, -0.13, 0.19, 0.12)
  tuft.scale.set(1, 0.6, 0.9)
  tuft.rotation.z = 0.5
  for (const s of [-1, 1]) {
    const side = mesh(new THREE.SphereGeometry(0.07, 12, 10), hairM, head, s * 0.24, 0.08, 0.02)
    side.scale.set(0.55, 1.3, 1)
  }

  // ── animación ──
  let phase = 0, walkW = 0, t = 0, blinkT = 2.5, waveT = 0
  // pose: { sit: 0..1 (sentado), type: 0..1 (manos al teclado) }
  let sitW = 0, typeW = 0
  function update(dt, speed, pose = {}) {
    t += dt
    sitW += ((pose.sit || 0) - sitW) * Math.min(1, dt * 6)
    typeW += ((pose.type || 0) - typeW) * Math.min(1, dt * 7)
    const target = Math.min(1, speed / 1.1)
    walkW += (target - walkW) * Math.min(1, dt * 8)
    phase += (speed * dt * Math.PI * 2) / STRIDE
    const w = walkW, sp = Math.sin(phase)
    // piernas: cadera adelante/atrás, rodilla se dobla al pasar la pierna
    for (const L of legs) {
      const p = L.s < 0 ? phase : phase + Math.PI
      const sw = Math.sin(p)
      L.thigh.rotation.x = -sw * 0.6 * w
      L.knee.rotation.x = Math.max(0, Math.cos(p)) * 0.95 * w
      L.ankle.rotation.x = (sw * 0.25 - Math.max(0, Math.cos(p)) * 0.3) * w
    }
    // brazos opuestos a las piernas
    for (const A of arms) {
      const p = A.s < 0 ? phase + Math.PI : phase
      const idle = Math.sin(t * 1.6 + A.s) * 0.03
      A.shoulder.rotation.x = -Math.sin(p) * 0.65 * w + idle
      A.elbow.rotation.x = -(0.25 + 0.35 * w + Math.max(0, -Math.sin(p)) * 0.3 * w)
    }
    // sentado frente a la compu: muslos al frente, rodillas dobladas, manos al teclado
    if (sitW > 0.001) {
      for (const L of legs) {
        L.thigh.rotation.x = L.thigh.rotation.x * (1 - sitW) - 1.5 * sitW
        L.knee.rotation.x = L.knee.rotation.x * (1 - sitW) + 1.45 * sitW
        L.ankle.rotation.x *= 1 - sitW
      }
    }
    if (typeW > 0.001) {
      for (const A of arms) {
        const tap = Math.sin(t * 18 + A.s * 1.7) * 0.06
        A.shoulder.rotation.x = A.shoulder.rotation.x * (1 - typeW) + (-1.05 + tap) * typeW
        A.elbow.rotation.x = A.elbow.rotation.x * (1 - typeW) - 0.55 * typeW
      }
    }
    // saludo (brazo derecho)
    if (waveT > 0) {
      waveT -= dt
      const k = Math.min(1, waveT * 3, (1.6 - waveT) * 3)
      const R = arms[1]
      R.shoulder.rotation.z = 0.12 + 2.6 * k
      R.shoulder.rotation.x = 0
      R.elbow.rotation.z = 0.5 * k + Math.sin(t * 14) * 0.35 * k
    } else {
      arms[1].shoulder.rotation.z = 0.12
      arms[1].elbow.rotation.z = 0
    }
    // cuerpo: rebote suave de dos golpes por ciclo, leve inclinación y respiración
    const breath = Math.sin(t * 2.1) * 0.006 * (1 - w)
    body.position.y = Math.abs(Math.cos(phase)) * 0.035 * w + breath + 0.1 * sitW
    chest.rotation.x = 0.07 * w + 0.12 * typeW
    chest.rotation.y = sp * 0.12 * w
    hips.rotation.y = -sp * 0.1 * w
    head.rotation.y = -sp * 0.06 * w + Math.sin(t * 0.7) * 0.05 * (1 - w)
    head.rotation.z = Math.sin(t * 0.9) * 0.03 * (1 - w)
    // parpadeo
    blinkT -= dt
    const blink = blinkT < 0.12 ? 0.12 : 1
    if (blinkT < 0) blinkT = 2.5 + Math.random() * 3
    for (const e of eyes) e.scale.y = blink
  }

  return {
    root,
    update,
    wave() {
      waveT = 1.6
    },
    dispose() {
      disposables.forEach((d) => d.dispose?.())
    },
  }
}

// redondea las esquinas de una caja segmentada (para las zapatillas)
function roundBox(g, r) {
  g.computeBoundingBox()
  const b = g.boundingBox, p = g.attributes.position, v = new THREE.Vector3()
  const hx = (b.max.x - b.min.x) / 2 - r, hy = (b.max.y - b.min.y) / 2 - r, hz = (b.max.z - b.min.z) / 2 - r
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i)
    const c = new THREE.Vector3(Math.max(-hx, Math.min(hx, v.x)), Math.max(-hy, Math.min(hy, v.y)), Math.max(-hz, Math.min(hz, v.z)))
    const d = v.clone().sub(c)
    if (d.lengthSq() > 0) v.copy(c.add(d.setLength(r)))
    p.setXYZ(i, v.x, v.y, v.z)
  }
  g.computeVertexNormals()
}
