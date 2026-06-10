import type { Metadata } from 'next'
import { Inter, Playfair_Display, JetBrains_Mono } from 'next/font/google'
import './globals.css'
import WorldMapBackground from '@/components/WorldMapBackground'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
  display: 'swap',
})

const mono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'GeoVest — Geopolitics to Growth',
  description:
    "India's First Geopolitical Intelligence Platform. GeoVest translates global events into market opportunities for every Indian investor.",
  keywords: ['geopolitics', 'Indian stocks', 'market analysis', 'fintech', 'NSE', 'BSE'],
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable} ${mono.variable}`}>
      <body>
        <WorldMapBackground />
        {/* relative + z-10 ensures all page content renders above the fixed z-0 map layer */}
        <div className="relative z-10">{children}</div>
      </body>
    </html>
  )
}
