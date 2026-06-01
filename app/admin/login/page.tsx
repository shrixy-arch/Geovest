'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function AdminLoginPage() {
  const router = useRouter()
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const res = await fetch('/api/admin-login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    })

    if (res.ok) {
      router.push('/admin')
      router.refresh()
    } else {
      const { error: msg } = await res.json()
      setError(msg ?? 'Incorrect password.')
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-dark-bg flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-8">
          <span className="font-serif text-3xl font-bold text-gold">GeoVest</span>
          <p className="text-gray-600 text-xs tracking-widest uppercase mt-2">Admin Access</p>
        </div>

        <div className="bg-dark-card border border-dark-border rounded-2xl p-8">
          <h1 className="text-white font-semibold text-lg mb-1">Enter password</h1>
          <p className="text-gray-600 text-sm mb-6">This area is restricted to internal use only.</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              required
              autoFocus
              disabled={loading}
              className="w-full bg-dark-elevated border border-dark-border rounded-xl px-4 py-3 text-white placeholder-gray-700 text-sm focus:outline-none focus:border-gold/50 transition-colors disabled:opacity-50"
            />

            {error && (
              <p className="text-red-400 text-sm">{error}</p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gold text-dark-bg font-bold text-sm py-3 rounded-xl hover:bg-gold-light transition-all disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? 'Verifying…' : 'Enter'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
