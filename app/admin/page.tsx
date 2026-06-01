'use client'

import { useState, useEffect, useRef } from 'react'
import { knowledgeGraph, EVENT_TYPES } from '@/data/knowledgeGraph'
import {
  saveBriefToSupabase,
  saveBriefToStorage,
  getAllBriefsFromSupabase,
  deleteBriefFromSupabase,
  updateBriefStatus,
  type SavedBrief,
} from '@/lib/briefs'

type Stock = { symbol: string; direction: 'up' | 'down' }

type NewsArticle = {
  title: string
  description: string
  source: string
  link: string
  pubDate: string
}

function getScoreStyle(score: number) {
  if (score >= 80) return { color: 'text-red-400', border: 'border-red-500/30', label: 'CRITICAL' }
  if (score >= 60) return { color: 'text-orange-400', border: 'border-orange-500/30', label: 'HIGH IMPACT' }
  if (score >= 40) return { color: 'text-gold', border: 'border-gold/30', label: 'MEDIUM' }
  return { color: 'text-emerald-400', border: 'border-emerald-500/30', label: 'LOW IMPACT' }
}

function severityColor(s: string) {
  if (s === 'Critical') return 'text-red-400'
  if (s === 'High') return 'text-orange-400'
  if (s === 'Medium') return 'text-gold'
  return 'text-emerald-400'
}

