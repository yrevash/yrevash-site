import type { NextConfig } from 'next'

const config: NextConfig = {
  poweredByHeader: false,
  images: {
    formats: ['image/avif', 'image/webp'],
    // Covers of Instagram videos.
    remotePatterns: [
      { protocol: 'https', hostname: '**.cdninstagram.com' },
      { protocol: 'https', hostname: '**.fbcdn.net' },
    ],
  },
  // The home page is rebuilt on the server every hour and lists the posts, so it needs these files there.
  outputFileTracingIncludes: { '/': ['./content/*.md'] },
}

export default config
