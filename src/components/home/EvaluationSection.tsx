import { Stagger, StaggerItem } from '@/components/animation/Stagger'

import Section from '@/components/common/Section'
import SectionHeading from '@/components/common/SectionHeading'
import { Card } from '@/components/ui/Card'

import { HOME_EVALUATION } from '@/data/home'

export default function EvaluationSection() {
  return (
    <Section variant="surface" spacing="lg" bordered>
      <SectionHeading
        eyebrow="Evaluation Results"
        title="Measuring code improvement."
        description="Contoh hasil evaluasi dan revisi pada Products controller."
        align="center"
      />

      <Stagger className="mt-12 grid gap-5 md:grid-cols-3">
        {HOME_EVALUATION.map((metric) => (
          <StaggerItem key={metric.id}>
            <Card className="h-full items-center text-center">
              <span className="font-display text-4xl font-bold text-brand-light sm:text-5xl">
                {metric.value}
              </span>

              <h3 className="text-lg font-semibold text-foreground">{metric.label}</h3>

              <p className="text-sm leading-relaxed text-secondary">{metric.description}</p>
            </Card>
          </StaggerItem>
        ))}
      </Stagger>

      <p className="mx-auto mt-6 max-w-2xl text-center text-xs leading-relaxed text-muted">
        Hasil tersebut berasal dari satu contoh pengujian Products controller dan tidak mewakili
        seluruh kemungkinan hasil evaluasi.
      </p>
    </Section>
  )
}
