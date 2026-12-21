'use client'

import { useEffect, useRef, useState } from 'react'

/** Copies the <pre> that sits next to it. */
export function CopyButton() {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle')
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  const copy = async (button: HTMLButtonElement) => {
    const pre = button.parentElement?.querySelector('pre')
    if (!pre) return
    try {
      await navigator.clipboard.writeText(pre.textContent ?? '')
      setState('copied')
    } catch {
      // Clipboard blocked: select the code so the reader can copy it by hand.
      getSelection()?.selectAllChildren(pre)
      setState('failed')
    }
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setState('idle'), 2500)
  }

  return (
    <>
      <button type="button" className="code-copy" aria-label="Copy code" onClick={(e) => copy(e.currentTarget)}>
        {state === 'copied' ? 'Copied' : 'Copy'}
      </button>
      <span className="visually-hidden" role="status">
        {state === 'copied' ? 'Copied' : state === 'failed' ? 'Could not copy. The code is selected.' : ''}
      </span>
    </>
  )
}
