const features = [
  {
    badge: 'GeoFeed™',
    icon: '🌐',
    title: 'Real-Time Geopolitical Feed',
    desc: 'Curated geopolitical events tagged by region, sector, and severity. Filtered for Indian market relevance — no noise.',
    color: 'from-blue-500/10 to-transparent',
    border: 'border-blue-500/20',
  },
  {
    badge: 'GeoScore™',
    icon: '📊',
    title: 'Proprietary Market Stress Index',
    desc: 'A 0–100 score for every event — instantly know severity, expected volatility, and Indian market exposure.',
    color: 'from-gold/10 to-transparent',
    border: 'border-gold/20',
  },
  {
    badge: 'Heatmap',
    icon: '🗺️',
    title: 'Market Impact Dashboard',
    desc: 'Visual Nifty sectoral heatmap tied to live events. See which sectors are bullish or bearish in real time.',
    color: 'from-emerald-500/10 to-transparent',
    border: 'border-emerald-500/20',
  },
  {
    badge: 'Predictions',
    icon: '🎯',
    title: 'Impact Predictions',
    desc: "Analyst team directional calls with confidence scores on how events move Indian stocks — before the market prices it in.",
    color: 'from-purple-500/10 to-transparent',
    border: 'border-purple-500/20',
  },
  {
    badge: 'Execution',
    icon: '⚡',
    title: 'Broker Integration',
    desc: 'One-click invest via Zerodha, Groww, and Angel One with pre-filled trade suggestions based on the event analysis.',
    color: 'from-orange-500/10 to-transparent',
    border: 'border-orange-500/20',
  },
]

export default function Features() {
  return (
    <section id="features" className="py-24 px-4 sm:px-6 lg:px-8 bg-dark-card border-t border-dark-border">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-16">
          <p className="text-gold text-xs font-bold tracking-widest uppercase mb-4">Solution</p>
          <h2 className="font-serif text-4xl sm:text-5xl font-bold text-white mb-4">
            One Platform. Every Event.{' '}
            <span className="gold-gradient">Every Market.</span>
          </h2>
          <p className="text-gray-400 text-lg max-w-xl mx-auto">
            GeoVest is the Bloomberg Terminal for the Indian retail investor — at 1% of the cost.
          </p>
        </div>

        {/* Top 3 cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-5">
          {features.slice(0, 3).map((f, i) => (
            <FeatureCard key={i} f={f} />
          ))}
        </div>

        {/* Bottom 2 cards centered */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 max-w-2xl lg:max-w-none mx-auto lg:grid-cols-2 lg:mx-auto" style={{ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', maxWidth: '860px' }}>
          {features.slice(3).map((f, i) => (
            <FeatureCard key={i} f={f} />
          ))}
        </div>
      </div>
    </section>
  )
}

function FeatureCard({ f }: { f: (typeof features)[0] }) {
  return (
    <div
      className={`relative bg-gradient-to-br ${f.color} bg-dark-elevated border ${f.border} rounded-xl p-7 card-hover overflow-hidden`}
    >
      <div className="absolute top-0 right-0 w-32 h-32 rounded-full bg-white/2 blur-2xl pointer-events-none" />
      <div className="text-3xl mb-4">{f.icon}</div>
      <div className="inline-block bg-dark-bg/60 border border-white/10 text-xs font-bold text-gray-400 px-2.5 py-1 rounded-full mb-3 tracking-wide uppercase">
        {f.badge}
      </div>
      <h3 className="text-white font-semibold text-base mb-2">{f.title}</h3>
      <p className="text-gray-400 text-sm leading-relaxed">{f.desc}</p>
    </div>
  )
}
