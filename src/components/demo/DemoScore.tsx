import { Card } from '@/components/ui/Card'
import type { DemoResult } from '@/types/demo'

const percent = new Intl.NumberFormat('en', { maximumFractionDigits: 2 })

export default function DemoScore({ result }: { result: DemoResult }) {
  const { initialScore, revisedScore, improvement, revisionIterations } = result
  const metrics = [
    {
      label: 'Initial Score',
      score: initialScore,
      value: percent.format(initialScore.percentage) + '%',
      detail: `${initialScore.passed}/${initialScore.total} checks passed`,
    },
    {
      label: 'Revised Score',
      score: revisedScore,
      value: percent.format(revisedScore.percentage) + '%',
      detail: `${revisedScore.passed}/${revisedScore.total} checks passed`,
    },
    {
      label: 'Improvement',
      value: (improvement > 0 ? '+' : '') + percent.format(improvement),
      detail: 'percentage points',
    },
    { label: 'Revision Iterations', value: revisionIterations, detail: 'simulated iteration' },
  ]

  return (
    <section aria-labelledby="score-heading">
      <h2 id="score-heading" className="mb-3 text-xl">
        Evaluation Score
      </h2>
      <dl className="grid gap-3 min-[375px]:grid-cols-2 lg:grid-cols-4">
        {metrics.map(({ label, value, detail, score }) => (
          <Card key={label} padding="sm" className="gap-2 rounded-lg">
            <dt className="text-sm text-secondary">{label}</dt>
            <dd className="font-mono text-2xl font-semibold text-foreground">{value}</dd>
            <dd className="text-xs text-muted">{detail}</dd>
            {score && (
              <dd>
                <progress
                  value={score.percentage}
                  max={100}
                  aria-label={label}
                  className="block h-1.5 w-full appearance-none overflow-hidden rounded-full bg-panel-hover [&::-moz-progress-bar]:bg-brand [&::-webkit-progress-bar]:bg-panel-hover [&::-webkit-progress-value]:bg-brand"
                />
              </dd>
            )}
          </Card>
        ))}
      </dl>
    </section>
  )
}
