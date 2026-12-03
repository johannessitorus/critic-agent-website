import { Stagger, StaggerItem } from '@/components/animation/Stagger'

import Section from '@/components/common/Section'
import SectionHeading from '@/components/common/SectionHeading'

import { Card, CardDescription, CardTitle } from '@/components/ui/Card'

import { HOME_PROBLEMS } from '@/data/home'

export default function ProblemSection() {
  return (
    <Section variant="surface" spacing="lg" bordered>
      <SectionHeading
        eyebrow="The Problem"
        title="AI-generated code isn't always correct."
        description="Penggunaan AI mempercepat pengembangan perangkat lunak, tetapi kode yang dihasilkan tetap membutuhkan evaluasi."
        align="center"
      />

      <Stagger className="mt-12 grid gap-5 md:grid-cols-3">
        {HOME_PROBLEMS.map((problem) => (
          <StaggerItem key={problem.id}>
            <Card hoverable className="h-full">
              <div className="flex size-12 items-center justify-center rounded-lg bg-status-warning/10 text-status-warning">
                <problem.icon className="size-6" aria-hidden="true" />
              </div>

              <CardTitle>{problem.title}</CardTitle>

              <CardDescription>{problem.description}</CardDescription>
            </Card>
          </StaggerItem>
        ))}
      </Stagger>
    </Section>
  )
}
