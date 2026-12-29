import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'

// "Núcleo": un asistente holográfico hecho de partículas en tonos brasa.
// Esfera de partículas que respira, núcleo encendido, anillos de HUD con marcas,
// arcos que giran, satélites y un disco de polvo. Reacciona al scroll y al mouse.

const EMBER = new THREE.Color('#ffc72c')
const FLARE = new THREE.Color('#ffe08a')
const add = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }

// ── Partículas con brillo suave (sin postprocesado) ──
const pointsVS = /* glsl */ `
  uniform float uTime; uniform float uSize; uniform float uSpread; uniform vec2 uPtr; uniform float uPulse;
  attribute float aSeed; attribute float aKind;
  varying float vAlpha; varying float vHeat;
  void main() {
    vec3 p = position;
    vec3 n = normalize(p + 1e-5);
    // respiración + ondas que recorren la superficie
    float wave = sin(uTime * 1.6 + p.y * 5.0 + aSeed * 6.28) * 0.045 + sin(uTime * 0.7 + p.x * 3.0) * 0.03;
    float shell = 1.0 - aKind; // 1 = cáscara, 0 = núcleo/disco
    p += n * (wave + uSpread * (0.25 + aSeed * 0.55)) * shell;
    // el puntero "atrae" partículas del lado hacia donde apunta
    p += vec3(uPtr, 0.0) * 0.18 * shell * max(0.0, dot(n, normalize(vec3(uPtr, 0.6))));
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    float depth = clamp((mv.z + 7.7) / 2.6, 0.0, 1.0); // más cerca = más brillo
    vAlpha = mix(0.18, 1.0, depth) * (0.55 + 0.45 * sin(uTime * 2.0 + aSeed * 40.0));
    vHeat = aSeed;
    vAlpha *= 1.0 + uPulse * 0.9;
    gl_PointSize = uSize * (0.6 + aSeed * 0.9) * (1.0 + aKind * 1.4) * (1.0 + uPulse * 0.35 * (aKind + 0.4)) / -mv.z;
  }`
const pointsFS = /* glsl */ `
  uniform vec3 uA; uniform vec3 uB;
  varying float vAlpha; varying float vHeat;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float g = smoothstep(0.5, 0.0, d);
    g = pow(g, 1.6);
    vec3 c = mix(uA, uB, smoothstep(0.45, 0.95, vHeat));
    gl_FragColor = vec4(c, g * vAlpha);
  }`

// ── Flujo de datos: partículas que salen del núcleo hacia el texto ──
const streamVS = /* glsl */ `
  uniform float uTime; uniform float uPulse; uniform vec2 uDir;
  attribute float aSeed; attribute float aLane;
  varying float vA;
  void main() {
    float sp = 0.18 + aSeed * 0.22 + uPulse * 0.35;
    float t = fract(uTime * sp + aSeed * 7.0);
    vec2 d = normalize(uDir);
    vec2 n = vec2(-d.y, d.x);
    float len = mix(0.35, 4.6, t);
    float bend = sin(t * 3.14159) * aLane * 0.9;   // carriles curvos
    vec3 p = vec3(d * len + n * bend, (aSeed - 0.5) * 0.6 * t);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    vA = smoothstep(0.0, 0.12, t) * (1.0 - smoothstep(0.7, 1.0, t)) * (0.8 + uPulse * 0.8);
    gl_PointSize = (28.0 + uPulse * 16.0) * (0.5 + aSeed) / -mv.z;
  }`
const streamFS = /* glsl */ `
  uniform vec3 uA; varying float vA;
  void main() { float g = pow(smoothstep(0.5, 0.0, length(gl_PointCoord - 0.5)), 1.5); gl_FragColor = vec4(uA, g * vA); }`

function makeStream(n) {
  const pos = new Float32Array(n * 3), seed = new Float32Array(n), lane = new Float32Array(n)
  for (let i = 0; i < n; i++) { seed[i] = Math.random(); lane[i] = [-1, -0.45, 0, 0.45, 1][i % 5] * (0.6 + Math.random() * 0.4) }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1))
  g.setAttribute('aLane', new THREE.BufferAttribute(lane, 1))
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 10)
  return g
}

