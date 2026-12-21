'use client'

import { useEffect } from 'react'

const clamp = (v: number) => Math.min(1, Math.max(0, v))

/**
 * Feeds scroll and pointer positions to home.css as custom properties:
 *   [data-hero]  --mx, --my (pointer, -1 to 1) and --s (how far the hero has scrolled away)
 *   [data-p]     --p (0 as it enters the screen, 1 as it leaves)
 *   [data-in]    gets data-on once it is well inside the screen
 * Without it, or with reduced motion, the page is the same but still.
 */
export function HomeMotion() {
  useEffect(() => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)')
    let stop: (() => void) | undefined
    const apply = () => {
      stop?.()
      stop = still.matches ? undefined : start()
    }
    apply()
    still.addEventListener('change', apply)
    return () => {
      still.removeEventListener('change', apply)
      stop?.()
    }
  }, [])
  return null
}

function start() {
  const hero = document.querySelector<HTMLElement>('[data-hero]')
  const movers = [...document.querySelectorAll<HTMLElement>('[data-p]')]
  const entering = [...document.querySelectorAll<HTMLElement>('[data-in]')]
  const events = new AbortController()
  const { signal } = events
  let frame = 0
  let toX = 0, toY = 0, x = 0, y = 0

  const paint = () => {
    frame = 0
    const vh = window.innerHeight
    if (hero) {
      const box = hero.getBoundingClientRect()
      if (box.bottom > 0) {
        x += (toX - x) * 0.08
        y += (toY - y) * 0.08
        if (Math.abs(toX - x) + Math.abs(toY - y) < 0.002) { x = toX; y = toY } else request()
        hero.style.setProperty('--mx', x.toFixed(3))
        hero.style.setProperty('--my', y.toFixed(3))
        hero.style.setProperty('--s', clamp(-box.top / box.height).toFixed(3))
      }
    }
    for (const el of movers) {
      const box = el.getBoundingClientRect()
      if (box.bottom > -100 && box.top < vh + 100) el.style.setProperty('--p', clamp((vh - box.top) / (vh + box.height)).toFixed(3))
    }
  }
  const request = () => { frame ||= requestAnimationFrame(paint) }

  window.addEventListener('scroll', request, { passive: true, signal })
  window.addEventListener('resize', request, { signal })
  hero?.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return
    const box = hero.getBoundingClientRect()
    toX = ((e.clientX - box.left) / box.width) * 2 - 1
    toY = ((e.clientY - box.top) / box.height) * 2 - 1
    request()
  }, { signal })
  hero?.addEventListener('pointerleave', () => { toX = toY = 0; request() }, { signal })

  const seen = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue
      entry.target.setAttribute('data-on', '')
      seen.unobserve(entry.target)
    }
  }, { rootMargin: '0px 0px -22% 0px' })
  entering.forEach((el) => seen.observe(el))
  request()

  return () => {
    events.abort()
    seen.disconnect()
    cancelAnimationFrame(frame)
    for (const name of ['--mx', '--my', '--s']) hero?.style.removeProperty(name)
    movers.forEach((el) => el.style.removeProperty('--p'))
    entering.forEach((el) => el.removeAttribute('data-on'))
  }
}
