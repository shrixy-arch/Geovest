'use client'

import Link from 'next/link'
import { useState } from 'react'
import MacroMarketOverview from '@/components/MacroMarketOverview'

// ─── Navbar ───────────────────────────────────────────────────────────────────

function MarketsNav() {
  const [open, setOpen] = useState(false)

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-dark-bg/95 backdrop-blur-md border-b border-dark-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 group flex-shrink-0">
            <div className="w-8 h-8 bg-gold rounded-lg flex items-center justify-center text-dark-bg font-bold text-sm font-serif">
              G
            </div>
            <span className="font-serif text-xl font-bold text-white group-hover:text-gold transition-colors">
              GeoVest
            </span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-6">
            <Link href="/dashboard" className="text-sm font-medium text-gray-400 hover:text-white transition-colors">
              GeoFeed
            </Link>
            <Link href="/scanner" className="text-sm font-medium text-gray-400 hover:text-white transition-colors">
              Scanner
            </Link>
            {/* Markets is the active page */}
            <Link href="/markets" className="text-sm font-medium text-white border-b border-gold pb-0.5">
              Markets
            </Link>
            <Link href="#" className="text-sm font-medium text-gray-400 hover:text-white transition-colors">
              Watchlist
            </Link>
            <Link href="#" className="text-sm font-medium text-gray-400 hover:text-white transition-colors">
              Alerts
            </Link>
          </nav>

          {/* Right actions */}
          <div className="hidden md:flex items-center gap-3">
            <Link
              href="/admin"
              className="flex items-center gap-1.5 border border-gold/50 text-gold text-sm font-bold px-4 py-1.5 rounded-lg hover:bg-gold/10 transition-colors"
            >
              <span className="text-base leading-none">+</span>
              <span>New Brief</span>
            </Link>
            <div className="w-8 h-8 rounded-full bg-dark-elevated border border-dark-border flex items-center justify-center text-gray-500 text-xs font-bold">
              U
            </div>
          </div>

          {/* Mobile hamburger */}
          <button
            className="md:hidden flex flex-col gap-1.5 p-1"
            onClick={() => setOpen(!open)}
            aria-label="Menu"
          >
            <span className={`block w-6 h-0.5 bg-gold transition-all duration-200 ${open ? 'rotate-45 translate-y-2' : ''}`} />
            <span className={`block w-6 h-0.5 bg-gold transition-all duration-200 ${open ? 'opacity-0' : ''}`} />
            <span className={`block w-6 h-0.5 bg-gold transition-all duration-200 ${open ? '-rotate-45 -translate-y-2' : ''}`} />
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden bg-dark-card border-t border-dark-border px-4 py-5 flex flex-col gap-4">
          <Link href="/dashboard" onClick={() => setOpen(false)} className="text-sm font-medium text-gray-300 hover:text-gold transition-colors">
            GeoFeed
          </Link>
          <Link href="/scanner" onClick={() => setOpen(false)} className="text-sm font-medium text-gray-300 hover:text-gold transition-colors">
            Scanner
          </Link>
          <Link href="/markets" onClick={() => setOpen(false)} className="text-sm font-bold text-gold">
            Markets
          </Link>
          <Link
            href="/admin"
            onClick={() => setOpen(false)}
            className="text-sm font-bold text-gold border border-gold/40 px-4 py-2.5 rounded-lg text-center hover:bg-gold/10 transition-colors"
          >
            + New Brief
          </Link>
        </div>
      )}
    </header>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function MarketsPage() {
  return (
    <div className="min-h-screen text-white">
      <MarketsNav />

      <main className="pt-16">
        {/* Page hero — matches Scanner's style */}
        <div className="border-b border-dark-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
            <p className="text-gold text-xs font-bold tracking-widest uppercase mb-3">
              GeoVest Intelligence
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-3">
              Macro Market Overview
            </h1>
            <p className="text-gray-400 text-base sm:text-lg max-w-xl">
              Major indices across global markets — India, US, Japan, UK, and key commodities.
            </p>
          </div>
        </div>

        {/* Market data */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <MacroMarketOverview />
        </div>
      </main>
    </div>
  )
}
