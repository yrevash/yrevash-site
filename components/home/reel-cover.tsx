'use client'

import Image from 'next/image'
import { useState } from 'react'

/** Instagram's picture links stop working after a while. Then only the play mark is left. */
export function ReelCover({ src }: { src: string }) {
  const [gone, setGone] = useState(false)
  return (
    <span className="reel-cover">
      {!gone && <Image src={src} alt="" fill sizes="(max-width: 640px) 100vw, 360px" onError={() => setGone(true)} />}
      <i aria-hidden="true" />
    </span>
  )
}
