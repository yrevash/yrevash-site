import { notFound } from 'next/navigation'
import { getPost, posts } from '@/lib/posts'
import { color, contentType, Disc, ogImage, size, Star, TitleCard } from '../_og/og'

export { contentType, size }
export const alt = 'Title card of a post by Yash Tiwari'
export const generateStaticParams = () => posts.map(({ slug }) => ({ slug }))

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const post = getPost((await params).slug)
  if (!post) notFound()
  return ogImage(color.blue, '#fff', (
    <>
      <Disc x={800} y={352} d={520} fill={color.orange} />
      <Star x={700} y={488} d={210} fill={color.pink} />
      <TitleCard title={post.title.split(/ (?=Clearly )/)} titleSize={116} line={post.description} />
    </>
  ))
}
