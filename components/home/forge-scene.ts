import {
  BufferGeometry, Color, DirectionalLight, DoubleSide, ExtrudeGeometry, Group, HemisphereLight, LatheGeometry,
  LineBasicMaterial, LineLoop, LinearSRGBColorSpace, Mesh, MeshPhysicalMaterial, PCFShadowMap, Path, PerspectiveCamera,
  PlaneGeometry, SRGBColorSpace, Scene, ShadowMaterial, Shape, Vector2, Vector3, WebGLRenderer,
} from 'three'

type Options = {
  on: boolean[]
  holes: number
  boss: number
  /** Build the part up from the block the first time enough of the stage is on screen. */
  autoplay: boolean
  /** The step being built, or -1. */
  onActive: (step: number) => void
}
export type ForgeScene = {
  setSteps(on: boolean[]): void
  setHoles(n: number): void
  setBoss(mm: number): void
  play(): void
  dispose(): void
}

const TAU = Math.PI * 2
const FIRST_STEP = 250
const STEP = 420
const numbers = (on: boolean[]) => on.map((v): number => (v ? 1 : 0))
/** The mock-up's light colours were fed to the shader as they are, so they are read as linear here. */
const raw = (hex: number) => new Color().setHex(hex, LinearSRGBColorSpace)

