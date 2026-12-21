import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import { Analytics } from '@vercel/analytics/next'
import { site } from '@/lib/site'
import './globals.css'

/** Archivo, cut down to what the styles use so it arrives fast: weights 400 to 700, widths 100% to 112%, Latin letters. */
const archivo = localFont({
  src: './fonts/archivo.woff2',
  weight: '400 700',
  declarations: [{ prop: 'font-stretch', value: '100% 112%' }],
  variable: '--font-archivo',
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.title, template: '%s | Yash Tiwari' },
  description: site.description,
  authors: [{ name: site.name, url: site.url }],
  creator: site.name,
  // Lets search results and AI answers show a full quote and a large picture.
  robots: { index: true, follow: true, 'max-snippet': -1, 'max-image-preview': 'large', 'max-video-preview': -1 },
  openGraph: { type: 'website', siteName: site.name, locale: 'en_GB' },
  twitter: { card: 'summary_large_image', site: '@yrevash', creator: '@yrevash' },
}

export const viewport: Viewport = { themeColor: '#1f4fe0' }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={archivo.variable} data-scroll-behavior="smooth">
      <body>
        <a className="skip" href="#main">Skip to content</a>
        {children}
        <Analytics />
      </body>
    </html>
  )
}
