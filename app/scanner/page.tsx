'use client'

import Link from 'next/link'
import { useState, useEffect } from 'react'
import { STOCKS, STOCK_MAP } from '@/data/stockRiskMap'
import { getAllBriefsFromSupabase, type SavedBrief } from '@/lib/briefs'

// ─── Types ────────────────────────────────────────────────────────────────────

type DimKey = 'crudeSpike' | 'usSlowdown' | 'chinaDisruption' | 'inrFalls' | 'defencePush' | 'aiDisruption'

type StockEntry = {
  id: string
  name: string
  sector: string
  scores: Record<DimKey, number>
}

type Holding = {
  uid: string
  stockId: string
  value: number
}

type DimResult = {
  key: DimKey
  label: string
  weightedScore: number
  affectedPct: number
}

type BriefImpact = {
  brief: SavedBrief
  dimension: DimKey
  affectedPct: number
  isNegative: boolean
}

type ScanResults = {
  total: number
  riskScore: number
  dims: DimResult[]
  briefImpacts: BriefImpact[]
  topKey: DimKey | null
}

// ─── Constants ────────────────────────────────────────────────────────────────

const DIMS: DimKey[] = ['crudeSpike', 'usSlowdown', 'chinaDisruption', 'inrFalls', 'defencePush', 'aiDisruption']

const DIM_META: Record<DimKey, { label: string; negDesc: string; posDesc: string; icon: string }> = {
  crudeSpike:      { label: 'Crude Oil Spike',   icon: '🛢',  negDesc: 'a crude oil spike would pressure',         posDesc: 'a crude oil spike would benefit' },
  usSlowdown:      { label: 'US Slowdown',        icon: '🇺🇸', negDesc: 'a US economic slowdown would pressure',     posDesc: 'a US economic slowdown would benefit' },
  chinaDisruption: { label: 'China Disruption',   icon: '🏭',  negDesc: 'China supply disruption would pressure',   posDesc: 'China supply disruption would benefit' },
  inrFalls:        { label: 'INR Depreciation',   icon: '₹',   negDesc: 'a weakening rupee would pressure',         posDesc: 'a weakening rupee would benefit' },
  defencePush:     { label: 'India Defence Push', icon: '🛡',  negDesc: 'an India defence push would pressure',     posDesc: 'an India defence push would benefit' },
  aiDisruption:    { label: 'AI Disruption',      icon: '🤖',  negDesc: 'AI-driven disruption would pressure',      posDesc: 'AI-driven disruption would benefit' },
}

