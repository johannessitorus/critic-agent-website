import { ChevronDown } from 'lucide-react'
import { Link } from 'react-router-dom'
import Section from '@/components/common/Section'
import { PRICING_FAQ } from '@/data/pricing'

export default function PricingFAQ() {
  return (
    <Section
      spacing="md"
      aria-labelledby="pricing-faq"
      containerClassName="grid gap-5 lg:grid-cols-[1fr_2fr]"
    >
      <h2 id="pricing-faq">Frequently Asked Questions</h2>
      <div className="min-w-0 divide-y divide-line border-y border-line">
        {PRICING_FAQ.map(({ question, answer, link }) => (
          <details key={question} className="group">
            <summary
              lang="en"
              className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 rounded-sm py-3 font-medium [&::-webkit-details-marker]:hidden"
            >
              <span>{question}</span>
              <ChevronDown
                aria-hidden="true"
                className="size-4 shrink-0 text-muted transition-transform group-open:rotate-180"
              />
            </summary>
            <div className="max-w-2xl space-y-2 pb-4 text-sm text-secondary">
              <p>{answer}</p>
              {link && (
                <Link
                  to={link.to}
                  className="inline-block rounded-sm text-brand-light underline underline-offset-4"
                >
                  {link.label}
                </Link>
              )}
            </div>
          </details>
        ))}
      </div>
    </Section>
  )
}
