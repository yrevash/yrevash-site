import Image from 'next/image'
import Link from 'next/link'
import { formatDate, type Post } from '@/lib/post-types'

export function PostCard({ post, as: Heading = 'h3', showTopic = false, eager = false }: { post: Post; as?: 'h2' | 'h3'; showTopic?: boolean; eager?: boolean }) {
  return (
    <Link className="post" href={`/blog/${post.slug}`}>
      <div className="cover">
        <Image src={post.cover} alt="" width={1600} height={640} sizes="(max-width: 1080px) 100vw, 640px" loading={eager ? 'eager' : 'lazy'} />
      </div>
      <Heading>{post.title}</Heading>
      <p>{post.description}</p>
      <p className="meta">{showTopic && `${post.topic}, `}{formatDate(post.date)}</p>
    </Link>
  )
}
