'use client'

import { useEffect, useRef, useState } from 'react'
import type { ForgeScene } from './forge-scene'

type Plan = { on: boolean[]; holes: number; boss: number }
const STEPS = 8
const whole = () => Array<boolean>(STEPS).fill(true)

const rows = ({ holes, boss }: Plan) => [
  ['Block', '160 × 100 × 18'],
  ['Corner radius', '15 at each corner'],
  ['Boss', `40 wide, ${boss} high`],
  ['Polar holes', `${holes} on a 74 circle`],
  ['Slot, left', '50 × 12, 10 deep'],
  ['Slot, right', '50 × 12, 10 deep'],
  ['Hole pair, back', '10 across'],
  ['Hole pair, front', '10 across'],
]

/** The 3D stage and the plan under it. three.js is fetched only when the stage is close to the screen. */
export function ForgeBench() {
  const stage = useRef<HTMLDivElement>(null)
  const scene = useRef<ForgeScene | null>(null)
  const latest = useRef<Plan & { touched: boolean }>({ on: whole(), holes: 6, boss: 30, touched: false })
  const [plan, setPlan] = useState<Plan>({ on: whole(), holes: 6, boss: 30 })
  const [active, setActive] = useState(-1)
  const [flat, setFlat] = useState(false)

  useEffect(() => {
    const box = stage.current
    if (!box) return
    let gone = false
    let made: ForgeScene | null = null

    const open = async () => {
      // A new canvas per mount, so a disposed WebGL context is never reused.
      const canvas = document.createElement('canvas')
      const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, stencil: false })
      if (!gl) { setFlat(true); return }
      const drop = () => { gl.getExtension('WEBGL_lose_context')?.loseContext(); canvas.remove() }
      try {
        const { createForgeScene } = await import('./forge-scene')
        if (gone) { drop(); return }
        const { on, holes, boss, touched } = latest.current
        made = createForgeScene(box, canvas, gl, { on, holes, boss, autoplay: !touched, onActive: setActive })
        scene.current = made
      } catch {
        drop()
        if (!gone) setFlat(true)
      }
    }

    const near = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return
      near.disconnect()
      void open()
    }, { rootMargin: '700px 0px' })
    near.observe(box)

    return () => { gone = true; near.disconnect(); made?.dispose(); scene.current = null }
  }, [])

  const change = (next: Partial<Plan>) => {
    Object.assign(latest.current, next)
    const { on, holes, boss } = latest.current
    setPlan({ on, holes, boss })
  }
  const flip = (i: number) => {
    latest.current.touched = true
    change({ on: latest.current.on.map((v, k) => (k === i ? !v : v)) })
    setActive(-1)
    scene.current?.setSteps(latest.current.on)
  }
  const setHoles = (holes: number) => { change({ holes }); scene.current?.setHoles(holes) }
  const setBoss = (boss: number) => { change({ boss }); scene.current?.setBoss(boss) }
  const play = () => { latest.current.touched = false; change({ on: whole() }); setActive(-1); scene.current?.play() }

  return (
    <>
      {!flat && <div className="forge-stage" ref={stage} />}
      <div className="forge-plan" data-flat={flat || undefined}>
        <div className="forge-bar">
          <p>
            Forge-S1 reads a plan like this one and builds the part step by step. Sizes are in millimetres.
            {!flat && ' Take a step out, or add it back.'}
          </p>
          {!flat && (
            <div className="forge-controls">
              <label>
                <span>Holes in the circle<span aria-hidden="true">: {plan.holes}</span></span>
                <input type="range" min={3} max={10} step={1} value={plan.holes} onChange={(e) => setHoles(+e.target.value)} />
              </label>
              <label>
                <span>Boss height<span aria-hidden="true">: {plan.boss} mm</span></span>
                <input type="range" min={6} max={60} step={1} value={plan.boss} aria-valuetext={`${plan.boss} mm`} onChange={(e) => setBoss(+e.target.value)} />
              </label>
              <button className="btn yellow" type="button" onClick={play}>Build it again</button>
            </div>
          )}
        </div>
        <ol className="forge-steps">
          {rows(plan).map(([name, size], i) => {
            const words = <><b>{name}</b><span>{size}</span></>
            return (
              <li key={name}>
                {flat
                  ? <div className="forge-step">{words}</div>
                  : <button className="forge-step" type="button" aria-pressed={plan.on[i]} disabled={i === 0} data-active={i === active || undefined} onClick={() => flip(i)}>{words}</button>}
              </li>
            )
          })}
        </ol>
      </div>
    </>
  )
}