const EVENT_TO_DIM: Record<string, DimKey> = {
  'Middle East Conflict':  'crudeSpike',
  'Russia-Ukraine':        'crudeSpike',
  'US Fed Action':         'usSlowdown',
  'Global Recession':      'usSlowdown',
  'China-Taiwan Conflict': 'chinaDisruption',
  'US-China Trade War':    'chinaDisruption',
  'INR Depreciation':      'inrFalls',
  'India Budget/Policy':   'defencePush',
  'AI/Tech Disruption':    'aiDisruption',
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatINR(val: number): string {
  if (val >= 10_000_000) return `₹${(val / 10_000_000).toFixed(2)}Cr`
  if (val >= 100_000)    return `₹${(val / 100_000).toFixed(1)}L`
  if (val >= 1_000)      return `₹${(val / 1_000).toFixed(0)}K`
  return `₹${val.toLocaleString('en-IN')}`
}

function riskStyle(score: number) {
  if (score < 40) return { text: 'text-emerald-400', border: 'border-emerald-500/30', bg: 'bg-emerald-500/10', label: 'LOW RISK' }
  if (score < 70) return { text: 'text-gold',         border: 'border-gold/30',         bg: 'bg-gold/10',         label: 'MODERATE RISK' }
  return              { text: 'text-red-400',          border: 'border-red-500/30',      bg: 'bg-red-500/10',      label: 'HIGH RISK' }
}

// ─── Calculation ──────────────────────────────────────────────────────────────

function calculateScan(holdings: Holding[], briefs: SavedBrief[]): ScanResults {
  const total = holdings.reduce((s, h) => s + h.value, 0)

  const dims: DimResult[] = DIMS.map((key) => {
    const weightedScore = holdings.reduce((sum, h) => {
      const stock = (STOCK_MAP as Record<string, StockEntry>)[h.stockId]
      return sum + (stock?.scores[key] ?? 0) * (h.value / total)
    }, 0)

    const affectedPct = holdings
      .filter((h) => ((STOCK_MAP as Record<string, StockEntry>)[h.stockId]?.scores[key] ?? 0) !== 0)
      .reduce((s, h) => s + (h.value / total) * 100, 0)

    return { key, label: DIM_META[key].label, weightedScore, affectedPct }
  }).sort((a, b) => Math.abs(b.weightedScore) - Math.abs(a.weightedScore))

  const maxAbs = Math.max(...dims.map((d) => Math.abs(d.weightedScore)), 0)
  const riskScore = Math.min(100, Math.round(maxAbs * 10))

  const briefImpacts: BriefImpact[] = briefs.flatMap((brief) => {
    const dim = EVENT_TO_DIM[brief.eventType]
    if (!dim) return []
    const dimResult = dims.find((d) => d.key === dim)
    if (!dimResult || dimResult.affectedPct < 1) return []
    return [{
      brief,
      dimension: dim,
      affectedPct: Math.round(dimResult.affectedPct),
      isNegative: dimResult.weightedScore < 0,
    }]
  })

  const topKey = dims[0] && Math.abs(dims[0].weightedScore) > 1.5 ? dims[0].key : null

  return { total, riskScore, dims, briefImpacts, topKey }
}

// ─── Navbar ───────────────────────────────────────────────────────────────────

function ScannerNav() {
  const [open, setOpen] = useState(false)
  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-dark-bg/95 backdrop-blur-md border-b border-dark-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2.5 group flex-shrink-0">
            <div className="w-8 h-8 bg-gold rounded-lg flex items-center justify-center text-dark-bg font-bold text-sm font-serif">G</div>
            <span className="font-serif text-xl font-bold text-white group-hover:text-gold transition-colors">GeoVest</span>
          </Link>
          <nav className="hidden md:flex items-center gap-6">
            <Link href="/dashboard" className="text-sm font-medium text-gray-400 hover:text-white transition-colors">GeoFeed</Link>
            <Link href="/scanner" className="text-sm font-medium text-white border-b border-gold pb-0.5">Scanner</Link>
            <Link href="#" className="text-sm font-medium text-gray-400 hover:text-white transition-colors">Markets</Link>
            <Link href="#" className="text-sm font-medium text-gray-400 hover:text-white transition-colors">Watchlist</Link>
          </nav>
          <div className="hidden md:flex items-center gap-3">
            <Link href="/admin" className="flex items-center gap-1.5 border border-gold/50 text-gold text-sm font-bold px-4 py-1.5 rounded-lg hover:bg-gold/10 transition-colors">
              <span className="text-base leading-none">+</span>
              <span>New Brief</span>
            </Link>
            <div className="w-8 h-8 rounded-full bg-dark-elevated border border-dark-border flex items-center justify-center text-gray-500 text-xs font-bold">U</div>
          </div>
          <button className="md:hidden flex flex-col gap-1.5 p-1" onClick={() => setOpen(!open)} aria-label="Menu">
            <span className={`block w-6 h-0.5 bg-gold transition-all duration-200 ${open ? 'rotate-45 translate-y-2' : ''}`} />
            <span className={`block w-6 h-0.5 bg-gold transition-all duration-200 ${open ? 'opacity-0' : ''}`} />
            <span className={`block w-6 h-0.5 bg-gold transition-all duration-200 ${open ? '-rotate-45 -translate-y-2' : ''}`} />
          </button>
        </div>
      </div>
      {open && (
        <div className="md:hidden bg-dark-card border-t border-dark-border px-4 py-5 flex flex-col gap-4">
          <Link href="/dashboard" onClick={() => setOpen(false)} className="text-sm font-medium text-gray-300 hover:text-gold transition-colors">GeoFeed</Link>
          <Link href="/scanner" onClick={() => setOpen(false)} className="text-sm font-bold text-gold">Scanner</Link>
          <Link href="/admin" onClick={() => setOpen(false)} className="text-sm font-bold text-gold border border-gold/40 px-4 py-2.5 rounded-lg text-center hover:bg-gold/10 transition-colors">
            + New Brief
          </Link>
        </div>
      )}
    </header>
  )
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function DiversificationInsight({ results }: { results: ScanResults }) {
  if (!results.topKey) return null
  const top = results.dims.find((d) => d.key === results.topKey)
  if (!top) return null

  const meta = DIM_META[results.topKey]
  const isNeg = top.weightedScore < 0
  const affectedRounded = Math.round(top.affectedPct)

  return (
    <div className={`border rounded-2xl p-6 ${isNeg ? 'bg-red-500/5 border-red-500/20' : 'bg-emerald-500/5 border-emerald-500/20'}`}>
      <div className="flex items-start gap-4">
        <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm ${isNeg ? 'bg-red-500/15' : 'bg-emerald-500/15'}`}>
          {isNeg ? '⚠' : '✓'}
        </div>
        <div>
          <h3 className={`font-semibold text-sm mb-2 ${isNeg ? 'text-red-400' : 'text-emerald-400'}`}>
            Diversification Insight
          </h3>
          <p className="text-gray-300 text-sm leading-relaxed">
            Your portfolio is{' '}
            {isNeg ? 'concentrated in ' : 'well-positioned for '}
            <strong className="text-white">{meta.label}</strong> risk.{' '}
            {isNeg
              ? `${affectedRounded}% of your holdings are vulnerable — consider adding stocks that benefit from ${meta.label.toLowerCase()} to hedge.`
              : `${affectedRounded}% of your holdings benefit from ${meta.label.toLowerCase()} events.`}
          </p>
        </div>
      </div>
    </div>
  )
}

function ResultsSection({ results, holdings }: { results: ScanResults; holdings: Holding[] }) {
  const rs = riskStyle(results.riskScore)

  return (
    <div className="space-y-5">

      {/* Risk Score Card */}
      <div className={`bg-dark-card border ${rs.border} rounded-2xl p-8 text-center relative overflow-hidden`}>
        <div className={`absolute inset-0 ${rs.bg} opacity-30 pointer-events-none`} />
        <p className="text-gray-500 text-xs font-bold tracking-widest uppercase mb-5 relative">
          Portfolio Geopolitical Risk Score
        </p>
        <div className={`font-serif text-8xl font-bold ${rs.text} mb-2 relative leading-none`}>
          {results.riskScore}
        </div>
        <div className="text-gray-600 text-sm mb-4 relative">out of 100</div>
        <div className={`inline-block text-xs font-bold tracking-widest uppercase px-5 py-2 rounded-full ${rs.bg} ${rs.text} border ${rs.border} relative`}>
          {rs.label}
        </div>
        <p className="text-gray-600 text-xs mt-5 relative">
          {holdings.length} holding{holdings.length !== 1 ? 's' : ''} · {formatINR(results.total)} portfolio · scanned across 6 macro dimensions
        </p>
      </div>

      {/* Top Exposures */}
      <div className="bg-dark-card border border-dark-border rounded-2xl p-6">
        <h2 className="text-xs font-bold tracking-widest uppercase text-gold mb-6">Top Exposures</h2>
        <div className="space-y-6">
          {results.dims.map((dim) => {
            if (Math.abs(dim.weightedScore) < 0.1) return null
            const meta = DIM_META[dim.key]
            const isNeg = dim.weightedScore < 0
            const barPct = Math.abs(dim.weightedScore) / 10 * 100
            return (
              <div key={dim.key}>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="text-base flex-shrink-0">{meta.icon}</span>
                    <span className="text-white text-sm font-semibold">{dim.label}</span>
                  </div>
                  <span className={`text-xs font-bold tracking-wide flex-shrink-0 ml-4 ${isNeg ? 'text-red-400' : 'text-emerald-400'}`}>
                    {isNeg ? '▼ RISK' : '▲ TAILWIND'}
                  </span>
                </div>
                <div className="h-2 bg-dark-bg rounded-full overflow-hidden mb-2">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ${isNeg ? 'bg-red-500' : 'bg-emerald-500'}`}
                    style={{ width: `${barPct}%` }}
                  />
                </div>
                <p className="text-gray-600 text-xs leading-relaxed">
                  {isNeg ? meta.negDesc : meta.posDesc}{' '}
                  <span className="text-gray-400">your portfolio on balance</span>
                </p>
              </div>
            )
          })}

          {results.dims.every(d => Math.abs(d.weightedScore) < 0.1) && (
            <p className="text-gray-700 text-sm text-center py-4">No significant net exposures detected.</p>
          )}
        </div>
      </div>

      {/* Diversification Insight */}
      <DiversificationInsight results={results} />

    </div>
  )
}

