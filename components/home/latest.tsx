import Link from 'next/link'
import { ReelCover } from '@/components/home/reel-cover'
import { PostCard } from '@/components/post-card'
import { homeCode } from '@/lib/projects'
import { posts } from '@/lib/posts'
import { formatDate } from '@/lib/post-types'
import { site } from '@/lib/site'
import { getLatestVideo } from '@/lib/instagram'

export async function Latest() {
  const video = await getLatestVideo()
  return (
    <section id="latest" className="latest wrap" aria-labelledby="latest-title">
      <h2 id="latest-title" className="h2">Latest</h2>
      <div className={video ? 'latest-cols with-video' : 'latest-cols'}>
        <div className="latest-col">
          <div className="latest-head">
            <h3>Articles</h3>
            <Link className="textlink" href="/blog">All articles</Link>
          </div>
          <div className="latest-articles">
            {posts.slice(0, 2).map((post) => <PostCard key={post.slug} post={post} />)}
          </div>
        </div>
        <div className="latest-col">
          <div className="latest-head">
            <h3>Code</h3>
            <Link className="textlink" href="/projects">All projects</Link>
          </div>
          <div className="latest-code">
            {homeCode.map((p) => (
              <Link key={p.id} className="codecard" href={`/projects#${p.id}`}>
                <h4>{p.headline}</h4>
                <p>{p.text}</p>
                <p className="codecard-tools">{p.tools.join(', ')}</p>
              </Link>
            ))}
          </div>
        </div>
        {video && (
          <div className="latest-col">
            <div className="latest-head">
              <h3>Videos</h3>
              <a className="textlink" href={site.instagram}>Instagram</a>
            </div>
            <a className="reel" href={video.href}>
              <ReelCover src={video.cover} />
              <span className="reel-title">{video.title}</span>
              <span className="reel-date">{formatDate(video.date)}</span>
            </a>
          </div>
        )}
      </div>
    </section>
  )
}
