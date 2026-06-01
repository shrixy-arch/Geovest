import { NextResponse } from 'next/server'

type NewsDataArticle = {
  article_id?: string
  title?: string
  description?: string
  link?: string
  pubDate?: string
  source_id?: string
  source_name?: string
}

export async function GET() {
  const apiKey = process.env.NEWSDATA_API_KEY
  if (!apiKey) {
    return NextResponse.json({ error: 'NEWSDATA_API_KEY not configured' }, { status: 500 })
  }

  const url = new URL('https://newsdata.io/api/1/latest')
  url.searchParams.set('apikey', apiKey)
  url.searchParams.set('q', 'crude OR war OR sanctions OR Fed OR tariff OR China')
  url.searchParams.set('language', 'en')
  url.searchParams.set('category', 'business,top,politics')
  url.searchParams.set('size', '10')

  let res: Response
  try {
    res = await fetch(url.toString(), { next: { revalidate: 300 } })
  } catch (err) {
    return NextResponse.json({ error: `Network error: ${String(err)}` }, { status: 502 })
  }

  if (!res.ok) {
    const text = await res.text()
    return NextResponse.json({ error: `NewsData API error ${res.status}: ${text}` }, { status: 502 })
  }

  const data = await res.json()

  if (data.status !== 'success') {
    return NextResponse.json({ error: data.message ?? 'NewsData returned non-success status' }, { status: 502 })
  }

  const articles = (data.results ?? []).map((a: NewsDataArticle) => ({
    title: a.title ?? '(no title)',
    description: a.description ?? '',
    source: a.source_name ?? a.source_id ?? 'Unknown',
    link: a.link ?? '',
    pubDate: a.pubDate ?? '',
  }))

  return NextResponse.json({ articles })
}
