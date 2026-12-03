import Section from '@/components/common/Section'
import SectionHeading from '@/components/common/SectionHeading'

export default function HomePage() {
  return (
    <Section spacing="lg">
      <SectionHeading
        as="h1"
        eyebrow="AI-Powered Developer Tool"
        title="Critic Agent"
        description="Automated evaluation and revision of AI-generated Laravel REST API controllers."
      />
    </Section>
  )
}
