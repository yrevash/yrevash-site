'use client'

import { useState } from 'react'
import { PostCard } from '@/components/post-card'
import { topics, upcoming, type Post, type Topic } from '@/lib/post-types'

type Choice = Topic | 'All posts'
const choices: Choice[] = ['All posts', ...topics]

/** The top block, the topic filter and both lists. Everything is in the server HTML; the filter only hides. */
export function WritingIndex({ posts, children }: { posts: Post[]; children: React.ReactNode }) {
  const [picked, setPicked] = useState<Choice | null>(null)
  const matches = ({ topic }: { topic: Topic }) => !picked || picked === 'All posts' || topic === picked
  const ready = posts.filter(matches)
  const soon = upcoming.filter(matches)

  return (
    <>
      <section className="w-hero">
        <i className="star w-star" aria-hidden="true" />
        <div className="wrap">
          {children}
          <noscript><style>{'.w-filter { display: none !important }'}</style></noscript>
          <div className="w-filter" role="group" aria-label="Filter posts by topic">
            {choices.map((name) => (
              <button key={name} type="button" aria-pressed={(picked ?? 'All posts') === name} onClick={() => setPicked(name)}>
                {name}
              </button>
            ))}
          </div>
          <p className="visually-hidden" role="status">
            {picked && `${picked}: ${ready.length} published, ${soon.length} coming up`}
          </p>
        </div>
      </section>
      <div className="wrap w-lists">
        {ready.length > 0 && (
          <div className="w-cards">
            {ready.map((post, i) => <PostCard key={post.slug} post={post} as="h2" showTopic load={i ? 'soon' : 'now'} />)}
          </div>
        )}
        {soon.length > 0 && (
          <section className="w-soon on-yellow" aria-labelledby="soon">
            <h2 id="soon">Coming up</h2>
            <ul>
              {soon.map((post) => (
                <li key={post.title}>
                  <div>
                    <h3>{post.title}</h3>
                    <p>{post.description}</p>
                  </div>
                  <p className="w-soon-topic">{post.topic}</p>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </>
  )
}
