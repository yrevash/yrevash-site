import { createHmac, timingSafeEqual } from 'node:crypto'

/**
 * Keeps made-up scores out of the share pictures, the same way as app/boat/fair.ts.
 * When a game starts, the server hands out a signed start time. When it ends, the server checks that enough real time
 * has passed for the money and signs it. Only signed scores, like /rickshaw/480-3f9a0c71b2de, have a page and a picture.
 * The game runs in the player's browser, so this stops easy cheating, not someone who writes a program to do it.
 */
const secret = process.env.CRON_SECRET
const sign = (text: string, length: number) => createHmac('sha256', secret!).update(`rickshaw:${text}`).digest('hex').slice(0, length)
const same = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b))

/** The test driver made about 3 rupees a second. This leaves lots of room for someone very good. */
const RUPEES_PER_SECOND = 25
/** The start time reaches the server a little after the game begins. */
const SLOW_NETWORK = 8
const LONGEST_GAME = 6 * 3600

export const ready = Boolean(secret)

export function startGame(now = Date.now()) {
  return `${now}.${sign(`start:${now}`, 32)}`
}

/** The signed score for the address, or undefined when nobody could have made that much in this time. */
export function finishGame(start: string, score: number, now = Date.now()) {
  const [time, code] = start.split('.')
  if (!/^\d{13}$/.test(time) || !code || !same(code, sign(`start:${time}`, 32))) return
  const seconds = (now - Number(time)) / 1000
  if (seconds > LONGEST_GAME || score > (seconds + SLOW_NETWORK) * RUPEES_PER_SECOND) return
  return `${score}-${sign(`score:${score}`, 12)}`
}

/** Reads "480-3f9a0c71b2de" from the address and gives 480, or undefined if the server never signed it. */
export function readScore(value: string) {
  const [, score, code] = /^(0|[1-9]\d{0,4})-([0-9a-f]{12})$/.exec(value) ?? []
  if (!secret || !code || !same(code, sign(`score:${score}`, 12))) return
  return Number(score)
}
