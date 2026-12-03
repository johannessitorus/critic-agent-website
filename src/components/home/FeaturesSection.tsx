import { Stagger, StaggerItem } from '@/components/animation/Stagger'

import Section from '@/components/common/Section'
import SectionHeading from '@/components/common/SectionHeading'

import { Card, CardDescription, CardTitle } from '@/components/ui/Card'

import { HOME_FEATURES } from '@/data/home'

export default function FeaturesSection() {
  return (
    <Section spacing="xl">
      <SectionHeading
        eyebrow="Product Features"
        title="Built to evaluate and improve code."
        description="Fitur utama Critic Agent untuk membantu proses evaluasi dan revisi Laravel REST API controller."
        align="center"
      />

      <Stagger className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {HOME_FEATURES.map((feature) => (
          <StaggerItem key={feature.id}>
            <Card hoverable className="h-full">
              <div className="flex size-12 items-center justify-center rounded-lg bg-brand/10 text-brand-light">
                <feature.icon className="size-6" aria-hidden="true" />
              </div>

              <CardTitle>{feature.title}</CardTitle>

              <CardDescription>{feature.description}</CardDescription>
            </Card>
          </StaggerItem>
        ))}
      </Stagger>
    </Section>
  )
}
