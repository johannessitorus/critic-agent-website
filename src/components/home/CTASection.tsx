import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'

import Reveal from '@/components/animation/Reveal'
import Section from '@/components/common/Section'
import SectionHeading from '@/components/common/SectionHeading'

import { ROUTES } from '@/constants/routes'

export default function CTASection() {
  return (
    <Section spacing="lg">
      <Reveal>
        <div className="flex flex-col items-center gap-8 rounded-2xl border border-brand/25 bg-panel px-6 py-12 text-center sm:px-12 sm:py-16">
          <SectionHeading
            eyebrow="Get Started"
            title="Ready to improve your code?"
            description="Kenali bagaimana Critic Agent membantu mengevaluasi dan merevisi kode Laravel REST API controller."
            align="center"
          />

          <div className="flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">
            <Link
              to={ROUTES.DEMO}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-md bg-brand px-6 text-sm font-semibold text-inverse transition-colors hover:bg-brand-hover focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none"
            >
              Try Interactive Demo
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>

            <Link
              to={ROUTES.PRICING}
              className="inline-flex h-12 items-center justify-center rounded-md border border-line-strong px-6 text-sm font-medium text-foreground transition-colors hover:bg-panel-hover focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none"
            >
              View Pricing
            </Link>
          </div>
        </div>
      </Reveal>
    </Section>
  )
}