function makeParticles(lite) {
  const shellN = lite ? 1400 : 3200
  const coreN = lite ? 260 : 600
  const diskN = lite ? 500 : 1200
  const N = shellN + coreN + diskN
  const pos = new Float32Array(N * 3), seed = new Float32Array(N), kind = new Float32Array(N)
  const golden = Math.PI * (3 - Math.sqrt(5))
  for (let i = 0; i < shellN; i++) { // esfera de Fibonacci
    const y = 1 - (i / (shellN - 1)) * 2, r = Math.sqrt(1 - y * y), th = golden * i
    pos.set([Math.cos(th) * r * 1.15, y * 1.15, Math.sin(th) * r * 1.15], i * 3)
    seed[i] = Math.random(); kind[i] = 0
  }
  for (let i = shellN; i < shellN + coreN; i++) { // núcleo denso
    const u = Math.random(), v = Math.random(), rr = Math.pow(Math.random(), 2.2) * 0.38
    const th = u * Math.PI * 2, ph = Math.acos(2 * v - 1)
    pos.set([rr * Math.sin(ph) * Math.cos(th), rr * Math.cos(ph), rr * Math.sin(ph) * Math.sin(th)], i * 3)
    seed[i] = 0.7 + Math.random() * 0.3; kind[i] = 1
  }
  for (let i = shellN + coreN; i < N; i++) { // disco de polvo
    const a = Math.random() * Math.PI * 2, rr = 1.8 + Math.pow(Math.random(), 1.6) * 0.45
    pos.set([Math.cos(a) * rr, (Math.random() - 0.5) * 0.06, Math.sin(a) * rr], i * 3)
    seed[i] = Math.random() * 0.6; kind[i] = 0.35
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1))
  g.setAttribute('aKind', new THREE.BufferAttribute(kind, 1))
  return g
}

// ── Piezas del HUD (líneas) ──
const circle = (r, seg = 180, from = 0, len = Math.PI * 2) => {
  const pts = []
  for (let i = 0; i <= seg; i++) { const a = from + (i / seg) * len; pts.push(new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, 0)) }
  return new THREE.BufferGeometry().setFromPoints(pts)
}
const ticks = (r, n, long = 5) => {
  const pts = []
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2, l = i % long === 0 ? 0.1 : 0.04
    pts.push(new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, 0), new THREE.Vector3(Math.cos(a) * (r + l), Math.sin(a) * (r + l), 0))
  }
  return new THREE.BufferGeometry().setFromPoints(pts)
}
const dashes = (r, n, fill = 0.55) => {
  const pts = []
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * Math.PI * 2, a1 = a0 + (Math.PI * 2 / n) * fill
    for (let k = 0; k < 6; k++) {
      const x0 = a0 + (a1 - a0) * (k / 6), x1 = a0 + (a1 - a0) * ((k + 1) / 6)
      pts.push(new THREE.Vector3(Math.cos(x0) * r, Math.sin(x0) * r, 0), new THREE.Vector3(Math.cos(x1) * r, Math.sin(x1) * r, 0))
    }
  }
  return new THREE.BufferGeometry().setFromPoints(pts)
}

