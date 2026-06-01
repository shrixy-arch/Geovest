'use client'

import { useState } from 'react'
import { addToWaitlist } from '@/lib/supabase'

export default function Waitlist() {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [errMsg, setErrMsg] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!email) return
    setStatus('loading')
    setErrMsg('')
    try {
      await addToWaitlist(email)
      setStatus('success')
      setEmail('')
    } catch (err: unknown) {
      setStatus('error')
      const message = err instanceof Error ? err.message : 'Something went wrong. Please try again.'
      setErrMsg(message)
    }
  }

  return (
    <section id="waitlist" className="py-24 px-4 sm:px-6 lg:px-8 bg-dark-card border-t border-dark-border">
      <div className="max-w-2xl mx-auto text-center">
        {/* Glow */}
        <div className="relative">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-64 bg-gold/6 blur-[80px] rounded-full pointer-events-none" />
        </div>

        <p className="text-gold text-xs font-bold tracking-widest uppercase mb-4 relative">Early Access</p>
        <h2 className="font-serif text-4xl sm:text-5xl font-bold text-white mb-4 relative">
          Get Early Access —{' '}
          <span className="gold-gradient">Free</span>
        </h2>
        <p className="text-gray-400 text-lg mb-10 relative">
          Join <strong className="text-white">500+ investors</strong> already on the waitlist.
          Be first when GeoVest launches.
        </p>

        {status === 'success' ? (
          <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-2xl px-8 py-10">
            <div className="text-5xl mb-4">✓</div>
            <h3 className="text-emerald-400 font-semibold text-xl mb-2">You&apos;re on the list!</h3>
            <p className="text-gray-400 text-sm">We&apos;ll email you as soon as early access opens.</p>
          </div>
        ) : (
          <>
            <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 relative">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                required
                disabled={status === 'loading'}
                className="flex-1 bg-dark-elevated border border-dark-border rounded-xl px-5 py-4 text-white placeholder-gray-600 text-sm outline-none focus:border-gold/50 transition-colors disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={status === 'loading'}
                className="bg-gold text-dark-bg font-bold text-sm px-8 py-4 rounded-xl hover:bg-gold-light transition-all hover:shadow-[0_0_32px_#D4AF3750] active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed whitespace-nowrap"
              >
                {status === 'loading' ? 'Joining...' : 'Join Waitlist →'}
              </button>
            </form>

            {status === 'error' && (
              <p className="text-red-400 text-sm mt-3">{errMsg}</p>
            )}

            <p className="text-gray-600 text-xs mt-5">
              No spam. No credit card. Just early access.
            </p>
          </>
        )}
      </div>
    </section>
  )
}
