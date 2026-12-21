/** A real two-clue spam filter (logistic regression), trained on toy messages. */
export type Kind = 'spam' | 'mail'
export type Message = { links: number; pushy: number; spam: 0 | 1 }
export type Weights = [links: number, pushy: number, bias: number]

/** How many looks at the messages a fresh filter gets, and how many after a new message. */
export const FULL_TRAINING = 1500
export const EXTRA_TRAINING = 900

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))

/** Same 40 messages every time, so the server and the browser agree. */
export function firstMessages(): Message[] {
  let seed = 7
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const spread = () => (random() + random() + random()) / 1.5 - 1
  return Array.from({ length: 40 }, (_, i) => {
    const spam = (i % 2) as 0 | 1
    return {
      links: clamp((spam ? 6.6 : 2.9) + spread() * 2.6, 0.4, 9.6),
      pushy: clamp((spam ? 6.3 : 3.1) + spread() * 2.6, 0.6, 9.4),
      spam,
    }
  })
}

export const badGuess = (): Weights => [-0.25, 0.75, -1.1]

/** Above zero means the filter says spam. */
export const guess = (w: Weights, links: number, pushy: number) => w[0] * (links - 5) + w[1] * (pushy - 5) + w[2]

export const isRight = (w: Weights, m: Message) => guess(w, m.links, m.pushy) > 0 === (m.spam === 1)

export const countRight = (w: Weights, messages: Message[]) => messages.filter((m) => isRight(w, m)).length

/** One look at every message, then one small move of the line. Changes `w` in place. */
export function train(w: Weights, messages: Message[]) {
  let links = 0
  let pushy = 0
  let bias = 0
  for (const m of messages) {
    const error = 1 / (1 + Math.exp(-guess(w, m.links, m.pushy))) - m.spam
    links += error * (m.links - 5)
    pushy += error * (m.pushy - 5)
    bias += error
  }
  w[0] -= (0.012 * links) / messages.length
  w[1] -= (0.012 * pushy) / messages.length
  w[2] -= (0.06 * bias) / messages.length
}