function Core({ host, lite, dir, drag }) {
  const root = useRef(null), sphere = useRef(null), hud = useRef(null)
  const spin = useRef([]), sats = useRef([]), scan = useRef(null)
  const ptr = useRef([0, 0]), sm = useRef({ x: 0, y: 0, p: 0 }), pulse = useRef(0)
  const sgeo = useMemo(() => makeStream(lite ? 90 : 180), [lite])
  const smat = useMemo(() => new THREE.ShaderMaterial({
    vertexShader: streamVS, fragmentShader: streamFS, ...add,
    uniforms: { uTime: { value: 0 }, uPulse: { value: 0 }, uDir: { value: new THREE.Vector2(...dir) }, uA: { value: FLARE } },
  }), [lite, dir])

  const geo = useMemo(() => makeParticles(lite), [lite])
  const pmat = useMemo(() => new THREE.ShaderMaterial({
    vertexShader: pointsVS, fragmentShader: pointsFS, ...add,
    uniforms: { uPulse: { value: 0 }, uTime: { value: 0 }, uSize: { value: lite ? 30 : 34 }, uSpread: { value: 0 }, uPtr: { value: new THREE.Vector2() }, uA: { value: EMBER }, uB: { value: FLARE } },
  }), [lite])
  const line = (o, c = EMBER) => new THREE.LineBasicMaterial({ color: c, opacity: o, ...add })
  const parts = useMemo(() => ({
    ring: circle(1.55), ringIn: circle(1.36, 160), ticks: ticks(1.66, 120), dash: dashes(1.9, 24),
    arcA: circle(2.08, 90, 0, Math.PI * 0.55), arcB: circle(2.08, 90, Math.PI, Math.PI * 0.3), arcC: circle(1.78, 60, Math.PI * 0.4, Math.PI * 0.8),
    orbit: circle(1.3, 140),
    mRing: line(0.55), mFaint: line(0.22), mTicks: line(0.5, FLARE), mArc: line(0.9, FLARE), mDash: line(0.35),
    sat: new THREE.MeshBasicMaterial({ color: FLARE, ...add }),
  }), [])

  useEffect(() => {
    const mv = (e) => { ptr.current = [e.clientX / innerWidth - 0.5, e.clientY / innerHeight - 0.5] }
    // al pasar por las etiquetas o el párrafo, el núcleo "escucha" y se enciende
    const ping = (e) => { pulse.current = Math.max(pulse.current, e.detail ?? 1) }
    addEventListener('pointermove', mv, { passive: true })
    addEventListener('core:ping', ping)
    return () => { removeEventListener('pointermove', mv); removeEventListener('core:ping', ping) }
  }, [])

  useFrame((state, dt) => {
    if (!host.current || !root.current) return
    const t = state.clock.elapsedTime
    const r = host.current.getBoundingClientRect()
    // 0 al entrar por abajo → 1 al salir por arriba (igual bajando o subiendo)
    const p = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight + r.height)))
    const k = 1 - Math.exp(-dt * 5)
    const s = sm.current
    s.x += (ptr.current[0] - s.x) * k; s.y += (ptr.current[1] - s.y) * k; s.p += (p - s.p) * k

    // la esfera gira con el scroll y se "abre" en la mitad del recorrido
    const open = Math.sin(s.p * Math.PI)
    // arrastre con inercia: la velocidad se conserva al soltar y se frena sola
    const d = drag.current
    if (!d.down) { d.ry += d.vy * dt; d.rx += d.vx * dt; const f = Math.exp(-dt * 2.2); d.vy *= f; d.vx *= f }
    d.rx *= Math.exp(-dt * 0.8) // la inclinación vuelve poco a poco a su sitio
    if (d.burst) { pulse.current = 1.6; d.boom = 1; d.burst = false }
    d.boom *= Math.exp(-dt * 2.6)
    pulse.current *= Math.exp(-dt * 1.8)
    const pu = pulse.current
    pmat.uniforms.uTime.value = t
    pmat.uniforms.uPulse.value = pu
    smat.uniforms.uTime.value = t
    smat.uniforms.uPulse.value = pu
    pmat.uniforms.uSpread.value = Math.max(0, open - 0.55) * 0.9 + d.boom * 0.9
    pmat.uniforms.uPtr.value.set(s.x * 2, -s.y * 2)
    sphere.current.rotation.y = t * 0.12 + s.p * Math.PI * 2.4 + d.ry
    sphere.current.rotation.x = 0.35 + s.p * 0.8 + d.rx
    // el HUD mira a la cámara, con leve paralaje hacia el mouse
    hud.current.rotation.x = -s.y * 0.5 + 0.15
    hud.current.rotation.y = s.x * 0.6
    root.current.scale.setScalar(0.86 + open * 0.14)
    spin.current.forEach((m, i) => { if (m) m.rotation.z += dt * [0.18, -0.32, 0.5, -0.12, 0.24][i % 5] * (1 + pu * 4) })
    hud.current.rotation.z = s.p * 1.6 + d.ry * 0.25
    sats.current.forEach((m, i) => {
      if (!m) return
      const a = t * (0.6 + i * 0.25) * (i % 2 ? -1 : 1) + i * 2.1, rr = [1.3, 1.55, 2.08][i]
      m.position.set(Math.cos(a) * rr, Math.sin(a) * rr, 0)
    })
    if (scan.current) { const y = Math.sin(t * 0.9) * 1.1; scan.current.position.y = y; scan.current.scale.x = Math.sqrt(Math.max(0, 1.32 - y * y)) }
  })

  return (
    <group ref={root}>
      <group ref={sphere}><points geometry={geo} material={pmat} /></group>
      <points geometry={sgeo} material={smat} />
      <group ref={hud}>
        <lineLoop geometry={parts.ring} material={parts.mRing} />
        <lineLoop geometry={parts.ringIn} material={parts.mFaint} />
        <lineSegments ref={(m) => (spin.current[0] = m)} geometry={parts.ticks} material={parts.mTicks} />
        <lineSegments ref={(m) => (spin.current[1] = m)} geometry={parts.dash} material={parts.mDash} />
        <line ref={(m) => (spin.current[2] = m)} geometry={parts.arcA} material={parts.mArc} />
        <line ref={(m) => (spin.current[3] = m)} geometry={parts.arcB} material={parts.mArc} />
        <line ref={(m) => (spin.current[4] = m)} geometry={parts.arcC} material={parts.mRing} />
        {/* órbita inclinada con satélites */}
        <group rotation={[1.2, 0.3, 0]}>
          <lineLoop geometry={parts.orbit} material={parts.mFaint} />
          <mesh ref={(m) => (sats.current[0] = m)} material={parts.sat}><sphereGeometry args={[0.035, 12, 12]} /></mesh>
        </group>
        <mesh ref={(m) => (sats.current[1] = m)} material={parts.sat}><sphereGeometry args={[0.028, 12, 12]} /></mesh>
        <mesh ref={(m) => (sats.current[2] = m)} material={parts.sat}><sphereGeometry args={[0.04, 12, 12]} /></mesh>
        {/* línea de escaneo que recorre la esfera */}
        <mesh ref={scan}><planeGeometry args={[2.3, 0.006]} /><meshBasicMaterial color={FLARE} opacity={0.5} {...add} /></mesh>
      </group>
    </group>
  )
}