function RightPanelPostScan({ results }: { results: ScanResults }) {
  return (
    <>
      <div className="bg-dark-card border border-dark-border rounded-2xl p-6">
        <h2 className="text-xs font-bold tracking-widest uppercase text-gold mb-1">
          Active Events Affecting Your Portfolio
        </h2>
        <p className="text-gray-600 text-xs mb-5">Live from GeoFeed</p>

        {results.briefImpacts.length === 0 ? (
          <div className="text-center py-8 border border-dashed border-dark-border rounded-xl">
            <p className="text-gray-700 text-sm">No active events currently impact your portfolio</p>
            <Link href="/admin" className="text-gold text-xs mt-2 inline-block hover:underline">
              + Publish a brief →
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {results.briefImpacts.map((impact) => {
              const geoScore = impact.brief.scores?.geoScore ?? 0
              const isCritical = geoScore >= 70
              return (
                <div
                  key={impact.brief.id}
                  className={`rounded-xl border p-4 ${isCritical ? 'bg-red-500/5 border-red-500/20' : 'bg-dark-elevated border-dark-border'}`}
                >
                  <div className="flex items-start justify-between gap-3 mb-2.5">
                    <h3 className="text-white text-[13px] font-medium leading-snug flex-1 min-w-0">
                      {impact.brief.eventTitle}
                    </h3>
                    <div className={`flex-shrink-0 text-center rounded-lg px-2.5 py-1.5 border ${isCritical ? 'bg-red-500/10 border-red-500/25' : 'bg-dark-bg border-dark-border'}`}>
                      <div className={`font-serif text-xl font-bold leading-none ${isCritical ? 'text-red-400' : 'text-gold'}`}>
                        {geoScore}
                      </div>
                      <div className="text-gray-600 text-[9px] mt-0.5">GeoScore</div>
                    </div>
                  </div>

                  <div className={`flex items-center gap-1.5 text-xs font-medium mb-1 ${impact.isNegative ? 'text-red-400' : 'text-emerald-400'}`}>
                    <span>{impact.isNegative ? '↓' : '↑'}</span>
                    <span>
                      Affects <strong>{impact.affectedPct}%</strong> of your portfolio
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-gray-600 text-[10px]">
                    <span>{DIM_META[impact.dimension].icon}</span>
                    <span>via {DIM_META[impact.dimension].label}</span>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Dimension score legend */}
      <div className="bg-dark-card border border-dark-border rounded-2xl p-6">
        <p className="text-xs font-bold tracking-widest uppercase text-gray-600 mb-4">Weighted Scores</p>
        <div className="space-y-3">
          {results.dims.map((dim) => {
            const isNeg = dim.weightedScore < 0
            const isZero = Math.abs(dim.weightedScore) < 0.05
            return (
              <div key={dim.key} className="flex items-center gap-3">
                <span className="text-sm w-5 text-center flex-shrink-0">{DIM_META[dim.key].icon}</span>
                <span className="text-gray-500 text-xs flex-1 min-w-0 truncate">{dim.label}</span>
                {isZero ? (
                  <span className="text-gray-700 text-xs font-bold w-12 text-right tabular-nums">—</span>
                ) : (
                  <>
                    <div className="w-20 h-1 bg-dark-bg rounded-full overflow-hidden flex-shrink-0">
                      <div
                        className={`h-full rounded-full ${isNeg ? 'bg-red-500' : 'bg-emerald-500'}`}
                        style={{ width: `${Math.abs(dim.weightedScore) / 10 * 100}%` }}
                      />
                    </div>
                    <span className={`text-xs font-bold w-10 text-right tabular-nums flex-shrink-0 ${isNeg ? 'text-red-400' : 'text-emerald-400'}`}>
                      {isNeg ? '' : '+'}{dim.weightedScore.toFixed(1)}
                    </span>
                  </>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </>
  )
}

function RightPanelPreScan() {
  return (
    <>
      <div className="bg-dark-card border border-dark-border rounded-2xl p-6">
        <h2 className="text-xs font-bold tracking-widest uppercase text-gold mb-5">How It Works</h2>
        <div className="space-y-5">
          {[
            { n: '01', title: 'Add Holdings', body: 'Select stocks and enter the rupee value of each position.' },
            { n: '02', title: 'Weighted Analysis', body: 'Each stock is scored across 6 macro risk dimensions, then weighted by your portfolio allocation.' },
            { n: '03', title: 'Live Event Matching', body: 'Active geopolitical briefs from GeoFeed are matched to your exposures in real time.' },
          ].map((step) => (
            <div key={step.n} className="flex gap-4">
              <span className="font-serif text-gold font-bold text-sm flex-shrink-0 mt-0.5">{step.n}</span>
              <div>
                <p className="text-white text-sm font-medium mb-1">{step.title}</p>
                <p className="text-gray-500 text-xs leading-relaxed">{step.body}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-dark-card border border-dark-border rounded-2xl p-6">
        <p className="text-xs font-bold tracking-widest uppercase text-gray-600 mb-4">6 Risk Dimensions</p>
        <div className="space-y-2.5">
          {DIMS.map((key) => (
            <div key={key} className="flex items-center gap-3">
              <span className="text-base w-6 text-center flex-shrink-0">{DIM_META[key].icon}</span>
              <span className="text-gray-400 text-sm">{DIM_META[key].label}</span>
            </div>
          ))}
        </div>
      </div>
    </>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function ScannerPage() {
  const [holdings, setHoldings] = useState<Holding[]>([])
  const [selectedStock, setSelectedStock] = useState('')
  const [amountStr, setAmountStr] = useState('')
  const [results, setResults] = useState<ScanResults | null>(null)
  const [briefs, setBriefs] = useState<SavedBrief[]>([])

  useEffect(() => {
    getAllBriefsFromSupabase('published').then((data) => setBriefs(data ?? []))
  }, [])

  function addHolding() {
    if (!selectedStock || !amountStr.trim()) return
    const value = parseFloat(amountStr.replace(/[₹,\s]/g, ''))
    if (!value || value <= 0) return
    setHoldings((prev) => [
      ...prev,
      { uid: `${Date.now()}_${Math.random().toString(36).slice(2)}`, stockId: selectedStock, value },
    ])
    setSelectedStock('')
    setAmountStr('')
    setResults(null)
  }

  function removeHolding(uid: string) {
    setHoldings((prev) => prev.filter((h) => h.uid !== uid))
    setResults(null)
  }

  function runScan() {
    if (holdings.length === 0) return
    setResults(calculateScan(holdings, briefs))
  }

  const total = holdings.reduce((s, h) => s + h.value, 0)

  return (
    <div className="min-h-screen bg-dark-bg text-white">
      <ScannerNav />

      <main className="pt-16">

        {/* ── Hero ── */}
        <div className="border-b border-dark-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
            <p className="text-gold text-xs font-bold tracking-widest uppercase mb-3">GeoVest Intelligence</p>
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-3">
              Portfolio Exposure Scanner
            </h1>
            <p className="text-gray-400 text-base sm:text-lg max-w-xl">
              See your portfolio&apos;s hidden geopolitical risk — scored across 6 macro dimensions.
            </p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-8 items-start">

            {/* ════════════════ LEFT COLUMN ════════════════ */}
            <div className="space-y-6 min-w-0">

              {/* ── Input Card ── */}
              <div className="bg-dark-card border border-dark-border rounded-2xl p-6">
                <h2 className="text-xs font-bold tracking-widest uppercase text-gold mb-5">
                  01 — Add Your Holdings
                </h2>

                {/* Add row */}
                <div className="flex flex-col sm:flex-row gap-3 mb-5">
                  <select
                    value={selectedStock}
                    onChange={(e) => setSelectedStock(e.target.value)}
                    className="flex-[2] bg-dark-elevated border border-dark-border rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-gold/50 transition-colors min-w-0"
                  >
                    <option value="">Select stock…</option>
                    {(STOCKS as StockEntry[]).map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} — {s.sector}
                      </option>
                    ))}
                  </select>

                  <div className="relative flex-1 min-w-[130px]">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 text-sm pointer-events-none">₹</span>
                    <input
                      type="number"
                      value={amountStr}
                      onChange={(e) => setAmountStr(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && addHolding()}
                      placeholder="Amount"
                      min="1"
                      className="w-full bg-dark-elevated border border-dark-border rounded-xl pl-8 pr-4 py-3 text-sm text-white placeholder-gray-700 focus:outline-none focus:border-gold/50 transition-colors"
                    />
                  </div>

                  <button
                    onClick={addHolding}
                    disabled={!selectedStock || !amountStr}
                    className="px-6 py-3 bg-gold text-dark-bg font-bold text-sm rounded-xl hover:bg-gold-light transition-all disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap flex-shrink-0"
                  >
                    + Add
                  </button>
                </div>

                {/* Holdings list */}
                {holdings.length > 0 ? (
                  <div className="space-y-2">
                    {holdings.map((h) => {
                      const stock = (STOCK_MAP as Record<string, StockEntry>)[h.stockId]
                      const pct = total > 0 ? ((h.value / total) * 100).toFixed(1) : '0'
                      return (
                        <div
                          key={h.uid}
                          className="flex items-center gap-3 bg-dark-elevated border border-dark-border rounded-xl px-4 py-3"
                        >
                          <div className="flex-1 min-w-0">
                            <span className="text-white text-sm font-semibold">{stock?.name}</span>
                            <span className="text-gray-600 text-xs ml-2">{stock?.sector}</span>
                          </div>
                          <span className="text-gray-300 text-sm tabular-nums flex-shrink-0">{formatINR(h.value)}</span>
                          <span className="text-gray-600 text-xs w-12 text-right tabular-nums flex-shrink-0">{pct}%</span>
                          <button
                            onClick={() => removeHolding(h.uid)}
                            className="text-gray-700 hover:text-red-400 transition-colors text-lg leading-none flex-shrink-0 ml-1"
                          >
                            ×
                          </button>
                        </div>
                      )
                    })}

                    {/* Portfolio total row */}
                    <div className="flex items-center justify-between pt-3 mt-1 border-t border-dark-border">
                      <span className="text-gray-600 text-xs uppercase tracking-widest font-bold">Total</span>
                      <span className="text-white font-bold text-sm tabular-nums">{formatINR(total)}</span>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-10 border border-dashed border-dark-border rounded-xl">
                    <p className="text-gray-700 text-sm">Add at least one stock to scan</p>
                    <p className="text-gray-800 text-xs mt-1">20 Indian stocks covered</p>
                  </div>
                )}

                {holdings.length > 0 && (
                  <button
                    onClick={runScan}
                    className="w-full mt-5 py-4 bg-gold text-dark-bg font-bold text-sm rounded-xl hover:bg-gold-light transition-all hover:shadow-[0_0_32px_#D4AF3760] active:scale-[0.99]"
                  >
                    Scan My Portfolio →
                  </button>
                )}
              </div>

              {/* ── Results ── */}
              {results && <ResultsSection results={results} holdings={holdings} />}

            </div>

            {/* ════════════════ RIGHT COLUMN ════════════════ */}
            <div className="space-y-4 lg:sticky lg:top-[88px]">
              {results ? <RightPanelPostScan results={results} /> : <RightPanelPreScan />}
            </div>

          </div>
        </div>
      </main>
    </div>
  )
}