export default function AdminPage() {
  // Section 1: Event details
  const [eventTitle, setEventTitle] = useState('')
  const [eventType, setEventType] = useState('')
  const [eventDate, setEventDate] = useState('')
  const [severity, setSeverity] = useState<'Low' | 'Medium' | 'High' | 'Critical'>('Medium')
  const [summary, setSummary] = useState('')

  // Section 2: Sectors & stocks
  const [bearishSectors, setBearishSectors] = useState<string[]>([])
  const [bullishSectors, setBullishSectors] = useState<string[]>([])
  const [stocks, setStocks] = useState<Stock[]>([])
  const [newBearish, setNewBearish] = useState('')
  const [newBullish, setNewBullish] = useState('')
  const [newStock, setNewStock] = useState('')
  const [newStockDir, setNewStockDir] = useState<'up' | 'down'>('up')

  // Section 3: GeoScore sliders
  const [severityScore, setSeverityScore] = useState(50)
  const [indiaScore, setIndiaScore] = useState(50)
  const [shockScore, setShockScore] = useState(50)
  const [persistScore, setPersistScore] = useState(50)
  const [confidScore, setConfidScore] = useState(50)

  // Section 4: Impact chain
  const [impactChain, setImpactChain] = useState<string[]>([])

  // Section 5: Analyst note
  const [analystNote, setAnalystNote] = useState('')
  const [analystConfidence, setAnalystConfidence] = useState<'Low' | 'Medium' | 'High'>('Medium')
  const [historicalAnalog, setHistoricalAnalog] = useState('')

  const [saved, setSaved] = useState(false)
  const [saving, setSaving] = useState(false)

  // Edit-draft tracking (keeps the draft ID when user clicks Edit on a pending draft)
  const [editingDraftId, setEditingDraftId] = useState<string | null>(null)

  // Review queue
  const [pendingDrafts, setPendingDrafts] = useState<SavedBrief[]>([])
  const [draftsLoaded, setDraftsLoaded] = useState(false)
  const [analyzing, setAnalyzing] = useState(false)
  const [analyzeResult, setAnalyzeResult] = useState('')

  // Skip auto-populate when loading a draft into the form
  const skipAutoPopulate = useRef(false)

  // AI News Feed
  const [newsArticles, setNewsArticles] = useState<NewsArticle[]>([])
  const [newsFetching, setNewsFetching] = useState(false)
  const [newsError, setNewsError] = useState('')
  const [newsFetched, setNewsFetched] = useState(false)

  async function fetchNews() {
    setNewsFetching(true)
    setNewsError('')
    try {
      const res = await fetch('/api/fetch-news')
      const data = await res.json()
      if (!res.ok) {
        setNewsError(data.error ?? 'Failed to fetch news')
      } else {
        setNewsArticles(data.articles ?? [])
        setNewsFetched(true)
      }
    } catch {
      setNewsError('Network error — could not reach news API')
    } finally {
      setNewsFetching(false)
    }
  }

  function formatPubDate(raw: string): string {
    if (!raw) return ''
    try {
      return new Date(raw.replace(' ', 'T')).toLocaleDateString('en-IN', {
        day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
      })
    } catch {
      return raw
    }
  }

  async function loadPendingDrafts() {
    const drafts = await getAllBriefsFromSupabase('pending')
    setPendingDrafts(drafts ?? [])
    setDraftsLoaded(true)
  }

  useEffect(() => { loadPendingDrafts() }, [])

  async function analyzeAndDraft() {
    if (newsArticles.length === 0) {
      setAnalyzeResult('Fetch news first before analyzing.')
      return
    }
    setAnalyzing(true)
    setAnalyzeResult('')
    try {
      const res = await fetch('/api/analyze-news', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          headlines: newsArticles.map(a => ({ title: a.title, description: a.description })),
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setAnalyzeResult(`Error: ${data.error ?? 'Unknown error'}`)
      } else if (data.saved === 0) {
        setAnalyzeResult(data.message ?? 'No India-relevant headlines found.')
      } else {
        setAnalyzeResult(`${data.saved} draft${data.saved !== 1 ? 's' : ''} added to review queue`)
        await loadPendingDrafts()
      }
    } catch {
      setAnalyzeResult('Network error — could not reach analyze API')
    } finally {
      setAnalyzing(false)
    }
  }

  async function approveDraft(id: string) {
    await updateBriefStatus(id, 'published')
    setPendingDrafts(prev => prev.filter(d => d.id !== id))
  }

  async function discardDraft(id: string) {
    await deleteBriefFromSupabase(id)
    setPendingDrafts(prev => prev.filter(d => d.id !== id))
  }

  function editDraft(draft: SavedBrief) {
    skipAutoPopulate.current = true
    setEventTitle(draft.eventTitle)
    setEventType(draft.eventType)
    setEventDate(draft.eventDate)
    setSeverity(draft.severity as 'Low' | 'Medium' | 'High' | 'Critical')
    setSummary(draft.summary)
    setBearishSectors([...draft.bearishSectors])
    setBullishSectors([...draft.bullishSectors])
    setStocks([...draft.stocks])
    setSeverityScore(draft.scores.severityScore)
    setIndiaScore(draft.scores.indiaScore)
    setShockScore(draft.scores.shockScore)
    setPersistScore(draft.scores.persistScore)
    setConfidScore(draft.scores.confidScore)
    setImpactChain([...draft.impactChain])
    setAnalystNote(draft.analystNote)
    setAnalystConfidence(draft.analystConfidence as 'Low' | 'Medium' | 'High')
    setHistoricalAnalog(draft.historicalAnalog)
    setEditingDraftId(draft.id)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function cancelEdit() {
    setEditingDraftId(null)
  }

  const geoScore = Math.round(
    severityScore * 0.3 +
    indiaScore * 0.25 +
    shockScore * 0.2 +
    persistScore * 0.15 +
    confidScore * 0.1
  )

  const scoreStyle = getScoreStyle(geoScore)
  const confidPercent = analystConfidence === 'High' ? 85 : analystConfidence === 'Medium' ? 60 : 35

  // Auto-populate from knowledge graph when event type changes (skipped when loading a draft)
  useEffect(() => {
    if (skipAutoPopulate.current) {
      skipAutoPopulate.current = false
      return
    }
    if (eventType && knowledgeGraph[eventType as keyof typeof knowledgeGraph]) {
      const data = knowledgeGraph[eventType as keyof typeof knowledgeGraph]
      setBearishSectors([...data.bearishSectors])
      setBullishSectors([...data.bullishSectors])
      setStocks([...data.keyStocks])
    }
  }, [eventType])

  const addBearish = () => {
    if (!newBearish.trim()) return
    setBearishSectors(p => [...p, newBearish.trim()])
    setNewBearish('')
  }

  const addBullish = () => {
    if (!newBullish.trim()) return
    setBullishSectors(p => [...p, newBullish.trim()])
    setNewBullish('')
  }

  const addStock = () => {
    if (!newStock.trim()) return
    setStocks(p => [...p, { symbol: newStock.trim(), direction: newStockDir }])
    setNewStock('')
  }

  const toggleStockDir = (i: number) =>
    setStocks(p => p.map((s, idx) => idx === i ? { ...s, direction: s.direction === 'up' ? 'down' : 'up' } : s))

  const updateChainStep = (i: number, val: string) =>
    setImpactChain(p => p.map((s, idx) => idx === i ? val : s))

  const handleSave = async () => {
    setSaving(true)
    const brief: SavedBrief = {
      id: editingDraftId ?? `brief_${Date.now()}`,
      eventTitle,
      eventType,
      eventDate,
      severity,
      summary,
      bearishSectors,
      bullishSectors,
      stocks,
      scores: { severityScore, indiaScore, shockScore, persistScore, confidScore, geoScore },
      impactChain: impactChain.filter(s => s.trim()),
      analystNote,
      analystConfidence,
      historicalAnalog,
      createdAt: new Date().toISOString(),
      status: 'published',
    }
    await saveBriefToSupabase(brief)
    saveBriefToStorage(brief)
    setEditingDraftId(null)
    // Remove from pending queue if this was a draft being edited
    if (editingDraftId) {
      setPendingDrafts(prev => prev.filter(d => d.id !== editingDraftId))
    }
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 4000)
  }

  const sliders = [
    { label: 'Severity Score', desc: 'How globally important is this event?', value: severityScore, set: setSeverityScore, weight: '30%' },
    { label: 'India Exposure', desc: 'How exposed is India specifically?', value: indiaScore, set: setIndiaScore, weight: '25%' },
    { label: 'Market Shock', desc: 'Expected near-term volatility?', value: shockScore, set: setShockScore, weight: '20%' },
    { label: 'Persistence', desc: 'Temporary or structural impact?', value: persistScore, set: setPersistScore, weight: '15%' },
    { label: 'Confidence', desc: 'How reliable is this analysis?', value: confidScore, set: setConfidScore, weight: '10%' },
  ]

  return (
    <div className="min-h-screen bg-dark-bg text-white">
      {/* Top bar */}
      <div className="border-b border-dark-border px-8 py-3 flex items-center justify-between sticky top-0 bg-dark-bg/95 backdrop-blur z-50">
        <div className="flex items-center gap-3">
          <span className="font-serif text-xl text-gold">GeoVest</span>
          <span className="text-dark-border">/</span>
          <span className="text-gray-400 text-sm">Admin</span>
        </div>
        <span className="text-xs text-gray-600 bg-dark-card border border-dark-border rounded px-2.5 py-1 tracking-widest uppercase">
          Internal Tool
        </span>
      </div>

      <div className="px-8 py-6 max-w-[1400px] mx-auto">
        <div className="mb-6">
          <h1 className="font-serif text-2xl font-bold mb-1">Brief Creator</h1>
          <p className="text-gray-600 text-sm">Create and publish a new GeoVest intelligence brief</p>
        </div>

        <div className="grid gap-8" style={{ gridTemplateColumns: '1fr 420px' }}>
          {/* ── LEFT COLUMN ── */}
          <div className="space-y-5 min-w-0">

            {/* SECTION 1: Event Details */}
            <div className="bg-dark-card border border-dark-border rounded-xl p-5">
              <h2 className="text-xs font-bold tracking-widest uppercase text-gold mb-4">01 — Event Details</h2>
              <div className="space-y-3">
                <div>
                  <label className="text-gray-500 text-xs block mb-1">Event Title</label>
                  <input
                    type="text"
                    value={eventTitle}
                    onChange={e => setEventTitle(e.target.value)}
                    placeholder="Iran threatens Hormuz closure — May 2025"
                    className="w-full bg-dark-elevated border border-dark-border rounded-lg px-3 py-2.5 text-sm text-white placeholder-gray-700 focus:outline-none focus:border-gold/50 transition-colors"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-gray-500 text-xs block mb-1">Event Type</label>
                    <select
                      value={eventType}
                      onChange={e => setEventType(e.target.value)}
                      className="w-full bg-dark-elevated border border-dark-border rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-gold/50 transition-colors"
                    >
                      <option value="">Select type…</option>
                      {EVENT_TYPES.map(t => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-gray-500 text-xs block mb-1">Event Date</label>
                    <input
                      type="date"
                      value={eventDate}
                      onChange={e => setEventDate(e.target.value)}
                      className="w-full bg-dark-elevated border border-dark-border rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-gold/50 transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-gray-500 text-xs block mb-1.5">Severity</label>
                  <div className="flex gap-2">
                    {(['Low', 'Medium', 'High', 'Critical'] as const).map(s => (
                      <button
                        key={s}
                        onClick={() => setSeverity(s)}
                        className={`flex-1 py-2 rounded-lg text-xs font-bold transition-colors ${
                          severity === s
                            ? s === 'Critical'
                              ? 'bg-red-500/20 border border-red-500/50 text-red-400'
                              : s === 'High'
                              ? 'bg-orange-500/20 border border-orange-500/50 text-orange-400'
                              : s === 'Medium'
                              ? 'bg-gold/15 border border-gold/50 text-gold'
                              : 'bg-emerald-500/20 border border-emerald-500/50 text-emerald-400'
                            : 'bg-dark-elevated border border-dark-border text-gray-600 hover:border-gray-500 hover:text-gray-400'
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-gray-500 text-xs block mb-1">One-line Summary</label>
                  <textarea
                    value={summary}
                    onChange={e => setSummary(e.target.value)}
                    rows={2}
                    placeholder="Iran's threat to close the Hormuz Strait sends Brent crude above $95, threatening India's import bill…"
                    className="w-full bg-dark-elevated border border-dark-border rounded-lg px-3 py-2.5 text-sm text-white placeholder-gray-700 focus:outline-none focus:border-gold/50 transition-colors resize-none"
                  />
                </div>
              </div>
            </div>

            {/* SECTION 2: Sectors & Stocks */}
            <div className="bg-dark-card border border-dark-border rounded-xl p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xs font-bold tracking-widest uppercase text-gold">02 — Sectors & Stocks</h2>
                {eventType && (
                  <span className="text-xs text-gold/60 bg-gold/5 border border-gold/20 rounded px-2 py-0.5">
                    Auto-loaded from {eventType}
                  </span>
                )}
              </div>

              {!eventType && (
                <p className="text-gray-700 text-xs mb-4">Select an event type above to auto-populate sectors and stocks.</p>
              )}

              {/* Bearish sectors */}
              <div className="mb-4">
                <label className="flex items-center gap-1.5 text-gray-500 text-xs mb-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-500 inline-block" />
                  Bearish Sectors
                </label>
                <div className="flex flex-wrap gap-1.5 mb-2 min-h-[28px]">
                  {bearishSectors.map((s, i) => (
                    <span key={i} className="flex items-center gap-1 bg-red-500/10 border border-red-500/25 text-red-400 rounded-md px-2 py-1 text-xs">
                      ↓ {s}
                      <button onClick={() => setBearishSectors(p => p.filter((_, x) => x !== i))} className="ml-0.5 text-red-600 hover:text-red-300 leading-none">×</button>
                    </span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newBearish}
                    onChange={e => setNewBearish(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && addBearish()}
                    placeholder="Add bearish sector…"
                    className="flex-1 bg-dark-elevated border border-dark-border rounded-lg px-3 py-1.5 text-xs text-white placeholder-gray-700 focus:outline-none focus:border-red-500/30"
                  />
                  <button onClick={addBearish} className="px-3 py-1.5 bg-red-500/10 border border-red-500/25 text-red-400 rounded-lg text-xs hover:bg-red-500/20 transition-colors">
                    Add
                  </button>
                </div>
              </div>

              {/* Bullish sectors */}
              <div className="mb-4">
                <label className="flex items-center gap-1.5 text-gray-500 text-xs mb-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block" />
                  Bullish Sectors
                </label>
                <div className="flex flex-wrap gap-1.5 mb-2 min-h-[28px]">
                  {bullishSectors.map((s, i) => (
                    <span key={i} className="flex items-center gap-1 bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 rounded-md px-2 py-1 text-xs">
                      ↑ {s}
                      <button onClick={() => setBullishSectors(p => p.filter((_, x) => x !== i))} className="ml-0.5 text-emerald-600 hover:text-emerald-300 leading-none">×</button>
                    </span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newBullish}
                    onChange={e => setNewBullish(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && addBullish()}
                    placeholder="Add bullish sector…"
                    className="flex-1 bg-dark-elevated border border-dark-border rounded-lg px-3 py-1.5 text-xs text-white placeholder-gray-700 focus:outline-none focus:border-emerald-500/30"
                  />
                  <button onClick={addBullish} className="px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 rounded-lg text-xs hover:bg-emerald-500/20 transition-colors">
                    Add
                  </button>
                </div>
              </div>

              {/* Key stocks */}
              <div>
                <label className="text-gray-500 text-xs block mb-2">Key Stocks to Watch</label>
                <div className="flex flex-wrap gap-1.5 mb-2 min-h-[28px]">
                  {stocks.map((s, i) => (
                    <span
                      key={i}
                      className={`flex items-center gap-1 rounded-md px-2 py-1 text-xs border ${
                        s.direction === 'up'
                          ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-400'
                          : 'bg-red-500/10 border-red-500/25 text-red-400'
                      }`}
                    >
                      <button onClick={() => toggleStockDir(i)} className="hover:opacity-70 transition-opacity" title="Toggle direction">
                        {s.direction === 'up' ? '▲' : '▼'}
                      </button>
                      {s.symbol}
                      <button onClick={() => setStocks(p => p.filter((_, x) => x !== i))} className="ml-0.5 opacity-50 hover:opacity-100 leading-none">×</button>
                    </span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newStock}
                    onChange={e => setNewStock(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && addStock()}
                    placeholder="Stock symbol…"
                    className="flex-1 bg-dark-elevated border border-dark-border rounded-lg px-3 py-1.5 text-xs text-white placeholder-gray-700 focus:outline-none focus:border-gold/40"
                  />
                  <button
                    onClick={() => setNewStockDir(d => d === 'up' ? 'down' : 'up')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                      newStockDir === 'up'
                        ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-400'
                        : 'bg-red-500/10 border-red-500/25 text-red-400'
                    }`}
                  >
                    {newStockDir === 'up' ? '▲ Bull' : '▼ Bear'}
                  </button>
                  <button onClick={addStock} className="px-3 py-1.5 bg-dark-elevated border border-dark-border text-gray-400 rounded-lg text-xs hover:border-gold/40 hover:text-gold transition-colors">
                    Add
                  </button>
                </div>
              </div>
            </div>

            {/* SECTION 3: GeoScore Builder */}
            <div className="bg-dark-card border border-dark-border rounded-xl p-5">
              <div className="flex items-start justify-between mb-5">
                <div>
                  <h2 className="text-xs font-bold tracking-widest uppercase text-gold mb-1">03 — GeoScore Builder</h2>
                  <p className="text-gray-600 text-xs">Weighted composite score — adjust all five dimensions</p>
                </div>
                <div className={`text-center bg-dark-bg border ${scoreStyle.border} rounded-xl px-5 py-3 min-w-[100px] flex-shrink-0`}>
                  <div className={`font-serif text-4xl font-bold ${scoreStyle.color}`}>{geoScore}</div>
                  <div className="text-gray-600 text-xs">/100</div>
                  <div className={`text-xs font-bold tracking-wider mt-1 ${scoreStyle.color}`}>{scoreStyle.label}</div>
                  <div className="text-gray-700 text-xs mt-0.5">GeoScore™</div>
                </div>
              </div>

              <div className="space-y-4">
                {sliders.map(({ label, desc, value, set, weight }) => (
                  <div key={label}>
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-white">{label}</span>
                        <span className="text-gray-700 text-xs hidden sm:inline">{desc}</span>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <span className="text-gray-700 text-xs">{weight}</span>
                        <span className="text-gold font-bold text-sm w-8 text-right tabular-nums">{value}</span>
                      </div>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={value}
                      onChange={e => set(Number(e.target.value))}
                      className="geo-slider w-full"
                      style={{
                        background: `linear-gradient(to right, #D4AF37 ${value}%, #1a1a1a ${value}%)`,
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* SECTION 4: Impact Chain */}
            <div className="bg-dark-card border border-dark-border rounded-xl p-5">
              <h2 className="text-xs font-bold tracking-widest uppercase text-gold mb-4">04 — Impact Chain</h2>

              {/* Visual chain preview */}
              {impactChain.some(s => s.trim()) && (
                <div className="flex flex-wrap items-center gap-2 mb-4 p-3 bg-dark-elevated rounded-lg border border-dark-border">
                  {impactChain.filter(s => s.trim()).map((step, i, arr) => (
                    <div key={i} className="flex items-center gap-2">
                      <span className="bg-dark-bg border border-dark-border text-gray-300 text-xs px-2.5 py-1.5 rounded-lg max-w-[200px] truncate">
                        {step}
                      </span>
                      {i < arr.length - 1 && <span className="text-gold text-sm font-bold">→</span>}
                    </div>
                  ))}
                </div>
              )}

              {/* Editable steps */}
              <div className="space-y-2 mb-3">
                {impactChain.map((step, i) => (
                  <div key={i} className="flex items-center gap-2">
                    {i > 0 && (
                      <span className="text-gold text-xs font-bold w-4 flex-shrink-0 text-center">→</span>
                    )}
                    {i === 0 && <span className="w-4 flex-shrink-0" />}
                    <span className="text-gray-700 text-xs w-5 flex-shrink-0 text-right">{i + 1}.</span>
                    <input
                      type="text"
                      value={step}
                      onChange={e => updateChainStep(i, e.target.value)}
                      placeholder={`Step ${i + 1} — e.g. "Crude spikes $15"`}
                      className="flex-1 bg-dark-elevated border border-dark-border rounded-lg px-3 py-1.5 text-xs text-white placeholder-gray-700 focus:outline-none focus:border-gold/40"
                    />
                    <button
                      onClick={() => setImpactChain(p => p.filter((_, x) => x !== i))}
                      className="text-gray-700 hover:text-red-400 transition-colors text-sm flex-shrink-0"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>

              <button
                onClick={() => setImpactChain(p => [...p, ''])}
                className="w-full py-2 border border-dashed border-dark-border text-gray-700 text-xs rounded-lg hover:border-gold/30 hover:text-gold transition-colors"
              >
                + Add Step
              </button>

              {impactChain.length === 0 && (
                <p className="text-gray-700 text-xs text-center mt-2">
                  Example: &quot;Hormuz threatened&quot; → &quot;Crude spikes $15&quot; → &quot;India import bill rises&quot; → &quot;OMC margins compressed&quot;
                </p>
              )}
            </div>

            {/* SECTION 5: Analyst Note */}
            <div className="bg-dark-card border border-dark-border rounded-xl p-5">
              <h2 className="text-xs font-bold tracking-widest uppercase text-gold mb-4">05 — Analyst Note</h2>
              <div className="space-y-3">
                <div>
                  <label className="text-gray-500 text-xs block mb-1">Note (2–4 sentences)</label>
                  <textarea
                    value={analystNote}
                    onChange={e => setAnalystNote(e.target.value)}
                    rows={4}
                    placeholder="Rising crude above $90 pressures OMC margins. Expect near-term weakness in HPCL and BPCL as subsidy burden increases. Defence PSUs may see renewed institutional interest as India accelerates procurement timelines."
                    className="w-full bg-dark-elevated border border-dark-border rounded-lg px-3 py-2.5 text-sm text-white placeholder-gray-700 focus:outline-none focus:border-gold/50 transition-colors resize-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-gray-500 text-xs block mb-1">Confidence Level</label>
                    <select
                      value={analystConfidence}
                      onChange={e => setAnalystConfidence(e.target.value as 'Low' | 'Medium' | 'High')}
                      className="w-full bg-dark-elevated border border-dark-border rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-gold/50 transition-colors"
                    >
                      <option value="Low">Low</option>
                      <option value="Medium">Medium</option>
                      <option value="High">High</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-gray-500 text-xs block mb-1">Historical Analog</label>
                    <input
                      type="text"
                      value={historicalAnalog}
                      onChange={e => setHistoricalAnalog(e.target.value)}
                      placeholder="Saudi Aramco attack 2019"
                      className="w-full bg-dark-elevated border border-dark-border rounded-lg px-3 py-2.5 text-sm text-white placeholder-gray-700 focus:outline-none focus:border-gold/50 transition-colors"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Editing-draft banner */}
            {editingDraftId && (
              <div className="flex items-center justify-between gap-3 px-4 py-3 bg-gold/5 border border-gold/25 rounded-xl">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-gold text-xs flex-shrink-0">✎</span>
                  <p className="text-gold/80 text-xs leading-snug">Editing AI draft — saving will publish this brief directly</p>
                </div>
                <button onClick={cancelEdit} className="text-gray-600 hover:text-white text-xs transition-colors flex-shrink-0 whitespace-nowrap">
                  Cancel
                </button>
              </div>
            )}

            {/* SECTION 7: Save */}
            {saved ? (
              <div className="space-y-2">
                <div className="w-full py-3.5 bg-emerald-500/15 border border-emerald-500/40 text-emerald-400 font-bold text-sm rounded-xl text-center">
                  ✓ Brief saved to GeoFeed
                </div>
                <a
                  href="/dashboard"
                  className="block w-full py-2.5 text-center text-sm font-semibold text-gold border border-gold/30 rounded-xl hover:bg-gold/10 transition-colors"
                >
                  View on Dashboard →
                </a>
              </div>
            ) : (
              <button
                onClick={handleSave}
                disabled={saving}
                className="w-full py-4 bg-gold text-dark-bg font-bold text-sm rounded-xl hover:bg-gold-light transition-all disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {saving ? 'Saving…' : 'Save Brief'}
              </button>
            )}
          </div>

          {/* ── RIGHT COLUMN: Live Preview ── */}
          <div className="sticky top-[61px] max-h-[calc(100vh-80px)] overflow-y-auto pb-6">
            <p className="text-xs font-bold tracking-widest uppercase text-gray-600 mb-3">Live Preview</p>

            {/* SECTION 6: Brief card */}
            <div className="bg-dark-elevated border-2 border-gold/40 rounded-2xl overflow-hidden gold-border-glow">
              {/* Card header */}
              <div className="bg-gradient-to-r from-gold/10 to-transparent border-b border-gold/20 px-5 py-4 flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse flex-shrink-0" />
                    <span className={`text-xs font-bold tracking-widest uppercase ${severityColor(severity)}`}>
                      {severity.toUpperCase()} · LIVE BRIEF
                    </span>
                  </div>
                  <h3 className="text-white font-semibold text-sm leading-snug">
                    {eventTitle || <span className="text-gray-600 italic font-normal">Event title will appear here…</span>}
                  </h3>
                  <p className="text-gray-500 text-xs mt-1">
                    {eventDate ? new Date(eventDate + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'} · {eventType || 'Event type'}
                  </p>
                </div>

                {/* GeoScore badge */}
                <div className={`flex-shrink-0 text-center bg-dark-bg/80 border ${scoreStyle.border} rounded-xl px-4 py-2.5`}>
                  <div className={`font-serif text-3xl font-bold ${scoreStyle.color}`}>{geoScore}</div>
                  <div className="text-gray-500 text-xs">/100</div>
                  <div className={`text-xs font-bold tracking-wider mt-0.5 ${scoreStyle.color}`}>{scoreStyle.label}</div>
                  <div className="text-gray-700 text-xs mt-0.5">GeoScore™</div>
                </div>
              </div>

              <div className="p-5 space-y-4">
                {/* Summary */}
                {summary && (
                  <p className="text-gray-300 text-xs leading-relaxed border-l-2 border-gold/30 pl-3 italic">
                    {summary}
                  </p>
                )}

                {/* Sectors */}
                {(bearishSectors.length > 0 || bullishSectors.length > 0) && (
                  <div>
                    <h4 className="text-gray-600 text-xs font-bold tracking-widest uppercase mb-2">Sectors Affected</h4>
                    <div className="flex flex-wrap gap-1.5">
                      {bearishSectors.map((s, i) => (
                        <div key={`bear${i}`} className="flex items-center gap-1 border rounded-lg px-2 py-1.5 bg-red-500/10 border-red-500/25 text-red-400">
                          <span className="font-semibold text-xs">{s}</span>
                          <span className="text-xs">↓</span>
                        </div>
                      ))}
                      {bullishSectors.map((s, i) => (
                        <div key={`bull${i}`} className="flex items-center gap-1 border rounded-lg px-2 py-1.5 bg-emerald-500/10 border-emerald-500/25 text-emerald-400">
                          <span className="font-semibold text-xs">{s}</span>
                          <span className="text-xs">↑</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Stocks */}
                {stocks.length > 0 && (
                  <div>
                    <h4 className="text-gray-600 text-xs font-bold tracking-widest uppercase mb-2">Stocks to Watch</h4>
                    <div className="flex flex-wrap gap-1.5">
                      {stocks.map((s, i) => (
                        <div
                          key={i}
                          className={`text-center border rounded-lg px-2.5 py-1.5 ${
                            s.direction === 'up'
                              ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-300'
                              : 'bg-red-500/10 border-red-500/25 text-red-300'
                          }`}
                        >
                          <div className="font-bold text-xs">{s.symbol}</div>
                          <div className="text-xs mt-0.5">{s.direction === 'up' ? '▲' : '▼'}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Impact chain */}
                {impactChain.some(s => s.trim()) && (
                  <div>
                    <h4 className="text-gray-600 text-xs font-bold tracking-widest uppercase mb-2">Impact Chain</h4>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {impactChain.filter(s => s.trim()).map((step, i, arr) => (
                        <div key={i} className="flex items-center gap-1.5">
                          <span className="bg-dark-bg border border-dark-border text-gray-300 text-xs px-2 py-1 rounded max-w-[140px] truncate">
                            {step}
                          </span>
                          {i < arr.length - 1 && <span className="text-gold text-xs font-bold">→</span>}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Analyst note */}
                {analystNote && (
                  <div className="bg-dark-bg/60 border border-gold/15 rounded-xl p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-gold text-xs">✍</span>
                      <h4 className="text-gold text-xs font-bold tracking-widest uppercase">Analyst Note</h4>
                    </div>
                    <p className="text-gray-300 text-xs leading-relaxed">&ldquo;{analystNote}&rdquo;</p>
                    {historicalAnalog && (
                      <p className="text-gray-600 text-xs mt-2">Similar to: {historicalAnalog}</p>
                    )}
                  </div>
                )}

                {/* Confidence bar */}
                <div className="flex items-center justify-between flex-wrap gap-2 pt-2 border-t border-dark-border">
                  <div className="flex items-center gap-3">
                    <span className="text-gray-600 text-xs">Confidence Score</span>
                    <div className="flex items-center gap-2">
                      <div className="w-24 bg-dark-bg rounded-full h-1.5 overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-gold-dark to-gold rounded-full transition-all duration-300"
                          style={{ width: `${confidPercent}%` }}
                        />
                      </div>
                      <span className="text-gold text-xs font-bold">{confidPercent}%</span>
                    </div>
                  </div>
                  <div className="text-gray-700 text-xs">GeoVest · Not investment advice</div>
                </div>

                {/* Empty state */}
                {!eventTitle && !analystNote && bearishSectors.length === 0 && (
                  <p className="text-gray-700 text-xs text-center py-4">
                    Fill in the form on the left to see your brief preview here.
                  </p>
                )}
              </div>
            </div>

            {/* JSON preview */}
            <div className="mt-4 bg-dark-card border border-dark-border rounded-xl p-4">
              <p className="text-xs font-bold tracking-widest uppercase text-gray-600 mb-2">GeoScore Breakdown</p>
              <div className="space-y-1">
                {sliders.map(({ label, value, weight }) => (
                  <div key={label} className="flex items-center justify-between text-xs">
                    <span className="text-gray-600">{label}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-gray-700">{weight}</span>
                      <div className="w-16 bg-dark-bg rounded-full h-1 overflow-hidden">
                        <div className="h-full bg-gold/60 rounded-full" style={{ width: `${value}%` }} />
                      </div>
                      <span className="text-gold text-xs w-6 text-right tabular-nums">{value}</span>
                    </div>
                  </div>
                ))}
                <div className="flex items-center justify-between text-xs pt-2 border-t border-dark-border mt-2">
                  <span className="text-white font-bold">Composite GeoScore™</span>
                  <span className={`font-bold text-base ${scoreStyle.color}`}>{geoScore}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── AI DRAFT REVIEW QUEUE ── */}
        {(draftsLoaded) && (
          <div className="mt-8 bg-dark-card border border-dark-border rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-xs font-bold tracking-widest uppercase text-gold">AI Draft Review Queue</h2>
                <p className="text-gray-600 text-xs mt-0.5">
                  {pendingDrafts.length} pending draft{pendingDrafts.length !== 1 ? 's' : ''} — approve, edit, or discard before publishing
                </p>
              </div>
              <button onClick={loadPendingDrafts} className="text-gray-600 hover:text-gold text-xs transition-colors">
                ↻ Refresh
              </button>
            </div>

            {pendingDrafts.length === 0 ? (
              <div className="py-8 border border-dashed border-dark-border rounded-xl text-center">
                <p className="text-gray-700 text-sm">No pending drafts</p>
                <p className="text-gray-800 text-xs mt-1">Use &ldquo;Analyze &amp; Draft Briefs&rdquo; below to generate AI drafts from headlines</p>
              </div>
            ) : (
              <div className="space-y-4">
                {pendingDrafts.map(draft => {
                  const gs = draft.scores.geoScore
                  const geoColor = gs >= 70 ? 'text-red-400' : gs >= 40 ? 'text-gold' : 'text-emerald-400'
                  const geoBorder = gs >= 70 ? 'bg-red-500/10 border-red-500/25' : gs >= 40 ? 'bg-gold/10 border-gold/25' : 'bg-emerald-500/10 border-emerald-500/25'
                  return (
                    <div key={draft.id} className="border border-dark-border rounded-xl overflow-hidden">
                      {/* Source headline */}
                      {draft.sourceHeadline && (
                        <div className="bg-gold/5 border-b border-gold/15 px-4 py-2 flex items-start gap-2">
                          <span className="text-gold text-[10px] font-bold tracking-widest uppercase flex-shrink-0 mt-0.5">Source</span>
                          <p className="text-gray-400 text-xs leading-snug">{draft.sourceHeadline}</p>
                        </div>
                      )}

                      <div className="p-4">
                        {/* Header */}
                        <div className="flex items-start justify-between gap-3 mb-2">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap mb-1.5">
                              <span className="text-[10px] font-bold tracking-widest uppercase text-gray-500 bg-dark-elevated border border-dark-border rounded px-2 py-0.5">
                                {draft.eventType}
                              </span>
                              <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                                draft.severity === 'Critical' ? 'text-red-400 bg-red-500/10 border-red-500/20' :
                                draft.severity === 'High' ? 'text-orange-400 bg-orange-500/10 border-orange-500/20' :
                                draft.severity === 'Medium' ? 'text-gold bg-gold/10 border-gold/20' :
                                'text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
                              }`}>
                                {draft.severity}
                              </span>
                            </div>
                            <h3 className="text-white font-semibold text-sm leading-snug">{draft.eventTitle}</h3>
                          </div>
                          <div className={`flex-shrink-0 text-center rounded-lg px-3 py-2 border min-w-[60px] ${geoBorder}`}>
                            <div className={`font-serif text-2xl font-bold leading-none ${geoColor}`}>{gs}</div>
                            <div className="text-gray-700 text-[9px] mt-0.5">GeoScore</div>
                          </div>
                        </div>

                        {/* Summary */}
                        <p className="text-gray-400 text-xs leading-relaxed mb-3 border-l-2 border-gold/20 pl-2.5 italic">{draft.summary}</p>

                        {/* Sectors */}
                        <div className="flex flex-wrap gap-1.5 mb-2.5">
                          {draft.bearishSectors.map((s, i) => (
                            <span key={i} className="text-[10px] bg-red-500/10 border border-red-500/20 text-red-400 rounded px-1.5 py-0.5">↓ {s}</span>
                          ))}
                          {draft.bullishSectors.map((s, i) => (
                            <span key={i} className="text-[10px] bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded px-1.5 py-0.5">↑ {s}</span>
                          ))}
                        </div>

                        {/* Stocks */}
                        <div className="flex flex-wrap gap-1.5 mb-3">
                          {draft.stocks.map((s, i) => (
                            <span key={i} className={`text-[10px] font-bold border rounded px-2 py-0.5 ${
                              s.direction === 'up' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-red-500/10 border-red-500/20 text-red-400'
                            }`}>
                              {s.direction === 'up' ? '▲' : '▼'} {s.symbol}
                            </span>
                          ))}
                        </div>

                        {/* Impact chain */}
                        {draft.impactChain.length > 0 && (
                          <div className="flex items-center gap-1.5 flex-wrap mb-3">
                            {draft.impactChain.map((step, i) => (
                              <div key={i} className="flex items-center gap-1.5">
                                <span className="bg-dark-bg border border-dark-border text-gray-400 text-[10px] px-2 py-1 rounded max-w-[140px] truncate">{step}</span>
                                {i < draft.impactChain.length - 1 && <span className="text-gold text-xs font-bold">→</span>}
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Analyst note */}
                        <div className="bg-dark-bg border border-dark-border rounded-lg px-3 py-2.5 mb-4">
                          <div className="flex items-center gap-1.5 mb-1">
                            <span className="text-gold text-[10px]">✍</span>
                            <span className="text-gold text-[10px] font-bold tracking-widest uppercase">Analyst Note</span>
                          </div>
                          <p className="text-gray-300 text-xs leading-relaxed">&ldquo;{draft.analystNote}&rdquo;</p>
                          {draft.historicalAnalog && (
                            <p className="text-gray-600 text-[10px] mt-1.5">Similar to: {draft.historicalAnalog}</p>
                          )}
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => approveDraft(draft.id)}
                            className="flex-1 py-2 bg-emerald-500/15 border border-emerald-500/35 text-emerald-400 text-xs font-bold rounded-lg hover:bg-emerald-500/25 transition-colors"
                          >
                            ✓ Approve &amp; Publish
                          </button>
                          <button
                            onClick={() => editDraft(draft)}
                            className="flex-1 py-2 bg-gold/10 border border-gold/30 text-gold text-xs font-bold rounded-lg hover:bg-gold/20 transition-colors"
                          >
                            ✎ Edit
                          </button>
                          <button
                            onClick={() => discardDraft(draft.id)}
                            className="flex-1 py-2 bg-dark-elevated border border-dark-border text-gray-600 text-xs font-bold rounded-lg hover:border-red-500/30 hover:text-red-400 transition-colors"
                          >
                            ✕ Discard
                          </button>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )}

        {/* ── AI NEWS FEED ── */}
        <div className="mt-8 bg-dark-card border border-dark-border rounded-xl p-5">
          <div className="flex items-center justify-between mb-1">
            <div>
              <h2 className="text-xs font-bold tracking-widest uppercase text-gold">AI News Feed</h2>
              <p className="text-gray-600 text-xs mt-0.5">Live geopolitical &amp; market headlines — Stage 1 of AI brief automation</p>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <button
                onClick={fetchNews}
                disabled={newsFetching || analyzing}
                className="flex items-center gap-2 px-4 py-2 bg-dark-elevated border border-dark-border text-gray-300 font-bold text-xs rounded-lg hover:border-gold/40 hover:text-gold transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {newsFetching ? (
                  <>
                    <span className="w-3 h-3 border-2 border-gray-600 border-t-gray-300 rounded-full animate-spin" />
                    Fetching…
                  </>
                ) : (
                  <>⚡ Fetch News</>
                )}
              </button>
              <button
                onClick={analyzeAndDraft}
                disabled={analyzing || newsFetching || newsArticles.length === 0}
                className="flex items-center gap-2 px-4 py-2 bg-gold text-dark-bg font-bold text-xs rounded-lg hover:bg-gold-light transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {analyzing ? (
                  <>
                    <span className="w-3 h-3 border-2 border-dark-bg/40 border-t-dark-bg rounded-full animate-spin" />
                    Analyzing…
                  </>
                ) : (
                  <>✦ Analyze &amp; Draft Briefs</>
                )}
              </button>
            </div>
          </div>

          {(newsError || analyzeResult) && (
            <div className={`mt-4 p-3 rounded-lg text-xs ${
              newsError
                ? 'bg-red-500/10 border border-red-500/25 text-red-400'
                : analyzeResult.startsWith('Error')
                ? 'bg-red-500/10 border border-red-500/25 text-red-400'
                : 'bg-emerald-500/10 border border-emerald-500/25 text-emerald-400'
            }`}>
              {newsError || analyzeResult}
            </div>
          )}

          {!newsFetched && !newsFetching && !newsError && (
            <div className="mt-4 py-8 border border-dashed border-dark-border rounded-xl text-center">
              <p className="text-gray-700 text-sm">Click &ldquo;Fetch Latest News&rdquo; to pull live headlines</p>
              <p className="text-gray-800 text-xs mt-1">Filtered for: crude · war · sanctions · Fed · tariff · China — category: business, politics</p>
            </div>
          )}

          {newsFetched && newsArticles.length === 0 && !newsError && (
            <div className="mt-4 py-6 text-center">
              <p className="text-gray-600 text-sm">No matching headlines at the moment.</p>
            </div>
          )}

          {newsArticles.length > 0 && (
            <div className="mt-4 divide-y divide-dark-border">
              {newsArticles.map((article, i) => (
                <div key={i} className="py-3.5 flex items-start gap-4">
                  <span className="font-serif text-gold text-sm font-bold flex-shrink-0 w-5 text-right mt-0.5">{i + 1}</span>
                  <div className="min-w-0 flex-1">
                    <a
                      href={article.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-white text-sm font-medium leading-snug hover:text-gold transition-colors line-clamp-2"
                    >
                      {article.title}
                    </a>
                    {article.description && (
                      <p className="text-gray-600 text-xs mt-1 leading-relaxed line-clamp-2">{article.description}</p>
                    )}
                    <div className="flex items-center gap-3 mt-1.5">
                      <span className="text-gray-500 text-[11px] font-medium">{article.source}</span>
                      {article.pubDate && (
                        <>
                          <span className="text-dark-border text-xs">·</span>
                          <span className="text-gray-700 text-[11px]">{formatPubDate(article.pubDate)}</span>
                        </>
                      )}
                    </div>
                  </div>
                  {article.link && (
                    <a
                      href={article.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-shrink-0 text-gray-700 hover:text-gold transition-colors text-base mt-0.5"
                      aria-label="Open article"
                    >
                      ↗
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  )
}
