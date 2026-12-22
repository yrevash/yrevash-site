import { SiteHeader, type Section } from '@/components/site-header'

/** The coloured block at the top of the About, Projects, Games, Skills and Contact pages, with the menu inside it. */
export function PageTop({ current, color, star, title, intro, children }: {
  current: Section
  color: 'yellow' | 'green' | 'orange' | 'mint' | 'blue'
  star: string
  title: string
  intro: string
  children?: React.ReactNode
}) {
  return (
    <div className={`p-top p-${color}`}>
      <i className="star p-star" style={{ background: star }} aria-hidden="true" />
      <SiteHeader current={current} />
      <div className="wrap p-head">
        <div>
          <h1>{title}</h1>
          <p className="p-intro">{intro}</p>
        </div>
        {children}
      </div>
    </div>
  )
}
