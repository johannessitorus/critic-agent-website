import AboutCTA from '@/components/about/AboutCTA'
import TeamSection from '@/components/about/TeamSection'
import Section from '@/components/common/Section'
import SectionHeading from '@/components/common/SectionHeading'
import { CAPABILITIES, TEAM_MEMBERS, TECHNOLOGY } from '@/data/about'

export default function AboutPage() {
  return (
    <>
      <Section spacing="lg">
        <SectionHeading
          as="h1"
          eyebrow="About Critic Agent"
          title="Laravel code review with clear next steps."
          description="Critic Agent membantu Anda memeriksa controller Laravel hasil AI terhadap spesifikasi, memahami temuan, dan meninjau kode hasil revisi."
        />
      </Section>

      <Section
        spacing="md"
        variant="surface"
        bordered
        containerClassName="grid gap-7 md:grid-cols-2 lg:gap-12"
      >
        <section aria-labelledby="about-story">
          <h2 id="about-story" lang="en">
            Our Story
          </h2>
          <p className="mt-3 max-w-lg text-secondary">
            Setelah AI menulis controller, developer masih perlu memeriksa perilaku endpoint dan
            memutuskan apa yang harus diperbaiki. Kami mengembangkan Critic Agent untuk membantu
            pada tahap itu, mulai dari menemukan masalah hingga meninjau revisi.
          </p>
        </section>
        <section aria-labelledby="about-mission">
          <h2 id="about-mission" lang="en">
            Our Mission
          </h2>
          <p className="mt-3 max-w-lg text-secondary">
            Kami ingin setiap temuan bisa ditindaklanjuti. Tim kami memeriksa controller sesuai
            spesifikasi Anda dan menyiapkan umpan balik serta revisi yang dapat ditinjau sebelum
            kode diintegrasikan.
          </p>
        </section>
      </Section>

      <Section
        spacing="md"
        aria-labelledby="about-capabilities"
        containerClassName="grid gap-5 lg:grid-cols-[1fr_2fr]"
      >
        <h2 id="about-capabilities" lang="en">
          What Makes Us Different
        </h2>
        <ul className="grid gap-x-7 gap-y-5 sm:grid-cols-2">
          {CAPABILITIES.map(({ title, description }) => (
            <li key={title} className="border-t border-line pt-3">
              <h3 lang="en" className="text-base">
                {title}
              </h3>
              <p className="mt-1.5 text-sm text-secondary">{description}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section
        spacing="md"
        variant="surface"
        bordered
        aria-labelledby="about-technology"
        containerClassName="grid gap-5 lg:grid-cols-[1fr_2fr]"
      >
        <h2 id="about-technology" lang="en">
          Our Technology
        </h2>
        <dl className="min-w-0 divide-y divide-line border-y border-line">
          {TECHNOLOGY.map(({ name, description }) => (
            <div
              key={name}
              className="grid gap-1.5 py-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] sm:gap-5"
            >
              <dt className="min-w-0 font-mono text-sm break-words text-brand-light">{name}</dt>
              <dd className="text-sm leading-relaxed text-secondary">{description}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <TeamSection members={TEAM_MEMBERS} />
      <AboutCTA />
    </>
  )
}
