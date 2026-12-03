import Section from '@/components/common/Section'
import { PRODUCTS_RESULT } from '@/data/about'

const percent = new Intl.NumberFormat('id-ID', { style: 'percent', maximumFractionDigits: 2 })

export default function ResearchResults() {
  const { controller, initialPassed, revisedPassed, totalChecks, revisionIterations } =
    PRODUCTS_RESULT
  const additionalChecks = revisedPassed - initialPassed
  const metrics = [
    {
      label: 'Initial Result',
      value: `${initialPassed}/${totalChecks}`,
      detail: percent.format(initialPassed / totalChecks) + ' pemeriksaan lulus',
    },
    {
      label: 'Revised Result',
      value: `${revisedPassed}/${totalChecks}`,
      detail: percent.format(revisedPassed / totalChecks) + ' pemeriksaan lulus',
    },
    {
      label: 'Additional Checks Passed',
      value: '+' + additionalChecks,
      detail:
        '+' +
        new Intl.NumberFormat('id-ID', { maximumFractionDigits: 2 }).format(
          (additionalChecks / totalChecks) * 100,
        ) +
        ' percentage points',
    },
    { label: 'Revision Iterations', value: revisionIterations, detail: 'iterasi revisi' },
  ]

  return (
    <Section spacing="md" variant="surface" bordered aria-labelledby="research-results">
      <h2 id="research-results">Research Results</h2>
      <p className="mt-2 text-sm text-secondary">
        Contoh pengujian <strong className="font-medium text-foreground">{controller}</strong>{' '}
        sebelum dan sesudah revisi.
      </p>
      <dl className="mt-5 grid grid-cols-1 gap-px overflow-hidden rounded-lg border border-line bg-line min-[375px]:grid-cols-2 lg:grid-cols-4">
        {metrics.map(({ label, value, detail }) => (
          <div key={label} className="min-w-0 bg-app p-4 lg:p-5">
            <dt className="text-sm text-secondary">{label}</dt>
            <dd className="mt-1 font-display text-3xl font-bold text-brand-light">{value}</dd>
            <dd className="mt-1 text-xs text-muted">{detail}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 max-w-3xl text-sm text-secondary">
        Angka ini berasal dari satu contoh pengujian. Hasil dapat berbeda untuk controller dan
        spesifikasi lain. Interactive Demo memakai dataset simulasi tersendiri.
      </p>
    </Section>
  )
}
