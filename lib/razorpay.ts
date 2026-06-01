/**
 * Razorpay integration placeholder.
 * Replace with actual Razorpay SDK and key when ready.
 * Docs: https://razorpay.com/docs/payments/payment-gateway/web-integration/
 */

export interface RazorpayOptions {
  key: string
  subscription_id?: string
  plan_id?: string
  name: string
  description: string
  prefill?: {
    email?: string
    contact?: string
    name?: string
  }
  theme?: { color: string }
  handler?: (response: RazorpayResponse) => void
}

export interface RazorpayResponse {
  razorpay_payment_id: string
  razorpay_subscription_id?: string
  razorpay_signature?: string
}

/**
 * Initiates a Razorpay payment/subscription flow.
 * Currently a placeholder — integrate real key and subscription IDs before launch.
 */
export function initiateRazorpay(planId: string, planName: string): void {
  // TODO: Replace 'rzp_test_XXXXXXXXXX' with your actual Razorpay key from dashboard
  const RAZORPAY_KEY = process.env.NEXT_PUBLIC_RAZORPAY_KEY ?? 'rzp_test_PLACEHOLDER'

  const options: RazorpayOptions = {
    key: RAZORPAY_KEY,
    plan_id: planId,
    name: 'GeoVest Analytics Pvt. Ltd.',
    description: `GeoVest ${planName} Plan`,
    theme: { color: '#D4AF37' },
    prefill: {},
    handler(response: RazorpayResponse) {
      console.log('Razorpay payment success:', response)
      // TODO: Verify signature server-side and activate subscription in your backend
      alert(`Payment successful! Payment ID: ${response.razorpay_payment_id}`)
    },
  }

  // In a real integration, load the Razorpay script dynamically and open checkout
  if (typeof window !== 'undefined') {
    console.log('[Razorpay Placeholder] Would open checkout with options:', options)
    alert(
      `Razorpay integration coming soon!\n\nPlan: GeoVest ${planName}\nPlan ID: ${planId}\n\nJoin the waitlist to be notified at launch.`
    )
  }
}
