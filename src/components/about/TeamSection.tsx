import Section from '@/components/common/Section'
import { Card, CardTitle } from '@/components/ui/Card'
import { RESEARCH_GROUP } from '@/data/about'
import type { TeamMember } from '@/types/about'

export default function TeamSection({ members }: { members: readonly TeamMember[] }) {
  if (members.length === 0) return null

  return (
    <Section spacing="md" aria-labelledby="development-team" className="border-t border-line">
      <h2 id="development-team">Development Team</h2>
      <p className="mt-2 text-sm text-secondary">Kelompok tugas akhir {RESEARCH_GROUP}</p>
      <ul className="mt-5 grid gap-3 md:grid-cols-3">
        {members.map(({ name, role, photo, description, github, linkedin }) => (
          <li key={name}>
            <Card className="h-full gap-3 rounded-lg" padding="sm">
              {photo && (
                <img
                  src={photo}
                  alt=""
                  width={64}
                  height={64}
                  loading="lazy"
                  className="size-16 rounded-md object-cover"
                />
              )}
              <CardTitle className="text-lg">{name}</CardTitle>
              {role && <p className="text-sm text-brand-light">{role}</p>}
              {description && <p className="text-sm text-secondary">{description}</p>}
              {(github || linkedin) && (
                <div className="flex flex-wrap gap-4 text-sm">
                  {github && (
                    <a
                      href={github}
                      aria-label={`GitHub — ${name}`}
                      className="text-brand-light underline underline-offset-4"
                    >
                      GitHub
                    </a>
                  )}
                  {linkedin && (
                    <a
                      href={linkedin}
                      aria-label={`LinkedIn — ${name}`}
                      className="text-brand-light underline underline-offset-4"
                    >
                      LinkedIn
                    </a>
                  )}
                </div>
              )}
            </Card>
          </li>
        ))}
      </ul>
    </Section>
  )
}
