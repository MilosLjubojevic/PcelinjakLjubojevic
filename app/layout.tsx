import type { Metadata, Viewport } from 'next'
import { Suspense } from 'react'
import { Fraunces, Instrument_Sans, Caveat } from 'next/font/google'
import Script from 'next/script'
import { CartProvider } from '@/lib/cart-context'
import { BASE_URL } from '@/lib/constants'
import { ogDefaults } from '@/lib/seo'
import { getShippingConfig } from '@/lib/supabase/public'
import { Toaster } from '@/components/ui/sonner'
import { AnalyticsTracker } from '@/components/analytics-tracker'
import './globals.css'

// Warm serif for headings, clean sans for body, handwritten for small brand touches.
// latin-ext is required for č, ć, đ, š, ž.
const display = Fraunces({
  subsets: ["latin", "latin-ext"],
  variable: "--font-display",
  axes: ["SOFT", "WONK", "opsz"],
  display: "swap",
})
const body = Instrument_Sans({
  subsets: ["latin", "latin-ext"],
  variable: "--font-body",
  display: "swap",
})
const hand = Caveat({
  subsets: ["latin", "latin-ext"],
  weight: ["500"],
  variable: "--font-hand-family",
  display: "swap",
})

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  title: {
    default: 'Domaći med Bijeljina — Pčelinjak Ljubojević, Donji Brodac',
    template: '%s | Pčelinjak Ljubojević',
  },
  description: 'Porodični pčelinjak iz Donjeg Broca kod Bijeljine. Domaći med iz Semberije, polen i propolis uz dostavu po BiH i plaćanje pouzećem. Matice i rojevi.',
  applicationName: 'Pčelinjak Ljubojević',
  icons: {
    icon: [
      { url: '/icon-16x16.png', sizes: '16x16', type: 'image/png' },
      { url: '/icon-32x32.png', sizes: '32x32', type: 'image/png' },
      { url: '/icon-192x192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icon-512x512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: '/apple-icon.png',
  },
  openGraph: ogDefaults,
  twitter: {
    card: 'summary_large_image',
  },
}

export const viewport: Viewport = {
  themeColor: '#f7f1e6',
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const shippingConfig = await getShippingConfig()
  return (
    <html lang="sr-Latn" className={`${display.variable} ${body.variable} ${hand.variable}`} suppressHydrationWarning>
      <body className="font-sans antialiased" suppressHydrationWarning>
        <Script src="https://www.googletagmanager.com/gtag/js?id=AW-964-424-1033" strategy="afterInteractive" />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-78VRSJ9TF9');
            gtag('config', 'AW-964-424-1033');
          `}
        </Script>
        <Suspense>
          <AnalyticsTracker />
        </Suspense>
        <CartProvider shippingConfig={shippingConfig}>
          {children}
        </CartProvider>
        <Toaster />
      </body>
    </html>
  )
}
