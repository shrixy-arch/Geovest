export default function SampleAnalysis() {
  return (
    <section className="py-24 px-4 sm:px-6 lg:px-8 bg-dark-card border-t border-dark-border">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-14">
          <p className="text-gold text-xs font-bold tracking-widest uppercase mb-4">Live Example</p>
          <h2 className="font-serif text-4xl sm:text-5xl font-bold text-white mb-4">
            What a GeoVest Brief{' '}
            <span className="gold-gradient">Looks Like</span>
          </h2>
          <p className="text-gray-400 text-lg max-w-lg mx-auto">
            Real intelligence. Plain language. Delivered before the market moves.
          </p>
        </div>

        {/* Card */}
        <div className="max-w-3xl mx-auto bg-dark-elevated border-2 border-gold/40 rounded-2xl overflow-hidden gold-border-glow">
          {/* Card header */}
          <div className="bg-gradient-to-r from-gold/10 to-transparent border-b border-gold/20 px-6 py-5 flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                <span className="text-red-400 text-xs font-bold tracking-widest uppercase">LIVE BRIEF</span>
              </div>
              <h3 className="text-white font-semibold text-lg">Iran–Israel Escalation — March 2025</h3>
              <p className="text-gray-400 text-xs mt-1">Detected 14 Mar 2025, 09:42 IST · Updated 2 min ago</p>
            </div>
            {/* GeoScore */}
            <div className="flex-shrink-0 text-center bg-dark-bg/80 border border-red-500/30 rounded-xl px-5 py-3">
              <div className="font-serif text-3xl font-bold text-red-400">82</div>
              <div className="text-gray-400 text-xs">/100</div>
              <div className="text-red-400 text-xs font-bold tracking-wider uppercase mt-1">HIGH IMPACT</div>
              <div className="text-gray-600 text-xs mt-0.5">GeoScore™</div>
            </div>
          </div>

          <div className="p-6 space-y-6">
            {/* Sectors */}
            <div>
              <h4 className="text-gray-400 text-xs font-bold tracking-widest uppercase mb-3">Sectors Affected</h4>
              <div className="flex flex-wrap gap-2">
                {[
                  { label: 'Oil & Gas', sentiment: 'BEARISH', color: 'bg-red-500/10 border-red-500/30 text-red-400' },
                  { label: 'Aviation', sentiment: 'BEARISH', color: 'bg-red-500/10 border-red-500/30 text-red-400' },
                  { label: 'Defence PSUs', sentiment: 'BULLISH', color: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' },
                ].map((s) => (
                  <div key={s.label} className={`flex items-center gap-2 border rounded-lg px-3 py-2 ${s.color}`}>
                    <span className="font-semibold text-sm">{s.label}</span>
                    <span className={`text-xs font-bold`}>{s.sentiment === 'BEARISH' ? '↓' : '↑'} {s.sentiment}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Stocks to watch */}
            <div>
              <h4 className="text-gray-400 text-xs font-bold tracking-widest uppercase mb-3">Stocks to Watch</h4>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {[
                  { symbol: 'HPCL', dir: 'down' },
                  { symbol: 'BPCL', dir: 'down' },
                  { symbol: 'IndiGo', dir: 'down' },
                  { symbol: 'HAL', dir: 'up' },
                  { symbol: 'BEL', dir: 'up' },
                ].map((s) => (
                  <div
                    key={s.symbol}
                    className={`text-center border rounded-lg px-3 py-2.5 ${
                      s.dir === 'up'
                        ? 'bg-emerald-500/8 border-emerald-500/25 text-emerald-300'
                        : 'bg-red-500/8 border-red-500/25 text-red-300'
                    }`}
                  >
                    <div className="font-bold text-sm">{s.symbol}</div>
                    <div className="text-xs mt-0.5">{s.dir === 'up' ? '▲' : '▼'}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Analyst note */}
            <div className="bg-dark-bg/60 border border-gold/15 rounded-xl p-5">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-gold text-sm">✍</span>
                <h4 className="text-gold text-xs font-bold tracking-widest uppercase">Analyst Note</h4>
              </div>
              <p className="text-gray-300 text-sm leading-relaxed">
                &ldquo;Rising crude above $90 pressures OMC margins. Expect near-term weakness in HPCL and BPCL as subsidy burden increases. Defence PSUs may see renewed institutional interest as India accelerates procurement timelines.&rdquo;
              </p>
            </div>

            {/* Confidence + timestamp */}
            <div className="flex items-center justify-between flex-wrap gap-3 pt-1">
              <div className="flex items-center gap-3">
                <span className="text-gray-500 text-xs">Confidence Score</span>
                <div className="flex items-center gap-2">
                  <div className="w-28 bg-dark-bg rounded-full h-1.5 overflow-hidden">
                    <div className="h-full w-[74%] bg-gradient-to-r from-gold-dark to-gold rounded-full" />
                  </div>
                  <span className="text-gold text-xs font-bold">74%</span>
                </div>
              </div>
              <div className="text-gray-600 text-xs">GeoVest Analytics · Not investment advice</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
