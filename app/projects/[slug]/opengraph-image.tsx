import { notFound } from 'next/navigation'
import { getProjectPage, projectPages } from '@/lib/project-pages'
import { openCode } from '@/lib/projects'
import { color, contentType, ogImage, size, Star, TitleCard } from '../../blog/_og/og'

export { contentType, size }
export const alt = 'Title card of a project by Yash Tiwari'
export const generateStaticParams = () => projectPages.map(({ id }) => ({ slug: id }))

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const project = getProjectPage(slug) && openCode.find((p) => p.id === slug)
  if (!project) notFound()
  return ogImage(color.green, '#fff', (
    <>
      <Star x={760} y={150} d={560} fill={color.pink} />
      <TitleCard title={[project.name]} titleSize={150} line={project.headline} />
    </>
  ))
}
