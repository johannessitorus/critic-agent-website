import AboutCTA from '@/components/about/AboutCTA'
import ProblemSolution from '@/components/about/ProblemSolution'
import ProductLimitations from '@/components/about/ProductLimitations'
import ResearchBackground from '@/components/about/ResearchBackground'
import ResearchMethodology from '@/components/about/ResearchMethodology'
import ResearchResults from '@/components/about/ResearchResults'
import ResearchTechnology from '@/components/about/ResearchTechnology'
import TeamSection from '@/components/about/TeamSection'
import Section from '@/components/common/Section'
import SectionHeading from '@/components/common/SectionHeading'
import { RESEARCH_GROUP, TEAM_MEMBERS } from '@/data/about'

export default function AboutPage() {
  return (
    <>
      <Section
        spacing="lg"
        aria-labelledby="about-title"
        containerClassName="grid items-end gap-6 lg:grid-cols-[2fr_1fr]"
      >
        <SectionHeading
          id="about-title"
          as="h1"
          eyebrow="About Critic Agent"
          title="Bridging AI generation and code quality."
          description="Critic Agent dikembangkan untuk membantu meningkatkan kesesuaian fungsional kode controller Laravel yang dihasilkan oleh Large Language Model melalui pemeriksaan otomatis dan structured feedback."
        />
        <dl className="grid max-w-md gap-3 border-l-2 border-brand pl-4 text-sm">
          <div>
            <dt className="text-muted">Research Group</dt>
            <dd className="mt-1 font-mono text-foreground">{RESEARCH_GROUP}</dd>
          </div>
          <div>
            <dt className="text-muted">Research Scope</dt>
            <dd className="mt-1 text-foreground">Laravel CRUD REST API controllers</dd>
          </div>
        </dl>
      </Section>
      <ResearchBackground />
      <ProblemSolution />
      <ResearchMethodology />
      <ResearchTechnology />
      <ResearchResults />
      <ProductLimitations />
      <TeamSection members={TEAM_MEMBERS} />
      <AboutCTA />
    </>
  )
}
