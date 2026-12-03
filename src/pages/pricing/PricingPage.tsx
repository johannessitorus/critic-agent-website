import Section from '@/components/common/Section'
import SectionHeading from '@/components/common/SectionHeading'
import PricingComparison from '@/components/pricing/PricingComparison'
import PricingCTA from '@/components/pricing/PricingCTA'
import PricingFAQ from '@/components/pricing/PricingFAQ'
import PricingPlans from '@/components/pricing/PricingPlans'
import ServiceDeliverables from '@/components/order/ServiceDeliverables'

export default function PricingPage() {
  return (
    <>
      <Section spacing="md" className="lg:pb-4" aria-labelledby="pricing-title">
        <SectionHeading
          id="pricing-title"
          as="h1"
          eyebrow="Pricing"
          title="Simple pricing. Better code."
          description="Pilih layanan pemeriksaan dan perbaikan controller Laravel yang sesuai dengan kebutuhan pengembangan Anda."
        />
        <p className="mt-4 max-w-xl border-l-2 border-brand pl-3 text-sm text-secondary">
          Harga berikut merupakan penawaran awal untuk produk yang sedang dikembangkan.
        </p>
      </Section>
      <PricingPlans />
      <PricingComparison />
      <Section spacing="md">
        <ServiceDeliverables />
      </Section>
      <PricingFAQ />
      <PricingCTA />
    </>
  )
}
