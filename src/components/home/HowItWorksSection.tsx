import { Stagger, StaggerItem } from '@/components/animation/Stagger'

import Section from '@/components/common/Section'
import SectionHeading from '@/components/common/SectionHeading'

import { HOME_WORKFLOW } from '@/data/home'

export default function HowItWorksSection() {
  return (
    <Section id="how-it-works" variant="surface" spacing="xl" bordered>
      <SectionHeading
        eyebrow="Workflow"
        title="How Critic Agent works."
        description="Proses evaluasi dan revisi kode melalui empat tahapan utama."
        align="center"
      />

      <Stagger className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {HOME_WORKFLOW.map((step) => (
          <StaggerItem key={step.id}>
            <div className="relative flex h-full flex-col gap-4 rounded-xl border border-line bg-app p-6">
              <span className="font-mono text-xs text-muted">STEP {step.number}</span>

              <div className="flex size-12 items-center justify-center rounded-lg bg-brand/10 text-brand-light">
                <step.icon className="size-6" aria-hidden="true" />
              </div>

              <h3 className="font-display text-xl font-semibold text-foreground">{step.title}</h3>

              <p className="text-sm leading-relaxed text-secondary">{step.description}</p>
            </div>
          </StaggerItem>
        ))}
      </Stagger>
    </Section>
  )
}
