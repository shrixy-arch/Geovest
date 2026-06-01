const problems = [
  {
    icon: '🔗',
    title: 'No Event-to-Stock Link',
    desc: 'No platform connects breaking geopolitical news to Indian stock market impact in real time.',
  },
  {
    icon: '🌊',
    title: 'Information Overload',
    desc: 'Thousands of headlines daily with no context, filtering, or relevance to your portfolio.',
  },
  {
    icon: '💸',
    title: 'Unaffordable Paid Tools',
    desc: 'Bloomberg and similar terminals cost ₹2–3 lakh per year — completely out of reach for retail investors.',
  },
  {
    icon: '🇮🇳',
    title: 'No India-Specific Platform',
    desc: "Global geopolitical tools don't map to Indian market dynamics, supply chains, or regulatory context.",
  },
  {
    icon: '⏱️',
    title: 'Always Reacting Late',
    desc: "By the time news reaches retail investors, the market has already moved. You're always behind.",
  },
  {
    icon: '🧩',
    title: 'Fragmented Ecosystem',
    desc: 'News, analysis, and trade execution live in different apps. No single platform ties them together.',
  },
]

export default function Problem() {
  return (
    <section className="py-24 px-4 sm:px-6 lg:px-8 bg-dark-bg">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-16">
          <p className="text-gold text-xs font-bold tracking-widest uppercase mb-4">The Problem</p>
          <h2 className="font-serif text-4xl sm:text-5xl font-bold text-white mb-4">
            The Gap No One Has Fixed
          </h2>
          <p className="text-gray-400 text-lg max-w-xl mx-auto">
            Indian retail investors are navigating geopolitical chaos with tools built for institutions — or nothing at all.
          </p>
        </div>

        {/* Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {problems.map((p, i) => (
            <div
              key={i}
              className="bg-dark-card border border-dark-border rounded-xl p-6 card-hover hover:shadow-[0_8px_32px_#00000060]"
            >
              <div className="text-3xl mb-4">{p.icon}</div>
              <h3 className="text-white font-semibold text-base mb-2">{p.title}</h3>
              <p className="text-gray-400 text-sm leading-relaxed">{p.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
