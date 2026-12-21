import Link from 'next/link'
import { SpamLab } from './spam-lab'
import './interactive.css'

export function SpamFilter() {
  return (
    <section id="teach" className="teach-section on-pink" aria-labelledby="teach-h">
      <SpamLab
        intro={
          <>
            <h2 id="teach-h" className="h2">Teach a <br />spam filter</h2>
            <p className="lab-lead teach-lead">
              Circles are normal mail and triangles are spam. The filter starts with a bad guess, then moves its line a little after every look at the messages.
            </p>
          </>
        }
        outro={
          <p className="teach-note">
            The messages are toy ones, but the learning is real and runs on this page.{' '}
            <Link href="/blog/machine-learning-clearly-explained">Read how it works</Link>
          </p>
        }
      />
    </section>
  )
}
