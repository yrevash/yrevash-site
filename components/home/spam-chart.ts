import {
  EXTRA_TRAINING, FULL_TRAINING, badGuess, countRight, firstMessages, guess, isRight, train,
  type Kind, type Message, type Weights,
} from './spam-model'

export type Score = { right: number; total: number }
export type Marker = { links: number; pushy: number; spam: boolean }
type Events = { onScore: (score: Score) => void; onSettled: (score: Score) => void }

const INK = '#10131a'
const LOOKS_PER_MS = 0.24
const PAUSE_MS = 830

/** Draws the chart and trains the filter. Frames are only requested while it is learning and on screen. */
export class SpamChart {
  private messages: Message[] = firstMessages()
  private weights: Weights = badGuess()
  private left = FULL_TRAINING
  private pause = PAUSE_MS
  private owed = 0
  private visible = false
  private reached = false
  private asked = false
  private marker: { links: number; pushy: number } | null = null
  private kind: Kind = 'spam'
  private frame = 0
  private last = 0
  private gone = false
  private motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  private watchers: { disconnect(): void }[] = []

  constructor(private canvas: HTMLCanvasElement, private events: Events) {
    const size = new ResizeObserver(() => this.draw())
    size.observe(canvas)
    const seen = new IntersectionObserver(([e]) => { this.visible = e.isIntersecting; this.wake() })
    seen.observe(canvas)
    // The first lesson waits until the top of the chart is well up the screen.
    const reach = new IntersectionObserver(([e]) => { this.reached = e.isIntersecting; this.wake() }, { rootMargin: '0px 0px -40% 0px' })
    reach.observe(canvas)
    this.watchers = [size, seen, reach]
    this.motion.addEventListener('change', this.wake)
    document.fonts?.ready.then(() => { if (!this.gone) this.draw() })
    if (this.motion.matches) this.finish()
  }

  destroy() {
    this.gone = true
    cancelAnimationFrame(this.frame)
    this.watchers.forEach((w) => w.disconnect())
    this.motion.removeEventListener('change', this.wake)
  }

  setKind(kind: Kind) {
    this.kind = kind
    if (this.marker) this.draw()
  }

  add(links: number, pushy: number) {
    this.messages.push({ links, pushy, spam: this.kind === 'spam' ? 1 : 0 })
    this.learn(EXTRA_TRAINING, 0)
  }

  addAtPoint(clientX: number, clientY: number) {
    const r = this.canvas.getBoundingClientRect()
    this.add(((clientX - r.left) / r.width) * 10, (1 - (clientY - r.top) / r.height) * 10)
  }

  addAtMarker() {
    if (this.marker) this.add(this.marker.links, this.marker.pushy)
  }

  restart() {
    this.messages = firstMessages()
    this.weights = badGuess()
    this.learn(FULL_TRAINING, PAUSE_MS)
  }

  showMarker(show: boolean) {
    this.marker = show ? this.marker ?? { links: 5, pushy: 5 } : null
    this.draw()
  }

  moveMarker(right: number, up: number): Marker {
    const m = this.marker ?? { links: 5, pushy: 5 }
    const keep = (v: number) => Math.min(9.5, Math.max(0.5, v))
    this.marker = { links: keep(m.links + right * 0.5), pushy: keep(m.pushy + up * 0.5) }
    this.draw()
    return { ...this.marker, spam: guess(this.weights, this.marker.links, this.marker.pushy) > 0 }
  }

  private learn(looks: number, pause: number) {
    this.left = looks
    this.pause = pause
    this.owed = 0
    this.asked = true
    this.tell()
    if (this.motion.matches) this.finish()
    else { this.draw(); this.wake() }
  }

  private finish() {
    while (this.left > 0) { train(this.weights, this.messages); this.left-- }
    this.draw()
    this.tell()
    if (this.asked) this.events.onSettled(this.score())
  }

  private score = (): Score => ({ right: countRight(this.weights, this.messages), total: this.messages.length })
  private tell() { this.events.onScore(this.score()) }

  private wake = () => {
    if (this.gone || this.frame || this.left <= 0) return
    if (this.motion.matches) { this.finish(); return }
    if (!this.visible || !(this.reached || this.asked)) return
    this.last = 0
    this.frame = requestAnimationFrame(this.tick)
  }

