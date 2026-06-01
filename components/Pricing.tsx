'use client'

import { initiateRazorpay } from '@/lib/razorpay'

const plans = [
  {
    name: 'Free',
    price: null,
    period: null,
    highlight: false,
    popular: false,
    features: [
      '1 GeoScore™ alert per week',
      'Limited GeoFeed access',
      'Basic event summaries',
      'Mobile app access',
      'Community forum',
    ],
    cta: 'Get Started Free',
    ctaStyle: 'outline',
    planId: null,
  },
  {
    name: 'Pro',
    price: '₹299',
    period: '/month',
    highlight: false,
    popular: false,
    features: [
      'Unlimited GeoScore™ alerts',
      'Full GeoFeed access',
      'Sector impact reports',
      'Portfolio impact simulator',
      'Email & push notifications',
      'Historical event archive',
    ],
    cta: 'Subscribe via Razorpay',
    ctaStyle: 'gold',
    planId: 'plan_pro_299',
  },
  {
    name: 'Elite',
    price: '₹799',
    period: '/month',
    highlight: true,
    popular: true,
    features: [
      'Everything in Pro',
      'Portfolio-level impact mapping',
      'Priority real-time alerts',
      'Analyst calls (monthly)',
      'Prediction track record',
      'Zerodha / Groww integration',
      'Exclusive research reports',
    ],
    cta: 'Subscribe via Razorpay',
    ctaStyle: 'gold',
    planId: 'plan_elite_799',
  },
  {
    name: 'Institutional',
    price: '₹4,999',
    period: '/month',
    highlight: false,
    popular: false,
    features: [
      'Everything in Elite',
      'Full API access',
      'White-label dashboard',
      'Dedicated analyst support',
      'B2B reporting suite',
      'Custom geo-risk alerts',
      'SLA & priority support',
    ],
    cta: 'Contact Us',
    ctaStyle: 'outline',
    planId: null,
  },
]

export default function Pricing() {
  return (
    <section id="pricing" className="py-24 px-4 sm:px-6 lg:px-8 bg-dark-bg border-t border-dark-border">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-14">
          <p className="text-gold text-xs font-bold tracking-widest uppercase mb-4">Pricing</p>
          <h2 className="font-serif text-4xl sm:text-5xl font-bold text-white mb-4">
            Built for Every{' '}
            <span className="gold-gradient">Indian Investor</span>
          </h2>
          <p className="text-gray-400 text-lg max-w-lg mx-auto">
            Professional geopolitical intelligence — from free to institutional. No Bloomberg required.
          </p>
        </div>

        {/* Pricing grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`relative rounded-2xl p-6 flex flex-col ${
                plan.highlight
                  ? 'bg-dark-elevated border-2 border-gold gold-border-glow'
                  : 'bg-dark-card border border-dark-border'
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                  <span className="bg-gold text-dark-bg text-xs font-bold px-4 py-1 rounded-full whitespace-nowrap">
                    Most Popular
                  </span>
                </div>
              )}

              <div className="mb-6">
                <div className={`text-sm font-bold mb-3 ${plan.highlight ? 'text-gold' : 'text-gray-400'}`}>
                  {plan.name}
                </div>
                {plan.price ? (
                  <div className="flex items-end gap-1">
                    <span className="font-serif text-3xl font-bold text-white">{plan.price}</span>
                    <span className="text-gray-500 text-sm mb-1">{plan.period}</span>
                  </div>
                ) : (
                  <div className="font-serif text-3xl font-bold text-white">Free</div>
                )}
              </div>

              <ul className="space-y-3 mb-8 flex-1">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5">
                    <span className={`mt-0.5 flex-shrink-0 text-xs ${plan.highlight ? 'text-gold' : 'text-gray-500'}`}>
                      ✓
                    </span>
                    <span className="text-gray-300 text-sm leading-snug">{f}</span>
                  </li>
                ))}
              </ul>

              <button
                onClick={() => {
                  if (plan.planId) {
                    initiateRazorpay(plan.planId, plan.name)
                  } else if (plan.name === 'Institutional') {
                    window.location.href = 'mailto:enterprise@geovest.in'
                  } else {
                    document.getElementById('waitlist')?.scrollIntoView({ behavior: 'smooth' })
                  }
                }}
                className={`w-full py-3 rounded-xl text-sm font-bold transition-all duration-200 active:scale-95 ${
                  plan.ctaStyle === 'gold'
                    ? 'bg-gold text-dark-bg hover:bg-gold-light hover:shadow-[0_0_24px_#D4AF3740]'
                    : 'border border-dark-border text-white hover:border-gold/40 hover:bg-white/5'
                }`}
              >
                {plan.cta}
              </button>
            </div>
          ))}
        </div>

        <p className="text-center text-gray-600 text-xs mt-8">
          All plans include 7-day free trial. No credit card required for Free tier. Billed in INR. GST applicable.
        </p>
      </div>
    </section>
  )
}
