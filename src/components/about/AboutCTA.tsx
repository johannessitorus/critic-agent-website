import ActionLink from '@/components/common/ActionLink'
import Section from '@/components/common/Section'
import { ROUTES } from '@/constants/routes'

export default function AboutCTA() {
  return (
    <Section
      spacing="md"
      bordered
      variant="surface"
      aria-labelledby="about-next"
      containerClassName="flex flex-wrap items-center justify-between gap-5"
    >
      <div className="max-w-xl">
        <h2 id="about-next" lang="en" className="text-2xl">
          See a Controller Review
        </h2>
        <p className="mt-2 text-sm text-secondary">
          Coba simulasi untuk melihat contoh temuan dan revisi controller, atau bandingkan paket
          layanan untuk proyek Anda.
        </p>
      </div>
      <div className="grid w-full gap-2 sm:flex sm:w-auto sm:flex-wrap">
        <ActionLink to={ROUTES.DEMO}>Try Interactive Demo</ActionLink>
        <ActionLink to={ROUTES.PRICING} variant="outline">
          Explore Pricing
        </ActionLink>
      </div>
    </Section>
  )
}