export function createForgeScene(box: HTMLElement, canvas: HTMLCanvasElement, context: WebGL2RenderingContext, options: Options): ForgeScene {
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true })
  renderer.outputColorSpace = SRGBColorSpace
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFShadowMap

  const scene = new Scene()
  const camera = new PerspectiveCamera(26, 1, 10, 3000)
  // Light strengths carry a factor of pi, which older versions of three.js added on their own.
  scene.add(new HemisphereLight(0xffffff, raw(0x5fa58a), 0.62 * Math.PI))
  const key = new DirectionalLight(0xffffff, 0.9 * Math.PI)
  key.position.set(-150, 300, 150)
  key.castShadow = true
  key.shadow.mapSize.set(2048, 2048)
  key.shadow.radius = 6
  key.shadow.bias = -0.0006
  key.shadow.normalBias = 0.6
  Object.assign(key.shadow.camera, { left: -170, right: 170, top: 170, bottom: -170, near: 50, far: 700 })
  const rim = new DirectionalLight(raw(0xffe2bd), 0.35 * Math.PI)
  rim.position.set(220, 90, -160)
  const floorShape = new PlaneGeometry(900, 900)
  const floorShade = new ShadowMaterial({ color: 0x02241a, opacity: 0.55 })
  const floor = new Mesh(floorShape, floorShade)
  floor.rotation.x = -Math.PI / 2
  floor.receiveShadow = true
  scene.add(key, rim, floor)

  // Less gloss than the default: current three.js adds a pale sheen from the sky light that greys the orange.
  const orange = new MeshPhysicalMaterial({ color: 0xf47a0e, roughness: 0.5, metalness: 0.08, specularIntensity: 0.25, side: DoubleSide })
  const ink = new LineBasicMaterial({ color: 0x7a3300 })
  const turn = new Group()
  const part = new Group()
  part.rotation.x = -Math.PI / 2
  turn.add(part)
  scene.add(turn)

  let { holes, boss } = options
  let bossNow = boss
  let want = numbers(options.on)
  let waiting = options.autoplay
  let cur = waiting && !motion.matches ? want.map((_, i) => (i ? 0 : 1)) : want.slice()
  if (waiting && !motion.matches) want = cur.slice()
  let building = -1 // the next step to add, or -1
  let buildClock = 0
  let yaw = -0.5
  let clock = 0
  let last = 0
  let frame = 0
  let visible = false
  let gone = false
  let stale = true
  let grip: { id: number; x: number } | null = null

  /* ---- geometry ---- */
  const clear = () => {
    for (const child of [...part.children] as (Mesh | LineLoop)[]) { part.remove(child); child.geometry.dispose() }
  }
  const solid = (geometry: BufferGeometry) => {
    const mesh = new Mesh(geometry, orange)
    mesh.castShadow = mesh.receiveShadow = true
    part.add(mesh)
  }
  const outline = (path: Path, z: number) => {
    part.add(new LineLoop(new BufferGeometry().setFromPoints(path.getPoints(36).map((v) => new Vector3(v.x, v.y, z))), ink))
  }
  const round = (x: number, y: number, r: number) => {
    const p = new Path()
    p.absarc(x, y, r, 0, TAU, true)
    return p
  }
  const slot = (x: number, q: number) => {
    const p = new Path()
    const k = 6 * q
    const e = 19 * q
    p.moveTo(x - k, -e)
    p.lineTo(x - k, e)
    p.absarc(x, e, k, Math.PI, 0, true)
    p.lineTo(x + k, -e)
    p.absarc(x, -e, k, 0, -Math.PI, true)
    return p
  }
  const plate = (r: number) => {
    const s = new Shape()
    const x = 80
    const y = 50
    s.moveTo(-x + r, -y)
    s.lineTo(x - r, -y)
    s.absarc(x - r, -y + r, r, -Math.PI / 2, 0)
    s.lineTo(x, y - r)
    s.absarc(x - r, y - r, r, 0, Math.PI / 2)
    s.lineTo(-x + r, y)
    s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI)
    s.lineTo(-x, -y + r)
    s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5)
    return s
  }

  /** `cur` holds how far along each step is, from 0 to 1. */
  const build = () => {
    clear()
    const [block, corner, bossStep, polar, slotLeft, slotRight, back, front] = cur
    const H = Math.max(0.6, 18 * block)
    const r = Math.max(0.4, 15 * corner)
    const through: Path[] = []
    const cut: Path[] = []
    if (polar > 0.02) {
      for (let i = 0; i < holes; i++) {
        const a = (i / holes) * TAU + Math.PI / 2
        through.push(round(Math.cos(a) * 37, Math.sin(a) * 37, 4.6 * polar))
      }
    }
    if (back > 0.02) for (const s of [-1, 1]) through.push(round(62 * s, 35, 5 * back))
    if (front > 0.02) for (const s of [-1, 1]) through.push(round(62 * s, -35, 5 * front))
    if (slotLeft > 0.02) cut.push(slot(-62, slotLeft))
    if (slotRight > 0.02) cut.push(slot(62, slotRight))

    const layer = (open: Path[], z: number, depth: number) => {
      const shape = plate(r)
      shape.holes = open
      const g = new ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 36 })
      g.translate(0, 0, z)
      solid(g)
    }
    const deep = cut.length ? Math.min(H * 0.55, 10) : 0
    if (deep) {
      layer(through, 0, H - deep)
      layer([...through, ...cut], H - deep, deep)
    } else layer(through, 0, H)
    outline(plate(r), H + 0.12)
    outline(plate(r), 0.1)
    for (const hole of [...through, ...cut]) outline(hole, H + 0.12)

    if (bossStep > 0.02) {
      const h = bossNow * bossStep
      const R = 20
      const f = Math.min(2.4, h * 0.3)
      const profile = [new Vector2(0, h), new Vector2(R - f, h)]
      for (let i = 1; i <= 6; i++) {
        const a = (i / 6) * (Math.PI / 2)
        profile.push(new Vector2(R - f + Math.sin(a) * f, h - f + Math.cos(a) * f))
      }
      profile.push(new Vector2(R, 0))
      const g = new LatheGeometry(profile.reverse(), 72) // bottom to top, so the surface faces outwards
      g.rotateX(Math.PI / 2)
      g.translate(0, 0, H)
      solid(g)
      outline(round(0, 0, R), H + 0.12)
    }
    stale = false
  }

  /* ---- drawing ---- */
  let width = 0
  let height = 0
  let ratio = 0
  const paint = () => {
    if (!width) return
    const sway = motion.matches ? 0 : Math.sin(clock / 2600) * 0.16
    turn.rotation.y = yaw + sway
    renderer.render(scene, camera)
  }
  const fit = () => {
    width = box.clientWidth
    height = box.clientHeight
    if (!width || !height) { width = 0; return }
    ratio = window.devicePixelRatio || 1
    renderer.setPixelRatio(Math.min(ratio, 2))
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    const d = Math.max(372, 430 / Math.max(camera.aspect, 0.5))
    camera.position.set(0, d * 0.72, d * 0.8)
    camera.lookAt(0, 4, 0)
    camera.updateProjectionMatrix()
    paint()
  }
  const wake = () => {
    if (gone || frame || !visible) return
    last = 0
    frame = requestAnimationFrame(tick)
  }
  function tick(now: number) {
    frame = 0
    if (gone || !visible) return
    const calm = motion.matches
    const dt = last ? Math.min(250, now - last) : 16
    last = now
    clock += dt
    if (building >= 0) {
      buildClock += dt
      while (building >= 0 && buildClock >= FIRST_STEP + building * STEP) {
        if (building < want.length) { want[building] = 1; options.onActive(building); building++ }
        else if (buildClock >= FIRST_STEP + want.length * STEP + 300) { building = -1; options.onActive(-1) }
        else break
      }
    }
    const ease = calm ? 1 : 1 - Math.exp(-dt / 120)
    cur = cur.map((v, i) => {
      if (v === want[i]) return v
      stale = true
      const n = v + (want[i] - v) * ease
      return Math.abs(want[i] - n) < 0.004 ? want[i] : n
    })
    if (bossNow !== boss) {
      bossNow += (boss - bossNow) * ease
      if (Math.abs(boss - bossNow) < 0.1) bossNow = boss
      stale = true
    }
    if (stale) build()
    if (ratio !== (window.devicePixelRatio || 1)) fit()
    else paint()
    // With reduced motion there is no loop: a frame is drawn only when something changes.
    if (!calm) frame = requestAnimationFrame(tick)
  }

  const play = () => {
    waiting = false
    if (motion.matches) {
      building = -1
      want = want.map(() => 1)
    } else {
      want = want.map((_, i) => (i ? 0 : 1))
      cur = want.slice()
      stale = true
      building = 0
      buildClock = 0
    }
    wake()
  }

  /** Skip to the finished part. */
  const finish = () => {
    waiting = false
    building = -1
    want = want.map(() => 1)
    cur = want.slice()
    options.onActive(-1)
    build()
    paint()
  }

  /* ---- turning it ---- */
  const facing = () => {
    const degrees = Math.round((((yaw * 180) / Math.PI) % 360 + 360) % 360)
    canvas.setAttribute('aria-valuenow', String(degrees))
    canvas.setAttribute('aria-valuetext', `Turned ${degrees} degrees`)
  }
  const down = (e: PointerEvent) => {
    if (e.button !== 0 || grip) return
    grip = { id: e.pointerId, x: e.clientX }
    canvas.setPointerCapture(e.pointerId)
    canvas.dataset.held = ''
  }
  const move = (e: PointerEvent) => {
    if (grip?.id !== e.pointerId) return
    yaw += (e.clientX - grip.x) * 0.009
    grip.x = e.clientX
    wake()
  }
  const up = (e: PointerEvent) => {
    if (grip?.id !== e.pointerId) return
    grip = null
    delete canvas.dataset.held
    facing()
  }
  const press = (e: KeyboardEvent) => {
    const by = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -1 : 0
    if (!by || e.altKey || e.ctrlKey || e.metaKey) return
    e.preventDefault()
    yaw += (by * Math.PI) / 18
    facing()
    wake()
  }
  canvas.tabIndex = 0
  canvas.setAttribute('role', 'slider')
  canvas.setAttribute('aria-label', 'A 3D machined plate in orange. Drag to turn it.')
  canvas.setAttribute('aria-valuemin', '0')
  canvas.setAttribute('aria-valuemax', '360')
  facing()
  canvas.addEventListener('pointerdown', down)
  canvas.addEventListener('pointermove', move)
  canvas.addEventListener('pointerup', up)
  canvas.addEventListener('pointercancel', up)
  canvas.addEventListener('keydown', press)
  const restored = () => wake()
  canvas.addEventListener('webglcontextrestored', restored)

  build()
  box.append(canvas)
  fit()
  const size = new ResizeObserver(fit)
  size.observe(box)
  const seen = new IntersectionObserver((entries) => {
    const e = entries[entries.length - 1]
    visible = e.isIntersecting
    if (waiting && e.intersectionRatio >= 0.4) play()
    else if (!visible && building >= 0) finish() // scrolled past halfway through, so it is whole on the way back
    wake()
  }, { threshold: [0, 0.4] })
  seen.observe(box)
  const motionChanged = () => {
    if (motion.matches && (waiting || building >= 0)) finish()
    wake()
  }
  motion.addEventListener('change', motionChanged)

  return {
    setSteps(on) { waiting = false; building = -1; want = numbers(on); wake() },
    setHoles(n) { holes = n; stale = true; wake() },
    setBoss(mm) { boss = mm; wake() },
    play,
    dispose() {
      gone = true
      cancelAnimationFrame(frame)
      size.disconnect()
      seen.disconnect()
      motion.removeEventListener('change', motionChanged)
      clear()
      floorShape.dispose()
      floorShade.dispose()
      orange.dispose()
      ink.dispose()
      key.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
      canvas.remove()
    },
  }
}
