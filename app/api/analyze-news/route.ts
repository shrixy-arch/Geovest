import { NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { knowledgeGraph, EVENT_TYPES } from '@/data/knowledgeGraph'
import { supabase } from '@/lib/supabase'

type Headline = { title: string; description: string }

function buildKGContext(): string {
  return EVENT_TYPES.map((type) => {
    const data = knowledgeGraph[type]
    return `${type}:
  Bearish: ${data.bearishSectors.join(', ')}
  Bullish: ${data.bullishSectors.join(', ')}
  Key stocks: ${data.keyStocks.map((s) => `${s.symbol}(${s.direction})`).join(', ')}`
  }).join('\n\n')
}

const SYSTEM_PROMPT = `You are a senior equity analyst specializing in how global geopolitical and macro events affect INDIAN capital markets (NSE/BSE).

You will receive a numbered list of news headlines. Your task:

1. FILTER: Ignore headlines with no real impact on Indian markets — skip sports, celebrity, entertainment, purely local foreign politics unrelated to India, and lifestyle content. Only keep headlines about geopolitics, commodities, currencies, central banks, trade wars, technology disruption, or global macroeconomics.

2. MAP: For each relevant headline, assign it to EXACTLY ONE of these 9 event types:
${EVENT_TYPES.join(' | ')}

3. ANALYZE: Draft a structured brief grounded in the following knowledge graph:

${buildKGContext()}

OUTPUT RULES:
- Return ONLY a valid JSON array. No markdown fences, no preamble, no explanation after the array.
- If no headlines are relevant to Indian markets, return exactly: []
- Each array element must have ALL of these exact keys:

{
  "event_title": "Concise title framed from India-market perspective",
  "event_type": "Must exactly match one of the 9 types above",
  "severity": "Low | Medium | High | Critical",
  "summary": "One sentence capturing the India-market angle only",
  "bearish_sectors": ["sectors from knowledge graph for this event type"],
  "bullish_sectors": ["sectors from knowledge graph for this event type"],
  "stocks": [{"symbol": "string", "direction": "up | down"}],
  "scores": {
    "severityScore": 0-100,
    "indiaScore": 0-100,
    "shockScore": 0-100,
    "persistScore": 0-100,
    "confidScore": 0-100
  },
  "geo_score": integer computed as round(severityScore*0.3 + indiaScore*0.25 + shockScore*0.2 + persistScore*0.15 + confidScore*0.1),
  "impact_chain": ["Step 1 global event", "Step 2", "Step 3", "Step 4", "Step 5 Indian market outcome"],
  "analyst_note": "2-3 sentences, plain English, India-specific portfolio angle",
  "historical_analog": "A comparable past event e.g. Aramco attack Sep 2019",
  "source_headline": "The exact original headline this brief is based on"
}`

export async function POST(request: Request) {
  const apiKey = process.env.ANTHROPIC_API_KEY
  if (!apiKey) {
    return NextResponse.json({ error: 'ANTHROPIC_API_KEY not configured' }, { status: 500 })
  }
  if (!supabase) {
    return NextResponse.json({ error: 'Supabase not configured' }, { status: 500 })
  }

  let headlines: Headline[]
  try {
    const body = await request.json()
    headlines = body.headlines
    if (!Array.isArray(headlines) || headlines.length === 0) {
      return NextResponse.json({ error: 'headlines array is required and must not be empty' }, { status: 400 })
    }
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const userMessage = headlines
    .map((h, i) => `${i + 1}. ${h.title}${h.description ? `\n   ${h.description}` : ''}`)
    .join('\n\n')

  const client = new Anthropic({ apiKey })

  let rawContent: string
  try {
    const message = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 4096,
      system: SYSTEM_PROMPT,
      messages: [{ role: 'user', content: `Analyze these headlines:\n\n${userMessage}` }],
    })
    rawContent = message.content[0].type === 'text' ? message.content[0].text : ''
  } catch (err) {
    console.error('[Anthropic] API error:', err)
    return NextResponse.json({ error: `Anthropic API error: ${String(err)}` }, { status: 502 })
  }

  let drafts: Record<string, unknown>[]
  try {
    const cleaned = rawContent.replace(/^```(?:json)?\s*/m, '').replace(/\s*```\s*$/m, '').trim()
    const parsed = JSON.parse(cleaned)
    if (!Array.isArray(parsed)) throw new Error('Response is not a JSON array')
    drafts = parsed
  } catch (err) {
    console.error('[Anthropic] JSON parse failed:', err, '\nRaw:', rawContent.slice(0, 500))
    return NextResponse.json(
      { error: 'Claude returned unparseable JSON', raw: rawContent.slice(0, 500) },
      { status: 502 }
    )
  }

  if (drafts.length === 0) {
    return NextResponse.json({ saved: 0, total: 0, message: 'No India-relevant headlines found in this batch' })
  }

  const now = new Date().toISOString()
  let saved = 0
  const errors: string[] = []

  for (const draft of drafts) {
    const id = `ai_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`
    const scores = (draft.scores ?? {}) as Record<string, number>

    const { error } = await supabase.from('briefs').insert({
      id,
      event_title:        draft.event_title ?? '',
      event_type:         draft.event_type ?? '',
      event_date:         now.split('T')[0],
      severity:           draft.severity ?? 'Medium',
      summary:            draft.summary ?? '',
      bearish_sectors:    draft.bearish_sectors ?? [],
      bullish_sectors:    draft.bullish_sectors ?? [],
      stocks:             draft.stocks ?? [],
      scores: {
        severityScore: scores.severityScore ?? 50,
        indiaScore:    scores.indiaScore ?? 50,
        shockScore:    scores.shockScore ?? 50,
        persistScore:  scores.persistScore ?? 50,
        confidScore:   scores.confidScore ?? 50,
      },
      impact_chain:       draft.impact_chain ?? [],
      analyst_note:       draft.analyst_note ?? '',
      analyst_confidence: 'Medium',
      historical_analog:  draft.historical_analog ?? '',
      geo_score:          draft.geo_score ?? 50,
      source_headline:    draft.source_headline ?? '',
      status:             'pending',
      created_at:         now,
    })

    if (error) {
      console.error('[Supabase] Failed to save AI draft:', id, error.message)
      errors.push(error.message)
    } else {
      saved++
    }
  }

  return NextResponse.json({
    saved,
    total: drafts.length,
    ...(errors.length > 0 ? { errors } : {}),
  })
}
