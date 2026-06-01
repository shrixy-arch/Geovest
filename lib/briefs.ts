import { supabase } from '@/lib/supabase'

const BRIEFS_KEY = 'geovest_briefs'

export type SavedBrief = {
  id: string
  eventTitle: string
  eventType: string
  eventDate: string
  severity: string
  summary: string
  bearishSectors: string[]
  bullishSectors: string[]
  stocks: { symbol: string; direction: 'up' | 'down' }[]
  scores: {
    severityScore: number
    indiaScore: number
    shockScore: number
    persistScore: number
    confidScore: number
    geoScore: number
  }
  impactChain: string[]
  analystNote: string
  analystConfidence: string
  historicalAnalog: string
  createdAt: string
  status?: 'published' | 'pending'
  sourceHeadline?: string
}

// ─── Supabase (primary storage) ───────────────────────────────────────────────

export async function saveBriefToSupabase(brief: SavedBrief): Promise<boolean> {
  if (!supabase) {
    console.warn('[Supabase] saveBrief skipped — client is null')
    return false
  }
  try {
    const { error } = await supabase.from('briefs').upsert({
      id:                 brief.id,
      event_title:        brief.eventTitle,
      event_type:         brief.eventType,
      event_date:         brief.eventDate,
      severity:           brief.severity,
      summary:            brief.summary,
      bearish_sectors:    brief.bearishSectors,
      bullish_sectors:    brief.bullishSectors,
      stocks:             brief.stocks,
      scores: {
        severityScore: brief.scores.severityScore,
        indiaScore:    brief.scores.indiaScore,
        shockScore:    brief.scores.shockScore,
        persistScore:  brief.scores.persistScore,
        confidScore:   brief.scores.confidScore,
      },
      impact_chain:       brief.impactChain,
      analyst_note:       brief.analystNote,
      analyst_confidence: brief.analystConfidence,
      historical_analog:  brief.historicalAnalog,
      geo_score:          brief.scores.geoScore,
      created_at:         brief.createdAt,
      status:             brief.status ?? 'published',
      source_headline:    brief.sourceHeadline ?? null,
    })
    if (error) {
      console.error('[Supabase] saveBrief error:', error.message, error)
      return false
    }
    console.log('[Supabase] Brief saved:', brief.id)
    return true
  } catch (err) {
    console.error('[Supabase] saveBrief threw:', err)
    return false
  }
}

// statusFilter: 'published' includes rows with NULL status (legacy briefs before the column existed)
export async function getAllBriefsFromSupabase(statusFilter?: 'published' | 'pending'): Promise<SavedBrief[] | null> {
  if (!supabase) {
    console.warn('[Supabase] getAllBriefs skipped — client is null')
    return null
  }
  try {
    let query = supabase
      .from('briefs')
      .select('id, event_title, event_type, event_date, severity, summary, bearish_sectors, bullish_sectors, stocks, scores, impact_chain, analyst_note, analyst_confidence, historical_analog, geo_score, created_at, status, source_headline')

    if (statusFilter === 'pending') {
      query = query.eq('status', 'pending')
    } else if (statusFilter === 'published') {
      query = query.or('status.eq.published,status.is.null')
    }

    const { data, error } = await query.order('created_at', { ascending: false })

    if (error) {
      console.error('[Supabase] getAllBriefs error:', error.message, error)
      return null
    }
    return (data ?? []).map((row) => ({
      id:               row.id,
      eventTitle:       row.event_title,
      eventType:        row.event_type,
      eventDate:        row.event_date,
      severity:         row.severity,
      summary:          row.summary,
      bearishSectors:   row.bearish_sectors,
      bullishSectors:   row.bullish_sectors,
      stocks:           row.stocks,
      scores: {
        ...(row.scores as { severityScore: number; indiaScore: number; shockScore: number; persistScore: number; confidScore: number }),
        geoScore: row.geo_score as number,
      },
      impactChain:      row.impact_chain,
      analystNote:      row.analyst_note,
      analystConfidence: row.analyst_confidence,
      historicalAnalog: row.historical_analog,
      createdAt:        row.created_at,
      status:           (row.status as 'published' | 'pending') ?? 'published',
      sourceHeadline:   row.source_headline ?? undefined,
    }))
  } catch (err) {
    console.error('[Supabase] getAllBriefs threw:', err)
    return null
  }
}

export async function updateBriefStatus(id: string, status: 'published' | 'pending'): Promise<boolean> {
  if (!supabase) return false
  try {
    const { error } = await supabase.from('briefs').update({ status }).eq('id', id)
    if (error) {
      console.error('[Supabase] updateBriefStatus error:', error.message)
      return false
    }
    return true
  } catch (err) {
    console.error('[Supabase] updateBriefStatus threw:', err)
    return false
  }
}

export async function deleteBriefFromSupabase(id: string): Promise<boolean> {
  if (!supabase) return false
  try {
    const { error } = await supabase.from('briefs').delete().eq('id', id)
    if (error) {
      console.error('[Supabase] deleteBrief error:', error.message)
      return false
    }
    return true
  } catch (err) {
    console.error('[Supabase] deleteBrief threw:', err)
    return false
  }
}

// ─── localStorage (offline fallback) ─────────────────────────────────────────

export function getAllBriefs(): SavedBrief[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(BRIEFS_KEY)
    if (!raw) return []
    return JSON.parse(raw) as SavedBrief[]
  } catch {
    return []
  }
}

export function saveBriefToStorage(brief: SavedBrief): void {
  if (typeof window === 'undefined') return
  const existing = getAllBriefs()
  const updated = [brief, ...existing.filter((b) => b.id !== brief.id)]
  localStorage.setItem(BRIEFS_KEY, JSON.stringify(updated))
}

export function deleteBriefFromStorage(id: string): void {
  if (typeof window === 'undefined') return
  const updated = getAllBriefs().filter((b) => b.id !== id)
  localStorage.setItem(BRIEFS_KEY, JSON.stringify(updated))
}

export function timeAgo(isoString: string): string {
  const diff = Date.now() - new Date(isoString).getTime()
  const mins = Math.floor(diff / 60000)
  const hours = Math.floor(mins / 60)
  const days = Math.floor(hours / 24)
  if (days > 0) return `${days} day${days > 1 ? 's' : ''} ago`
  if (hours > 0) return `${hours} hour${hours > 1 ? 's' : ''} ago`
  if (mins > 1) return `${mins} minutes ago`
  return 'Just now'
}
