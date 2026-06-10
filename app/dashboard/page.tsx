'use client'

import Link from 'next/link'
import { useState, useEffect } from 'react'
import MacroMarketOverview from '@/components/MacroMarketOverview'
import {
  getAllBriefs,
  getAllBriefsFromSupabase,
  deleteBriefFromStorage,
  deleteBriefFromSupabase,
  timeAgo,
  type SavedBrief,
} from '@/lib/briefs'

// ─── Types ────────────────────────────────────────────────────────────────────

type Stock = { symbol: string; dir: 'up' | 'down' }

type Brief = {
  id: string
  event: string
  type: string
  score: number
  bearish: string[]
  bullish: string[]
  stocks: Stock[]
  analystNote: string
  confidence: number
  timeAgo: string
  impactChain: string[]
}

// ─── Sample data (shown when localStorage is empty) ───────────────────────────

const SAMPLE_BRIEFS: Brief[] = [
  {
    id: 'sample-1',
    event: 'Iran threatens Hormuz closure — May 2025',
    type: 'Middle East Conflict',
    score: 82,
    bearish: ['Aviation', 'Paints', 'OMCs'],
    bullish: ['Upstream Oil', 'Defense'],
    stocks: [
      { symbol: 'HPCL', dir: 'down' },
      { symbol: 'BPCL', dir: 'down' },
      { symbol: 'HAL', dir: 'up' },
      { symbol: 'BEL', dir: 'up' },
    ],
    analystNote:
      'Rising crude above $90 pressures OMC margins. Defence PSUs may see renewed interest.',
    confidence: 74,
    timeAgo: '2 hours ago',
    impactChain: [
      'Hormuz threatened',
      'Crude spikes $15',
      'India import bill rises',
      'OMC margins compressed',
      'HPCL BPCL bearish',
    ],
  },
  {
    id: 'sample-2',
    event: 'Fed holds rates — signals 2 cuts in 2025',
    type: 'US Fed Action',
    score: 61,
    bearish: ['NBFCs', 'Real Estate'],
    bullish: ['Banks', 'Consumption', 'Midcaps'],
    stocks: [
      { symbol: 'HDFC Bank', dir: 'up' },
      { symbol: 'Bajaj Finance', dir: 'up' },
      { symbol: 'Macrotech', dir: 'down' },
    ],
    analystNote:
      'Liquidity tailwind for Indian markets. FII flows likely to improve in coming weeks.',
    confidence: 68,
    timeAgo: '1 day ago',
    impactChain: [
      'Fed signals 2 cuts',
      'Dollar weakens vs INR',
      'FII flows improve',
      'Indian market liquidity rises',
      'Banks & midcaps rally',
    ],
  },
  {
    id: 'sample-3',
    event: 'China Taiwan military drills escalate',
    type: 'China-Taiwan Conflict',
    score: 74,
    bearish: ['Electronics', 'Auto ancillaries'],
    bullish: ['Defence', 'EMS manufacturing'],
    stocks: [
      { symbol: 'Dixon', dir: 'up' },
      { symbol: 'Kaynes', dir: 'up' },
      { symbol: 'BEL', dir: 'up' },
      { symbol: 'IndiGo', dir: 'down' },
    ],
    analystNote:
      'Supply chain disruption risk rises. India EMS players may benefit from accelerated China+1 sourcing.',
    confidence: 71,
    timeAgo: '3 days ago',
    impactChain: [
      'Taiwan strait tensions',
      'Supply chain uncertainty',
      'China exports disrupted',
      'India EMS demand rises',
      'Dixon Kaynes rally',
    ],
  },
]

const RISK_CALENDAR = [
  { label: 'Fed minutes release', date: 'May 22', urgent: true },
  { label: 'OPEC meeting', date: 'Jun 1', urgent: false },
  { label: 'India CPI data', date: 'Jun 12', urgent: false },
]

// ─── Helpers ──────────────────────────────────────────────────────────────────

function mapSavedBrief(saved: SavedBrief): Brief {
  return {
    id: saved.id,
    event: saved.eventTitle,
    type: saved.eventType,
    score: Math.round(saved.scores.geoScore),
    bearish: saved.bearishSectors,
    bullish: saved.bullishSectors,
    stocks: saved.stocks.map((s) => ({ symbol: s.symbol, dir: s.direction })),
    analystNote: saved.analystNote,
    confidence: Math.round(saved.scores.confidScore),
    timeAgo: timeAgo(saved.createdAt),
    impactChain: saved.impactChain,
  }
}

