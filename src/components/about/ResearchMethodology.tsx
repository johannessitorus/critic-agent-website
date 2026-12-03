import { ArrowDown, ArrowRight, Repeat2 } from 'lucide-react'
import Section from '@/components/common/Section'
import { RESEARCH_STEPS } from '@/data/about'

export default function ResearchMethodology() {
  return (
    <Section spacing="md" bordered variant="surface" aria-labelledby="research-methodology">
      <h2 id="research-methodology" className="mb-5">
        Research Methodology
      </h2>
      <ol className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
        {RESEARCH_STEPS.map(({ title, description }, index) => (
          <li key={title} className="min-w-0 rounded-lg border border-line bg-app p-4">
            <div className="mb-3 flex items-center justify-between gap-2 text-brand-light">
              <span className="font-mono text-xs">{String(index + 1).padStart(2, '0')}</span>
              {index < RESEARCH_STEPS.length - 1 && (
                <>
                  <ArrowDown aria-hidden="true" className="size-4 md:hidden" />
                  {index % 4 !== 3 && (
                    <ArrowRight
                      aria-hidden="true"
                      className={
                        index % 2 === 0 ? 'hidden size-4 md:block' : 'hidden size-4 lg:block'
                      }
                    />
                  )}
                </>
              )}
            </div>
            <h3 className="text-base">{title}</h3>
            <p className="mt-1.5 text-sm text-secondary">{description}</p>
          </li>
        ))}
      </ol>
      <div className="mt-5 flex max-w-4xl items-start gap-3 border-l-2 border-brand pl-4">
        <Repeat2 aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-brand-light" />
        <div>
          <h3 className="text-base">Re-evaluation → Static Analysis</h3>
          <p className="mt-1 text-sm text-secondary">
            Pengujian dinamis hanya berjalan ketika kode memenuhi kondisi awal untuk dieksekusi.
            Setelah revisi, pemeriksaan kembali ke Static Analysis. Siklus berhenti ketika semua
            pemeriksaan lulus, batas iterasi tercapai, model mengulang kode yang sama, atau terjadi
            kendala lingkungan.
          </p>
        </div>
      </div>
    </Section>
  )
}
