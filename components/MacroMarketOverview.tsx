// TODO: replace mock data with live API (Alpha Vantage / Twelve Data / Yahoo Finance / etc.)
// Swap MARKET_DATA below — the RegionGroup[] shape is the only contract this component cares about.

type IndexData = {
  name: string
  symbol: string
  value: number
  change: number      // absolute point change
  changePct: number   // percentage change (negative = red)
  prefix?: string     // currency symbol shown before value
}

type RegionGroup = {
  region: string
  indices: IndexData[]
}

const MARKET_DATA: RegionGroup[] = [
  {
    region: 'India',
    indices: [
      { name: 'Nifty 50',    symbol: 'NIFTY',     value: 24532.15, change: -187.30, changePct: -0.76, prefix: '₹' },
      { name: 'Bank Nifty',  symbol: 'BANKNIFTY',  value: 52841.60, change:  342.80, changePct:  0.65, prefix: '₹' },
    ],
  },
  {
    region: 'US',
    indices: [
      { name: 'S&P 500', symbol: 'SPX', value:  5318.86, change:  23.45, changePct:  0.44, prefix: '$' },
      { name: 'Nasdaq',  symbol: 'NDX', value: 18721.30, change: -45.20, changePct: -0.24, prefix: '$' },
      { name: 'SMH',     symbol: 'SMH', value:   232.54, change:   4.87, changePct:  2.14, prefix: '$' },
    ],
  },
  {
    region: 'Japan',
    indices: [
      { name: 'Nikkei 225', symbol: 'NKY', value: 38651.00, change: 205.50, changePct: 0.53, prefix: '¥' },
    ],
  },
  {
    region: 'UK',
    indices: [
      { name: 'FTSE 100', symbol: 'UKX', value: 8421.75, change: -12.30, changePct: -0.15, prefix: '£' },
    ],
  },
  {
    region: 'Commodities',
    indices: [
      { name: 'Gold',   symbol: 'XAU/USD', value: 2342.50, change:  18.70, changePct:  0.80, prefix: '$' },
      { name: 'Silver', symbol: 'XAG/USD', value:   29.84, change:  -0.42, changePct: -1.39, prefix: '$' },
    ],
  },
]

function formatValue(value: number, prefix = ''): string {
  return `${prefix}${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

function IndexRow({ idx }: { idx: IndexData }) {
  const up = idx.changePct >= 0
  const changeColor = up ? 'text-emerald-400' : 'text-red-400'
  const sign = up ? '+' : ''

  return (
    <div className="flex items-center justify-between py-2.5 border-b border-dark-border last:border-0 last:pb-0 first:pt-0">
      <div className="min-w-0">
        <p className="text-white text-[13px] font-semibold leading-tight truncate">{idx.name}</p>
        <p className="text-gray-600 text-[10px] font-mono uppercase tracking-wider mt-0.5">{idx.symbol}</p>
      </div>
      <div className="text-right flex-shrink-0 ml-3">
        <p className="text-white text-[13px] font-mono font-semibold tabular-nums">
          {formatValue(idx.value, idx.prefix)}
        </p>
        <p className={`text-[11px] font-bold tabular-nums ${changeColor}`}>
          {sign}{idx.change.toFixed(2)}&ensp;
          <span className="opacity-80">({sign}{idx.changePct.toFixed(2)}%)</span>
        </p>
      </div>
    </div>
  )
}

export default function MacroMarketOverview() {
  return (
    <section className="mt-8 mb-2">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="font-serif text-[18px] font-bold leading-tight">
            Macro Market Overview
          </h2>
          <p className="text-gray-500 text-xs mt-0.5">
            Major indices across global markets
          </p>
        </div>
        <span className="text-[9px] font-bold tracking-widest uppercase text-gray-600 bg-dark-elevated border border-dark-border rounded px-2 py-1 flex-shrink-0">
          Mock Data
        </span>
      </div>

      {/* Region grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {MARKET_DATA.map((group) => (
          <div
            key={group.region}
            className="bg-dark-card border border-dark-border rounded-xl p-4"
          >
            <h3 className="text-[10px] font-bold tracking-widest uppercase text-gold mb-3">
              {group.region}
            </h3>
            <div>
              {group.indices.map((idx) => (
                <IndexRow key={idx.symbol} idx={idx} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
