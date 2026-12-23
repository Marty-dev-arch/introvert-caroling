import type { Metadata, Viewport } from 'next'
import Script from 'next/script'
import Link from 'next/link'
import { Bagel_Fat_One, Marcellus, Nunito } from 'next/font/google'
import { Logo } from '@/components/Logo'
import { ClickFireworks } from '@/components/ClickFireworks'
import { SiteFooter } from '@/components/SiteFooter'
import { Snowfall } from '@/components/Snowfall'
import { ThemeSwitcher } from '@/components/ThemeSwitcher'
import { ADSENSE_CLIENT, SITE_NAME, siteUrl } from '@/lib/site'
import {
  OG_IMAGE,
  SITE_DESCRIPTION,
  SITE_KEYWORDS,
  SITE_TITLE,
} from '@/lib/seo'
import { ENTRANCE_INIT_SCRIPT } from '@/lib/entrance'
import { DEFAULT_THEME, THEME_INIT_SCRIPT, getTheme } from '@/lib/themes'
import './globals.css'
import { Analytics } from '@vercel/analytics/next'

const bagel = Bagel_Fat_One({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-bagel',
})

const nunito = Nunito({
  subsets: ['latin'],
  variable: '--font-nunito',
})

const marcellus = Marcellus({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-realm',
})

export const metadata: Metadata = {
  metadataBase: siteUrl(),
  title: { default: SITE_TITLE, template: `%s | ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: SITE_KEYWORDS,
  category: 'entertainment',
  creator: SITE_NAME,
  publisher: SITE_NAME,
  formatDetection: { telephone: false, address: false, email: false },
  appleWebApp: { title: SITE_NAME, capable: true, statusBarStyle: 'default' },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
  // Pages set their own canonical URL; a canonical here would point every page at the home page.
  openGraph: {
    type: 'website',
    siteName: SITE_NAME,
    locale: 'en_PH',
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [OG_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [OG_IMAGE.url],
  },
  // Lets AdSense verify the site during review, before any ad slot exists.
  ...(ADSENSE_CLIENT
    ? { other: { 'google-adsense-account': ADSENSE_CLIENT } }
    : {}),
}

export const viewport: Viewport = {
  themeColor: getTheme(DEFAULT_THEME).paper,
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang="en"
      data-theme={DEFAULT_THEME}
      suppressHydrationWarning
      className={`${bagel.variable} ${nunito.variable} ${marcellus.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: ENTRANCE_INIT_SCRIPT }} />
      </head>
      <body className="flex min-h-full flex-col overflow-x-hidden">
        <Snowfall />
        <ClickFireworks />

        <header className="site-header relative z-20 flex w-full items-center justify-between">
          <Logo />
          <Link className="wall-link" href="/wish-wall">Wish Wall</Link>
          <ThemeSwitcher />
        </header>

        <div className="relative z-10 flex flex-1 flex-col">
          {children}
          <Analytics />
        </div>

        <SiteFooter />

        {ADSENSE_CLIENT ? (
          <Script
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`}
            crossOrigin="anonymous"
            strategy="afterInteractive"
          />
        ) : null}
      </body>
    </html>
  )
}
