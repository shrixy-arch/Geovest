const steps = [
  {
    num: '01',
    icon: '🌍',
    title: 'Event Detected',
    desc: 'A geopolitical event is detected globally — diplomatic tensions, sanctions, military conflict, trade disputes, or election outcomes.',
    detail: 'Monitoring 200+ live global sources 24/7',
  },
  {
    num: '02',
    icon: '🧠',
    title: 'GeoVest Analyses Impact',
    desc: 'Our AI engine maps the event to Indian market sectors, calculates the GeoScore™ (0–100), and identifies affected stocks and supply chains.',
    detail: 'GeoScore™ + Sector Mapping + FII flow analysis',
  },
  {
    num: '03',
    icon: '📩',
    title: 'You Get Clarity',
    desc: 'You receive a clear, plain-language brief: what happened, which sectors are affected, what to watch, and what our analysts predict.',
    detail: 'Brief delivered in under 2 minutes',
  },
]

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="py-24 px-4 sm:px-6 lg:px-8 bg-dark-bg">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-16">
          <p className="text-gold text-xs font-bold tracking-widest uppercase mb-4">Process</p>
          <h2 className="font-serif text-4xl sm:text-5xl font-bold text-white mb-4">
            From{' '}
            <span className="gold-gradient">Confusion to Clarity</span>
            {' '}in 3 Steps
          </h2>
          <p className="text-gray-400 text-lg max-w-lg mx-auto">
            No financial background required. No jargon. Just the signal.
          </p>
        </div>

        {/* Steps */}
        <div className="relative">
          {/* Connector line */}
          <div className="hidden lg:block absolute top-16 left-1/2 -translate-x-1/2 w-full max-w-3xl h-px bg-gradient-to-r from-transparent via-gold/30 to-transparent" />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {steps.map((s, i) => (
              <div key={i} className="flex flex-col items-center text-center relative">
                {/* Number bubble */}
                <div className="relative z-10 w-16 h-16 rounded-full border-2 border-gold/40 bg-dark-bg flex items-center justify-center mb-6">
                  <span className="text-2xl">{s.icon}</span>
                  <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-gold text-dark-bg text-xs font-bold flex items-center justify-center">
                    {i + 1}
                  </span>
                </div>

                <div className="bg-dark-card border border-dark-border rounded-xl p-6 w-full card-hover">
                  <div className="text-gray-600 text-xs font-bold font-serif mb-2">{s.num}</div>
                  <h3 className="text-white font-semibold text-lg mb-3">{s.title}</h3>
                  <p className="text-gray-400 text-sm leading-relaxed mb-4">{s.desc}</p>
                  <div className="flex items-center justify-center gap-2 bg-gold/5 border border-gold/15 rounded-lg px-3 py-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-gold" />
                    <span className="text-gold text-xs font-medium">{s.detail}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