function scoreStyle(score: number) {
  if (score > 70)
    return {
      text: 'text-red-400',
      glow: 'text-glow-red',
      border: 'border-red-500/40',
      bg: 'bg-red-500/10',
      bar: 'bg-gradient-to-r from-red-600 to-red-400',
      leftBorder: 'border-l-red-500',
      label: score >= 80 ? 'CRITICAL' : 'HIGH IMPACT',
    }
  if (score >= 40)
    return {
      text: 'text-gold',
      glow: 'text-glow-gold',
      border: 'border-gold/40',
      bg: 'bg-gold/10',
      bar: 'bg-gradient-to-r from-gold-dark via-gold to-gold-light',
      leftBorder: 'border-l-gold',
      label: 'MODERATE',
    }
  return {
    text: 'text-emerald-400',
    glow: 'text-glow-emerald',
    border: 'border-emerald-500/40',
    bg: 'bg-emerald-500/10',
    bar: 'bg-gradient-to-r from-emerald-600 to-emerald-400',
    leftBorder: 'border-l-emerald-500',
    label: 'LOW',
  }
}

// ─── Score Gauge (presentational) ─────────────────────────────────────────────
// A radial ring filled to the score, colored by severity via currentColor.
// The ring IS the "/100" — no caption needed.

function ScoreGauge({
  score,
  label,
  colorClass,
  glowClass,
}: {
  score: number
  label: string
  colorClass: string
  glowClass: string
}) {
  const R = 30
  const C = 2 * Math.PI * R
  return (
    <div className={`flex-shrink-0 flex flex-col items-center gap-1.5 ${colorClass}`}>
      <div className="relative w-[72px] h-[72px]">
        <svg viewBox="0 0 72 72" className="w-full h-full -rotate-90">
          <circle cx="36" cy="36" r={R} fill="none" stroke="rgb(var(--elevated-rgb))" strokeWidth="5" />
          <circle
            cx="36"
            cy="36"
            r={R}
            fill="none"
            stroke="currentColor"
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray={`${(score / 100) * C} ${C}`}
            className="drop-shadow-[0_0_6px_currentColor]"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className={`font-serif text-2xl font-bold leading-none ${glowClass}`}>{score}</span>
        </div>
      </div>
      <span className="font-mono text-[8px] font-bold tracking-[0.18em] uppercase">{label}</span>
    </div>
  )
}

// ─── Dashboard Navbar ─────────────────────────────────────────────────────────

function DashboardNavbar() {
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
            <Link href="/dashboard" className="nav-link nav-link-active">
              GeoFeed
            </Link>
            <Link href="/scanner" className="nav-link">
              Scanner
            </Link>
            <Link href="/markets" className="nav-link">
              Markets
            </Link>
            <Link href="#" className="nav-link">
              Watchlist
            </Link>
            <Link href="#" className="nav-link">
              Alerts
            </Link>
          </nav>

          {/* Right actions */}
          <div className="hidden md:flex items-center gap-3">
            <Link
              href="/admin"
              className="btn-ghost-gold px-4 py-1.5"
            >
              <span className="text-base leading-none">+</span>
              <span>New Brief</span>
            </Link>
            <div className="w-8 h-8 rounded-full bg-dark-elevated border border-dark-border flex items-center justify-center text-gray-500 text-xs font-bold">
              U
            </div>
          </div>

          {/* Mobile toggle */}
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
          <Link href="/dashboard" onClick={() => setOpen(false)} className="text-sm font-medium text-gold">
            GeoFeed
          </Link>
          <Link href="/scanner" onClick={() => setOpen(false)} className="text-sm font-medium text-gray-300 hover:text-gold transition-colors">
            Scanner
          </Link>
          <Link href="/markets" onClick={() => setOpen(false)} className="text-sm font-medium text-gray-300 hover:text-gold transition-colors">
            Markets
          </Link>
          <Link href="#" onClick={() => setOpen(false)} className="text-sm font-medium text-gray-300 hover:text-gold transition-colors">
            Watchlist
          </Link>
          <Link
            href="/admin"
            onClick={() => setOpen(false)}
            className="btn-ghost-gold w-full px-4 py-2.5"
          >
            + New Brief
          </Link>
        </div>
      )}
    </header>
  )
}