  private tick = (now: number) => {
    this.frame = 0
    if (!this.visible) return
    const dt = this.last ? Math.min(100, now - this.last) : 16
    this.last = now
    if (this.pause > 0) this.pause -= dt
    else {
      this.owed += dt * LOOKS_PER_MS
      const before = Math.floor(this.left / 20)
      while (this.owed >= 1 && this.left > 0) { train(this.weights, this.messages); this.left--; this.owed-- }
      this.draw()
      if (this.left <= 0) { this.tell(); if (this.asked) this.events.onSettled(this.score()); return }
      if (Math.floor(this.left / 20) !== before) this.tell()
    }
    this.frame = requestAnimationFrame(this.tick)
  }

  private draw() {
    const { canvas, weights, messages } = this
    const W = canvas.clientWidth
    const H = canvas.clientHeight
    const g = canvas.getContext('2d')
    if (!g || !W || !H) return
    const ratio = Math.min(window.devicePixelRatio || 1, 2)
    if (canvas.width !== Math.round(W * ratio) || canvas.height !== Math.round(H * ratio)) {
      canvas.width = Math.round(W * ratio)
      canvas.height = Math.round(H * ratio)
    }
    g.setTransform(ratio, 0, 0, ratio, 0, 0)
    const X = (v: number) => (v / 10) * W
    const Y = (v: number) => H - (v / 10) * H

    // the two sides, and the line between them
    g.fillStyle = '#1f4fe0'
    g.fillRect(0, 0, W, H)
    const corners = [[0, 0], [10, 0], [10, 10], [0, 10]]
    const cut: number[][] = []
    const spamSide = new Path2D()
    let started = false
    const to = ([x, y]: number[]) => { if (started) spamSide.lineTo(X(x), Y(y)); else spamSide.moveTo(X(x), Y(y)); started = true }
    corners.forEach((p, i) => {
      const q = corners[(i + 1) % 4]
      const a = guess(weights, p[0], p[1])
      const b = guess(weights, q[0], q[1])
      if (a > 0) to(p)
      if (a > 0 !== b > 0) {
        const t = a / (a - b)
        const m = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]
        to(m)
        cut.push(m)
      }
    })
    spamSide.closePath()
    g.fillStyle = '#ffd02e'
    g.fill(spamSide)
    if (cut.length > 1) {
      g.strokeStyle = INK
      g.lineWidth = 7
      g.beginPath()
      g.moveTo(X(cut[0][0]), Y(cut[0][1]))
      g.lineTo(X(cut[1][0]), Y(cut[1][1]))
      g.stroke()
    }

    // words: white on the blue side and ink on the yellow side, wherever the line happens to be
    const family = getComputedStyle(canvas).fontFamily
    const big = Math.max(30, Math.min(64, W * 0.075))
    const words = (color: string) => {
      g.fillStyle = color
      g.textBaseline = 'alphabetic'
      g.font = `700 ${big}px ${family}`
      g.textAlign = 'right'
      g.fillText('Spam', W - 24, 24 + big * 0.8)
      g.textAlign = 'left'
      g.fillText('Inbox', 24, H - 56)
      g.font = `700 17px ${family}`
      g.fillText('More links, going right. More pushy words, going up.', 24, H - 22, W - 48)
    }
    words('#ffffff')
    g.save()
    g.clip(spamSide)
    words(INK)
    g.restore()

    // the messages, with a ring around every one on the wrong side
    const s = Math.max(8, Math.min(12, W * 0.016))
    const shape = (x: number, y: number, spam: boolean, k: number) => {
      g.beginPath()
      if (spam) {
        g.moveTo(x, y - k * 1.2)
        g.lineTo(x + k * 1.15, y + k * 0.85)
        g.lineTo(x - k * 1.15, y + k * 0.85)
        g.closePath()
      } else g.arc(x, y, k, 0, Math.PI * 2)
      g.fillStyle = spam ? INK : '#ffffff'
      g.fill()
      g.lineWidth = 2.5
      g.strokeStyle = spam ? '#ffffff' : INK
      g.stroke()
    }
    for (const m of messages) {
      const x = X(m.links)
      const y = Y(m.pushy)
      shape(x, y, m.spam === 1, s)
      if (isRight(weights, m)) continue
      g.beginPath()
      g.arc(x, y, s * 1.95, 0, Math.PI * 2)
      g.lineWidth = 4
      g.strokeStyle = '#ff7ab0'
      g.stroke()
    }

    if (this.marker) {
      const x = X(this.marker.links)
      const y = Y(this.marker.pushy)
      for (const [color, width] of [[INK, 7], ['#ffffff', 3]] as const) {
        g.strokeStyle = color
        g.lineWidth = width
        g.strokeRect(x - s * 2.6, y - s * 2.6, s * 5.2, s * 5.2)
      }
      shape(x, y, this.kind === 'spam', s * 1.3)
    }
  }
}