export default function Orb({ host, lite = false, onReady }) {
  const dir = lite ? [0.15, -1] : [1, -0.12] // celular: hacia el texto de abajo · escritorio: hacia la derecha
  const [vis, setVis] = useState(false)
  const wrap = useRef(null)
  const drag = useRef({ down: false, rx: 0, ry: 0, vx: 0, vy: 0, boom: 0, burst: false })
  // Arrastrar gira el núcleo (con inercia); un clic lo hace estallar en partículas.
  useEffect(() => {
    const el = wrap.current, d = drag.current
    let lx = 0, ly = 0, lt = 0, sx = 0, sy = 0, st = 0
    const down = (e) => {
      d.down = true; lx = sx = e.clientX; ly = sy = e.clientY; lt = st = performance.now(); d.vx = d.vy = 0
      el.setPointerCapture(e.pointerId); el.classList.add('is-drag')
    }
    const move = (e) => {
      if (!d.down) return
      const now = performance.now(), dt = Math.max(8, now - lt) / 1000
      const dx = (e.clientX - lx) * 0.008, dy = (e.clientY - ly) * 0.008
      d.ry += dx; d.rx += dy; d.vy = dx / dt; d.vx = dy / dt
      lx = e.clientX; ly = e.clientY; lt = now
    }
    const up = (e) => {
      if (!d.down) return
      d.down = false; el.classList.remove('is-drag')
      if (performance.now() - lt > 80) { d.vx = d.vy = 0 } // soltó quieto: sin inercia
      if (Math.hypot(e.clientX - sx, e.clientY - sy) < 6 && performance.now() - st < 350) d.burst = true
    }
    el.addEventListener('pointerdown', down)
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', up)
    el.addEventListener('pointercancel', up)
    return () => { el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up) }
  }, [])
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVis(e.isIntersecting), { rootMargin: '120px 0px' })
    io.observe(wrap.current)
    return () => io.disconnect()
  }, [])
  return (
    <div ref={wrap} className="orb__gl">
      <Canvas frameloop={vis ? 'always' : 'never'} dpr={lite ? [1, 1.5] : [1, 2]} camera={{ position: [0, 0, 6.6], fov: lite ? 52 : 58 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        onCreated={({ gl, scene, camera }) => {
          gl.setClearColor(0x000000, 0); scene.background = null
          // compila los shaders de una vez y avisa al primer frame dibujado (quita los anillos de espera)
          requestAnimationFrame(() => { try { gl.compile(scene, camera) } catch { /* sin compilar por adelantado */ } requestAnimationFrame(() => onReady?.()) })
        }}>
        <Core host={host || wrap} lite={lite} dir={dir} drag={drag} />
      </Canvas>
    </div>
  )
}
