import { Stagger, StaggerItem } from '@/components/animation/Stagger'

import Section from '@/components/common/Section'
import SectionHeading from '@/components/common/SectionHeading'
import { Card } from '@/components/ui/Card'

import { HOME_TECHNOLOGIES } from '@/data/home'

export default function TechnologySection() {
  return (
    <Section spacing="lg">
      <SectionHeading
        eyebrow="Technology Stack"
        title="Powered by developer-focused technology."
        description="Teknologi yang digunakan dalam pengembangan dan penerapan Critic Agent."
        align="center"
      />

      <Stagger className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {HOME_TECHNOLOGIES.map((technology) => (
          <StaggerItem key={technology.id}>
            <Card className="h-full" hoverable>
              <technology.icon className="size-8 text-brand-light" aria-hidden="true" />

              <span className="font-mono text-xs text-muted">{technology.category}</span>

              <h3 className="font-display text-lg font-semibold break-words text-foreground">
                {technology.name}
              </h3>

              <p className="text-sm leading-relaxed text-secondary">{technology.description}</p>
            </Card>
          </StaggerItem>
        ))}
      </Stagger>
    </Section>
  )
}
