const footerLinks = {
  Product: ['How It Works', 'Features', 'GeoFeed™', 'GeoScore™', 'Pricing'],
  Company: ['About Us', 'Blog', 'Careers', 'Press'],
  Legal: ['Privacy Policy', 'Terms of Service', 'Disclaimer', 'Cookie Policy'],
  Support: ['Help Center', 'Contact Us', 'API Docs', 'Status'],
}

export default function Footer() {
  return (
    <footer className="bg-dark-bg border-t border-dark-border">
      {/* Main footer */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-12">
          {/* Brand */}
          <div className="lg:col-span-2">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-8 h-8 bg-gold rounded-lg flex items-center justify-center text-dark-bg font-bold text-sm font-serif">
                G
              </div>
              <span className="font-serif text-xl font-bold text-white">GeoVest</span>
            </div>
            <p className="text-gray-400 text-sm leading-relaxed max-w-xs mb-6">
              India&apos;s first geopolitical intelligence platform for retail investors.
              From confusion to clarity — in minutes.
            </p>
            <div className="flex gap-2 flex-wrap">
              <span className="text-xs bg-dark-card border border-dark-border text-gray-500 px-3 py-1 rounded-full">
                #GeopoliticsToGrowth
              </span>
              <span className="text-xs bg-dark-card border border-dark-border text-gray-500 px-3 py-1 rounded-full">
                #ConfusionToClarity
              </span>
            </div>
          </div>

          {/* Links */}
          {Object.entries(footerLinks).map(([group, links]) => (
            <div key={group}>
              <h5 className="text-white text-xs font-bold tracking-widest uppercase mb-5">{group}</h5>
              <ul className="space-y-3">
                {links.map((link) => (
                  <li key={link}>
                    <a href="#" className="text-gray-400 text-sm hover:text-gold transition-colors">
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Disclaimer */}
      <div className="border-t border-dark-border bg-dark-card/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <p className="text-gray-500 text-xs leading-relaxed max-w-4xl mx-auto text-center mb-6">
            <strong className="text-gray-400 font-semibold">Important Disclaimer:</strong>{' '}
            GeoVest is a financial media and information platform. We are not registered with SEBI. Nothing on this platform constitutes investment advice. Please consult a SEBI-registered investment advisor before making any investment decisions.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-gray-600 text-xs">
            <p>© 2025 GeoVest Analytics Pvt. Ltd. All rights reserved.</p>
            <div className="flex items-center gap-3">
              <span>geovest.in</span>
              <span>·</span>
              <span>#GeopoliticsToGrowth</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