// ─── Brief Card ───────────────────────────────────────────────────────────────

function BriefCard({
  brief,
  expanded,
  onToggle,
  onDelete,
}: {
  brief: Brief
  expanded: boolean
  onToggle: () => void
  onDelete?: () => void
}) {
  const s = scoreStyle(brief.score)

  return (
    <article
      className={`card border-l-[3px] ${s.leftBorder} overflow-hidden hover:shadow-glow-gold`}
    >
      <div className="p-5">
        {/* Row 1: type + time + score */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-2 flex-wrap min-w-0">
            <span className="font-mono text-[10px] font-bold tracking-widest uppercase text-gray-500 bg-dark-elevated border border-dark-border rounded px-2 py-0.5 whitespace-nowrap">
              {brief.type}
            </span>
            <span className="font-mono text-gray-600 text-[10px] tracking-wide whitespace-nowrap">{brief.timeAgo}</span>
          </div>

          {/* GeoScore gauge */}
          <ScoreGauge score={brief.score} label={s.label} colorClass={s.text} glowClass={s.glow} />
        </div>

        {/* Event title */}
        <h2 className="text-white font-semibold text-[15px] leading-snug mb-3">{brief.event}</h2>

        {/* Sectors row */}
        <div className="flex flex-wrap items-center gap-1.5 mb-3">
          <span className="text-gray-600 text-[10px] font-bold uppercase tracking-wider mr-0.5">Bearish</span>
          {brief.bearish.map((sec) => (
            <span
              key={sec}
              className="text-[11px] bg-red-500/10 border border-red-500/20 text-red-400 rounded px-1.5 py-0.5"
            >
              ↓ {sec}
            </span>
          ))}
          <span className="text-dark-border mx-1">|</span>
          <span className="text-gray-600 text-[10px] font-bold uppercase tracking-wider mr-0.5">Bullish</span>
          {brief.bullish.map((sec) => (
            <span
              key={sec}
              className="text-[11px] bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded px-1.5 py-0.5"
            >
              ↑ {sec}
            </span>
          ))}
        </div>

        {/* Stock chips */}
        <div className="flex flex-wrap gap-1.5 mb-4">
          {brief.stocks.map((st) => (
            <div
              key={st.symbol}
              className={`flex items-center gap-1 rounded px-2 py-1 font-mono text-[10px] font-bold border ${
                st.dir === 'up'
                  ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                  : 'bg-red-500/10 border-red-500/20 text-red-400'
              }`}
            >
              {st.dir === 'up' ? '▲' : '▼'} {st.symbol}
            </div>
          ))}
        </div>

        {/* Analyst note */}
        <div className="border-l-2 border-gold/50 bg-gradient-to-r from-gold/[0.06] to-transparent rounded-r-lg pl-4 pr-3 py-3 mb-4">
          <p className="font-mono text-gold text-[9px] font-bold tracking-[0.2em] uppercase mb-1.5">
            Analyst Note
          </p>
          <p className="font-serif italic text-gray-200 text-[13px] leading-relaxed">&ldquo;{brief.analystNote}&rdquo;</p>
        </div>

        {/* Footer: confidence + expand toggle + delete */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-gray-600 text-[11px]">Confidence</span>
            <div className="w-24 h-1.5 bg-dark-bg rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-gold-dark to-gold rounded-full"
                style={{ width: `${brief.confidence}%` }}
              />
            </div>
            <span className="font-mono text-gold text-[11px] font-bold tabular-nums">{brief.confidence}%</span>
          </div>

          <div className="flex items-center gap-3">
            {onDelete && (
              <button
                onClick={onDelete}
                className="text-[11px] text-gray-600 hover:text-red-400 transition-colors"
                aria-label="Remove brief"
              >
                ✕ Remove
              </button>
            )}
            <button
              onClick={onToggle}
              className="flex items-center gap-1.5 text-[11px] text-gray-500 hover:text-gold transition-colors"
              aria-expanded={expanded}
            >
              <span>Impact Chain</span>
              <span
                className={`inline-block transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`}
              >
                ▾
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Expandable: Impact Chain */}
      {expanded && (
        <div className="border-t border-dark-border bg-dark-elevated/40 px-5 py-4">
          <p className="text-[10px] font-bold tracking-widest uppercase text-gray-600 mb-3">
            Impact Chain
          </p>
          <div className="flex flex-wrap items-center gap-2">
            {brief.impactChain.map((step, i) => (
              <div key={i} className="flex items-center gap-2">
                <span className="bg-dark-bg border border-dark-border font-mono text-gray-300 text-[10px] px-2.5 py-1.5 rounded-lg whitespace-nowrap">
                  {step}
                </span>
                {i < brief.impactChain.length - 1 && (
                  <span className="text-gold text-xs font-bold">→</span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </article>
  )
}

// ─── Sidebar Widget ───────────────────────────────────────────────────────────

function Widget({
  title,
  subtitle,
  children,
}: {
  title: string
  subtitle?: string
  children: React.ReactNode
}) {
  return (
    <div className="card card-hover p-4">
      <div className="mb-3">
        <div className="flex items-center gap-3">
          <h3 className="text-[10px] font-bold tracking-widest uppercase text-gold whitespace-nowrap">{title}</h3>
          <span className="h-px flex-1 bg-gradient-to-r from-dark-border to-transparent" />
        </div>
        {subtitle && <p className="text-gray-600 text-[11px] mt-1">{subtitle}</p>}
      </div>
      {children}
    </div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function DashboardPage() {
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [storedBriefs, setStoredBriefs] = useState<SavedBrief[]>([])
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    async function loadBriefs() {
      const fromCloud = await getAllBriefsFromSupabase('published')
      if (fromCloud !== null) {
        setStoredBriefs(fromCloud)
      } else {
        setStoredBriefs(getAllBriefs())
      }
      setLoaded(true)
    }
    loadBriefs()
  }, [])

  const usingStorage = loaded && storedBriefs.length > 0
  const displayBriefs: Brief[] = usingStorage
    ? storedBriefs.map(mapSavedBrief)
    : SAMPLE_BRIEFS

  async function handleDelete(id: string) {
    await deleteBriefFromSupabase(id)
    deleteBriefFromStorage(id)
    setStoredBriefs((prev) => prev.filter((b) => b.id !== id))
  }

  const sortedByScore = [...displayBriefs].sort((a, b) => b.score - a.score)

  // Dynamic sectors from active briefs
  const allBearish = [...new Set(displayBriefs.flatMap((b) => b.bearish))]
  const allBullish = [...new Set(displayBriefs.flatMap((b) => b.bullish))]

  return (
    <div className="min-h-screen text-white">
      <DashboardNavbar />

      <main className="pt-16 pb-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-6">

            {/* ── LEFT: GeoFeed ─────────────────────────────────────────── */}
            <div>
              {/* Feed header */}
              <div className="flex items-start justify-between mb-6">
                <div>
                  <p className="eyebrow mb-1.5">Intelligence Feed</p>
                  <h1 className="font-serif text-3xl font-bold leading-tight tracking-tight">
                    GeoFeed™ <span className="text-gold-dark font-normal">/</span> Live Intelligence
                  </h1>
                  <p className="font-mono text-gray-500 text-[10px] tracking-[0.18em] uppercase mt-2">
                    {displayBriefs.length} active brief{displayBriefs.length !== 1 ? 's' : ''} · updated 2 min ago
                  </p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0 mt-1.5 border border-emerald-500/30 bg-emerald-500/10 rounded-full px-3 py-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="font-mono text-emerald-400 text-[10px] font-bold tracking-widest uppercase">
                    Live
                  </span>
                </div>
              </div>

              {/* Brief cards */}
              <div className="space-y-4">
                {displayBriefs.map((brief) => (
                  <BriefCard
                    key={brief.id}
                    brief={brief}
                    expanded={expandedId === brief.id}
                    onToggle={() =>
                      setExpandedId(expandedId === brief.id ? null : brief.id)
                    }
                    onDelete={usingStorage ? () => handleDelete(brief.id) : undefined}
                  />
                ))}
              </div>

              {/* Mobile upgrade banner */}
              <div className="mt-6 lg:hidden card border-gold/25 p-4 flex items-center justify-between gap-4">
                <p className="text-gray-300 text-sm">
                  <span className="text-gold font-bold">Free plan</span> — 1 brief/week.
                </p>
                <Link
                  href="#"
                  className="flex-shrink-0 btn-gold px-4 py-2"
                >
                  Upgrade
                </Link>
              </div>
            </div>

            {/* ── RIGHT: Sidebar ────────────────────────────────────────── */}
            <div className="space-y-4 lg:sticky lg:top-[88px] lg:self-start">

              {/* Widget 1: Market Stress Monitor */}
              <Widget title="Market Stress Monitor" subtitle="Active events ranked by GeoScore™">
                <div className="space-y-3">
                  {sortedByScore.map((brief, idx) => {
                    const s = scoreStyle(brief.score)
                    const isTop = idx === 0
                    return (
                      <div
                        key={brief.id}
                        className={`rounded-lg p-2.5 ${
                          isTop
                            ? 'bg-red-500/5 border border-red-500/15'
                            : 'bg-dark-elevated border border-dark-border'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1.5">
                          <div className="flex items-center gap-1.5 min-w-0">
                            {isTop && (
                              <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse flex-shrink-0" />
                            )}
                            <span className="text-gray-300 text-[11px] truncate">{brief.type}</span>
                          </div>
                          <span className={`font-mono text-xs font-bold tabular-nums flex-shrink-0 ml-2 ${s.text}`}>
                            {brief.score}
                          </span>
                        </div>
                        <div className="h-1.5 bg-dark-bg rounded-full overflow-hidden">
                          <div
                            className={`h-full ${s.bar} rounded-full`}
                            style={{ width: `${brief.score}%` }}
                          />
                        </div>
                        <p className="text-gray-600 text-[10px] mt-1 truncate">{brief.event}</p>
                      </div>
                    )
                  })}
                </div>
              </Widget>

              {/* Widget 2: Sector Snapshot */}
              <Widget title="Sectors Under Pressure" subtitle="Aggregated from active briefs">
                <div className="space-y-3">
                  <div>
                    <p className="text-[10px] font-bold tracking-widest uppercase text-gray-600 mb-1.5">
                      ↓ Bearish Pressure
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {allBearish.map((sec) => (
                        <span
                          key={sec}
                          className="text-[11px] bg-red-500/10 border border-red-500/20 text-red-400 rounded-md px-2 py-0.5"
                        >
                          {sec}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold tracking-widest uppercase text-gray-600 mb-1.5">
                      ↑ Bullish Tailwind
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {allBullish.map((sec) => (
                        <span
                          key={sec}
                          className="text-[11px] bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-md px-2 py-0.5"
                        >
                          {sec}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </Widget>

              {/* Widget 3: Risk Calendar */}
              <Widget title="Events to Watch" subtitle="Upcoming market-moving catalysts">
                <div className="space-y-2">
                  {RISK_CALENDAR.map((ev, i) => (
                    <div
                      key={i}
                      className={`flex items-center justify-between gap-2 rounded-lg px-3 py-2.5 border ${
                        ev.urgent
                          ? 'bg-red-500/5 border-red-500/20'
                          : 'bg-dark-elevated border-dark-border'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                            ev.urgent ? 'bg-red-500 animate-pulse' : 'bg-gray-700'
                          }`}
                        />
                        <span
                          className={`text-[12px] truncate ${
                            ev.urgent ? 'text-white font-medium' : 'text-gray-400'
                          }`}
                        >
                          {ev.label}
                        </span>
                      </div>
                      <span
                        className={`text-[11px] font-bold flex-shrink-0 ${
                          ev.urgent ? 'text-red-400' : 'text-gray-600'
                        }`}
                      >
                        {ev.date}
                      </span>
                    </div>
                  ))}
                </div>
              </Widget>
            </div>
          </div>

          {/* ── MACRO MARKET OVERVIEW ──────────────────────────────────────── */}
          <MacroMarketOverview />

        </div>

        {/* ── BOTTOM BANNER ──────────────────────────────────────────────── */}
        <div className="hidden lg:block border-t border-dark-border bg-dark-card/80 mt-2">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex items-center justify-between gap-6 flex-wrap">
              <div className="flex items-center gap-3">
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-gold/10 border border-gold/30 flex items-center justify-center">
                  <span className="text-gold text-[10px] font-bold">★</span>
                </div>
                <p className="text-gray-300 text-sm">
                  You are on the{' '}
                  <span className="text-gold font-bold">Free plan</span> — 1 brief per week.{' '}
                  <span className="text-gray-500">
                    Upgrade to Pro for unlimited access, real-time alerts, and full portfolio analytics.
                  </span>
                </p>
              </div>
              <Link
                href="#"
                className="flex-shrink-0 btn-gold px-5 py-2.5"
              >
                Upgrade to Pro →
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
