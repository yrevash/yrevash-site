'use client'

import { useEffect, useRef, useState, useSyncExternalStore } from 'react'

const noSubscribe = () => () => {}

/**
 * A looping clip. It loads and plays only while on screen, and waits for a press when the reader prefers less motion.
 * It always starts silent. With `sound`, a second button starts it again from the beginning with the sound on.
 */
export function Clip({ src, poster, caption, width, height, sound = false }: {
  src: string
  poster: string
  caption: string
  width: number
  height: number
  sound?: boolean
}) {
  const video = useRef<HTMLVideoElement>(null)
  /** What the reader last asked for with the button. null means they have not touched it. */
  const choice = useRef<'play' | 'pause' | null>(null)
  const [playing, setPlaying] = useState(false)
  const [loud, setLoud] = useState(false)
  // Without JavaScript the browser's own controls stay on, so the clip can still be played.
  const hydrated = useSyncExternalStore(noSubscribe, () => true, () => false)

  useEffect(() => {
    const el = video.current
    if (!el) return
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    let visible = false
    const update = () => {
      const wanted = choice.current ? choice.current === 'play' : !reduced.matches
      if (visible && wanted) el.play().catch(() => {})
      else el.pause()
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      update()
    }, { threshold: 0.35 })
    observer.observe(el)
    reduced.addEventListener('change', update)
    return () => {
      observer.disconnect()
      reduced.removeEventListener('change', update)
    }
  }, [])

  const toggle = () => {
    const el = video.current
    if (!el) return
    choice.current = el.paused ? 'play' : 'pause'
    if (el.paused) el.play().catch(() => {})
    else el.pause()
  }

  const toggleSound = () => {
    const el = video.current
    if (!el) return
    el.muted = loud
    setLoud(!loud)
    if (loud) return
    el.currentTime = 0
    choice.current = 'play'
    el.play().catch(() => {})
  }

  return (
    <div className="clip">
      <video
        ref={video}
        src={src}
        poster={poster}
        width={width}
        height={height}
        style={{ aspectRatio: `${width} / ${height}` }}
        aria-label={caption}
        controls={!hydrated}
        muted
        loop
        playsInline
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      {hydrated && (
        <div className="clip-buttons">
          <button type="button" onClick={toggle}>
            <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" fill="currentColor">
              <path d={playing ? 'M3 2h4v12H3zM9 2h4v12H9z' : 'M3 1.5v13l11-6.5z'} />
            </svg>
            {playing ? 'Pause' : 'Play'}
            <span className="visually-hidden"> clip</span>
          </button>
          {sound && <button type="button" onClick={toggleSound}>{loud ? 'Sound off' : 'Play with sound'}</button>}
        </div>
      )}
    </div>
  )
}
