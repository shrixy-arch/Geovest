import { createClient, SupabaseClient } from '@supabase/supabase-js'

const url = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? '').trim()
const key = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '').trim()

const isConfigured = url.startsWith('https://') && key.length > 10

// null when env vars are not yet configured
export const supabase: SupabaseClient | null = isConfigured
  ? createClient(url, key)
  : null

if (!isConfigured) {
  console.warn('[Supabase] Client not initialized — check NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local')
}

// ─── Waitlist ─────────────────────────────────────────────────────────────────

export async function addToWaitlist(email: string): Promise<void> {
  if (!email || !email.includes('@')) {
    throw new Error('Please enter a valid email address.')
  }
  if (!supabase) {
    await new Promise((resolve) => setTimeout(resolve, 1000))
    console.log('[Supabase] Waitlist signup (offline):', email)
    return
  }
  const { error } = await supabase.from('emails').insert({ email })
  if (error) throw new Error(error.message)
}

export async function getWaitlistCount(): Promise<number> {
  if (!supabase) return 500
  const { count, error } = await supabase
    .from('emails')
    .select('*', { count: 'exact', head: true })
  if (error) return 500
  return count ?? 500
}
