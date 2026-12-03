import Section from '@/components/common/Section'
import PricingCard from '@/components/pricing/PricingCard'
import { PRICING_PLAN_IDS } from '@/data/pricing'

export default function PricingPlans() {
  return (
    <Section spacing="none" className="pb-10 lg:pb-14" aria-labelledby="pricing-plans">
      <h2 id="pricing-plans" className="mb-4 text-xl">
        Service Plans
      </h2>
      <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {PRICING_PLAN_IDS.map((planId) => (
          <li key={planId} className="min-w-0">
            <PricingCard planId={planId} />
          </li>
        ))}
      </ul>
    </Section>
  )
}
