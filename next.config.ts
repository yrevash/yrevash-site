import type { NextConfig } from 'next'

const config: NextConfig = {
  poweredByHeader: false,
  // The styles are small, so they travel inside the page and nothing has to load before it can show.
  experimental: { inlineCss: true },
  images: {
    formats: ['image/avif', 'image/webp'],
    // Covers of Instagram videos.
    remotePatterns: [
      { protocol: 'https', hostname: '**.cdninstagram.com' },
      { protocol: 'https', hostname: '**.fbcdn.net' },
    ],
  },
  async headers() {
    return [
      // The name changes when the picture changes, so a browser can keep it for a year.
      { source: '/img/:file', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
      { source: '/boat/:file(game-.+\\.js)', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
      { source: '/rickshaw/:file(game-.+\\.js)', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
      { source: '/without-ticket/:file(.+\\.(?:js|css|jpg))', headers: [{ key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=2592000' }] },
      { source: '/without-ticket/:version(v\\d+)/:file*', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
      // Clips in articles and their first frames.
      { source: '/blog/:slug/:file(.+\\.(?:mp4|webp))', headers: [{ key: 'Cache-Control', value: 'public, max-age=604800, stale-while-revalidate=2592000' }] },
    ]
  },
  // The home page is rebuilt on the server every hour and lists the posts, so it needs these files there.
  outputFileTracingIncludes: { '/': ['./content/*.md'] },
}

export default config
