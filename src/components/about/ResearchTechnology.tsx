import Section from '@/components/common/Section'
import { RESEARCH_TECHNOLOGIES } from '@/data/about'

export default function ResearchTechnology() {
  return (
    <Section
      spacing="md"
      aria-labelledby="research-technology"
      containerClassName="grid gap-5 lg:grid-cols-[1fr_2fr]"
    >
      <div>
        <h2 id="research-technology">Technology & Research</h2>
        <p className="mt-2 max-w-sm text-sm text-secondary">
          Bahasa, runtime, dan metode yang mendukung pemeriksaan controller.
        </p>
      </div>
      <dl className="min-w-0 divide-y divide-line border-y border-line">
        {RESEARCH_TECHNOLOGIES.map(({ name, category, description }) => (
          <div
            key={name}
            className="grid gap-1.5 py-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.45fr)] sm:gap-5"
          >
            <dt className="min-w-0">
              <span className="block font-mono text-sm break-words text-foreground">{name}</span>
              <span className="mt-0.5 block text-xs text-muted">{category}</span>
            </dt>
            <dd className="text-sm leading-relaxed text-secondary">{description}</dd>
          </div>
        ))}
      </dl>
    </Section>
  )
}
