import type { Metadata, Viewport } from 'next'
import { Fraunces, Inter } from 'next/font/google'
import { Suspense } from 'react'
import { Providers } from '@/components/providers'
import './globals.css'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

const fraunces = Fraunces({
  subsets: ['latin'],
  variable: '--font-fraunces',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Speakup — speak clearly in the room',
  description: 'A daily practice coach for professionals who talk with stakeholders across countries. Clarity, not accent erasure.',
  applicationName: 'Speakup',
  icons: {
    icon: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='10' fill='%23F4623A'/%3E%3Crect x='7' y='13' width='3.4' height='6' rx='1.7' fill='%23fff'/%3E%3Crect x='12.6' y='8' width='3.4' height='16' rx='1.7' fill='%23fff'/%3E%3Crect x='18.2' y='11' width='3.4' height='10' rx='1.7' fill='%23fff'/%3E%3C/svg%3E",
  },
}

export const viewport: Viewport = {
  themeColor: '#FBF6EE',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${fraunces.variable}`}>
      <body>
        <a href="#content" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-cream">Skip to content</a>
        <Suspense fallback={<div className="min-h-screen bg-cream" />}>
          <Providers>{children}</Providers>
        </Suspense>
      </body>
    </html>
  )
}
