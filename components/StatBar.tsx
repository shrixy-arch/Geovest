const stats = [
  { value: '140M+', label: 'Demat Accounts in India' },
  { value: '72%', label: 'Investors Have No Guidance' },
  { value: '₹2–3L', label: 'Bloomberg Terminal Cost / Year' },
  { value: '₹299', label: 'Our Pro Plan / Month' },
]

export default function StatBar() {
  return (
    <section id="markets" className="border-y border-dark-border bg-dark-card">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 divide-x divide-y lg:divide-y-0 divide-dark-border">
          {stats.map((s, i) => (
            <div key={i} className="px-6 py-10 text-center">
              <div className="font-serif text-3xl sm:text-4xl font-bold gold-gradient mb-2">
                {s.value}
              </div>
              <div className="text-gray-400 text-sm font-medium leading-snug">{s.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
