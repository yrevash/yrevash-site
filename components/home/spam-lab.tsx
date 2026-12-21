'use client'

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { SpamChart, type Score } from './spam-chart'
import { badGuess, countRight, firstMessages, type Kind } from './spam-model'

const start = firstMessages()
const startScore: Score = { right: countRight(badGuess(), start), total: start.length }
const say = (s: Score) => `${s.right} of ${s.total} messages sorted right`
const arrows: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }

/** The chart and its controls. The words around them come from the server as `intro` and `outro`. */
export function SpamLab({ intro, outro }: { intro: ReactNode; outro: ReactNode }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const chart = useRef<SpamChart | null>(null)
  const [score, setScore] = useState(startScore)
  const [kind, setKind] = useState<Kind>('spam')
  // Read out only after the visitor does something, and only once the line has stopped moving.
  const [status, setStatus] = useState('')

  useEffect(() => {
    if (!canvas.current) return
    const c = new SpamChart(canvas.current, {
      onScore: (s) => setScore((old) => (old.right === s.right && old.total === s.total ? old : s)),
      onSettled: (s) => setStatus(say(s)),
    })
    chart.current = c
    return () => { c.destroy(); chart.current = null }
  }, [])

  const pick = (k: Kind) => { setKind(k); chart.current?.setKind(k) }

  const onKeyDown = (e: KeyboardEvent) => {
    const c = chart.current
    if (!c || e.altKey || e.ctrlKey || e.metaKey) return
    const move = arrows[e.key]
    if (move) {
      e.preventDefault()
      const m = c.moveMarker(...move)
      setStatus(`Links ${m.links} of 10, pushy words ${m.pushy} of 10, on the ${m.spam ? 'spam' : 'inbox'} side`)
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      if (e.repeat) return
      setStatus('')
      c.showMarker(true)
      c.addAtMarker()
    }
  }

  return (
    <div className="teach">
      <div className="teach-text">
        {intro}
        <p className="teach-score">{say(score)}</p>
        <p className="teach-tap" id="teach-tap">Tap the chart to add your own message</p>
        <div className="teach-buttons" role="group" aria-labelledby="teach-tap">
          <button className="btn" type="button" aria-pressed={kind === 'spam'} onClick={() => pick('spam')}>Add spam</button>
          <button className="btn" type="button" aria-pressed={kind === 'mail'} onClick={() => pick('mail')}>Add normal mail</button>
          <button className="btn teach-again" type="button" onClick={() => { setStatus(''); chart.current?.restart() }}>Start again</button>
        </div>
        {outro}
        <p className="sr-only" role="status">{status}</p>
      </div>
      <div className="teach-plot">
        <canvas
          ref={canvas}
          tabIndex={0}
          role="application"
          aria-label="A chart of messages. More links to the right, more pushy words going up. A line splits inbox from spam."
          aria-describedby="teach-keys"
          onClick={(e) => { setStatus(''); chart.current?.addAtPoint(e.clientX, e.clientY) }}
          onKeyDown={onKeyDown}
          onFocus={(e) => { if (e.currentTarget.matches(':focus-visible')) chart.current?.showMarker(true) }}
          onBlur={() => chart.current?.showMarker(false)}
        />
        <p className="teach-keys" id="teach-keys">Arrow keys move the marker. Enter or Space adds a message there.</p>
      </div>
    </div>
  )
}
