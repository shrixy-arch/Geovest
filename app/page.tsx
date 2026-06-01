import Navbar from '@/components/Navbar'
import Hero from '@/components/Hero'
import StatBar from '@/components/StatBar'
import Problem from '@/components/Problem'
import Features from '@/components/Features'
import HowItWorks from '@/components/HowItWorks'
import SampleAnalysis from '@/components/SampleAnalysis'
import Pricing from '@/components/Pricing'
import Waitlist from '@/components/Waitlist'
import Footer from '@/components/Footer'

export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <StatBar />
        <Problem />
        <Features />
        <HowItWorks />
        <SampleAnalysis />
        <Pricing />
        <Waitlist />
      </main>
      <Footer />
    </>
  )
}
