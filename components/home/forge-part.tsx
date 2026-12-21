import { site } from '@/lib/site'
import { ForgeBench } from './forge-bench'
import './interactive.css'

export function ForgePart() {
  return (
    <section id="forge" className="forge-mat" aria-labelledby="forge-h">
      <div className="forge wrap">
        <div className="forge-text">
          <h2 id="forge-h" className="h2">Forge-S1 builds <br />CAD parts</h2>
          <p className="lab-lead">
            A model I trained with 2.6 million parameters. It works in FreeCAD one command at a time, undoes its own mistakes and runs on a laptop CPU. Code, weights and data are open.
          </p>
          <a className="btn white" href={`${site.github}/forge`}>Code on GitHub</a>
        </div>
        <ForgeBench />
      </div>
    </section>
  )
}
