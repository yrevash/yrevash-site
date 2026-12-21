import Link from 'next/link'
import { Picture } from '@/components/picture'
import { formatDate, type Post } from '@/lib/post-types'

export function PostCard({ post, as: Heading = 'h3', showTopic = false, load = 'soon' }: { post: Post; as?: 'h2' | 'h3'; showTopic?: boolean; load?: 'now' | 'soon' | 'late' }) {
  return (
    <Link className="post" href={`/blog/${post.slug}`}>
      <div className="cover">
        <Picture src={post.cover} alt="" sizes="(max-width: 700px) 92vw, 640px" load={load} />
      </div>
      <Heading>{post.title}</Heading>
      <p>{post.description}</p>
      <p className="meta">{showTopic && `${post.topic}, `}{formatDate(post.date)}</p>
    </Link>
  )
}
