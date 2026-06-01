const tickers = [
  { symbol: 'RELIANCE', price: '₹2,847.50', change: '+1.20%', up: true },
  { symbol: 'TCS', price: '₹3,412.80', change: '+0.83%', up: true },
  { symbol: 'HDFCBANK', price: '₹1,620.40', change: '-0.41%', up: false },
  { symbol: 'INFY', price: '₹1,498.25', change: '+1.54%', up: true },
  { symbol: 'HPCL', price: '₹312.45', change: '-2.10%', up: false },
  { symbol: 'BPCL', price: '₹398.70', change: '-1.82%', up: false },
  { symbol: 'HINDUNILVR', price: '₹2,640.10', change: '-0.19%', up: false },
  { symbol: 'ONGC', price: '₹198.60', change: '+2.43%', up: true },
  { symbol: 'HAL', price: '₹4,210.00', change: '+3.67%', up: true },
  { symbol: 'BEL', price: '₹198.30', change: '+2.91%', up: true },
]

const doubled = [...tickers, ...tickers]

export default function Hero() {
  return (
    <section className="relative min-h-screen flex flex-col items-center justify-center pt-16 overflow-hidden">
      {/* Background radial */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[600px] rounded-full bg-gold/5 blur-[120px]" />
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-gold/20 to-transparent" />
      </div>

      <div className="relative z-10 text-center px-4 sm:px-6 max-w-5xl mx-auto">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 bg-gold/10 border border-gold/25 rounded-full px-4 py-1.5 mb-8">
          <span className="w-2 h-2 rounded-full bg-gold animate-pulse" />
          <span className="text-gold text-xs font-bold tracking-widest uppercase">
            India&apos;s First Geopolitical Intelligence Platform
          </span>
        </div>

        {/* Headline */}
        <h1 className="font-serif text-5xl sm:text-6xl lg:text-7xl font-bold leading-[1.08] tracking-tight mb-6">
          <span className="gold-gradient">India&apos;s First</span>
          <br />
          <span className="text-white">Geopolitical Intelligence</span>
          <br />
          <span className="text-white">Platform</span>
        </h1>

        {/* Subheadline */}
        <p className="text-gray-300 text-lg sm:text-xl max-w-2xl mx-auto mb-4 leading-relaxed">
          GeoVest translates global events into market opportunities for every Indian investor
        </p>

        {/* Value prop */}
        <p className="text-gold/80 text-base font-medium mb-10 italic">
          &ldquo;When the world moves, your portfolio should too.&rdquo;
        </p>

        {/* CTAs */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
          <a
            href="#waitlist"
            className="bg-gold text-dark-bg font-bold text-sm px-8 py-4 rounded-lg hover:bg-gold-light transition-all duration-200 hover:shadow-[0_0_32px_#D4AF3750] active:scale-95"
          >
            Join Waitlist Free
          </a>
          <a
            href="#how-it-works"
            className="border border-white/20 text-white font-semibold text-sm px-8 py-4 rounded-lg hover:border-gold/50 hover:bg-white/5 transition-all duration-200 active:scale-95"
          >
            See How It Works
          </a>
        </div>

        {/* Hashtags */}
        <div className="flex gap-3 justify-center mb-16">
          <span className="text-gray-500 text-xs font-medium">#GeopoliticsToGrowth</span>
          <span className="text-gray-600">·</span>
          <span className="text-gray-500 text-xs font-medium">#ConfusionToClarity</span>
        </div>
      </div>

      {/* Ticker */}
      <div className="w-full relative border-t border-b border-dark-border bg-dark-card/60 backdrop-blur-sm overflow-hidden">
        {/* Fade edges */}
        <div className="absolute left-0 top-0 bottom-0 w-20 z-10 bg-gradient-to-r from-dark-card to-transparent pointer-events-none" />
        <div className="absolute right-0 top-0 bottom-0 w-20 z-10 bg-gradient-to-l from-dark-card to-transparent pointer-events-none" />

        <div className="flex animate-marquee">
          {doubled.map((t, i) => (
            <div
              key={i}
              className="flex items-center gap-3 px-8 py-4 border-r border-dark-border whitespace-nowrap flex-shrink-0"
            >
              <span className="text-white text-sm font-bold">{t.symbol}</span>
              <span className="text-gray-500 text-sm">{t.price}</span>
              <span className={`text-sm font-semibold ${t.up ? 'text-emerald-400' : 'text-red-400'}`}>
                {t.change}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
