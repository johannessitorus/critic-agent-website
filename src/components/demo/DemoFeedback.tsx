import { ArrowUpRight, Check, ChevronDown, ChevronsUp, CircleX, Minus } from 'lucide-react'
import Badge from '@/components/ui/Badge'
import { Card } from '@/components/ui/Card'
import type { DemoFeedbackItem } from '@/types/demo'

const severityStyles = {
  High: { icon: ChevronsUp, variant: 'danger' },
  Medium: { icon: Minus, variant: 'warning' },
  Low: { icon: ChevronDown, variant: 'info' },
} as const

const statusStyles = {
  Passed: { icon: Check, variant: 'success' },
  Improved: { icon: ArrowUpRight, variant: 'primary' },
  Failed: { icon: CircleX, variant: 'danger' },
} as const

export default function DemoFeedback({ feedback }: { feedback: readonly DemoFeedbackItem[] }) {
  return (
    <section aria-labelledby="feedback-heading">
      <h2 id="feedback-heading" className="mb-3 text-xl">
        Structured Feedback
      </h2>
      <ul className="space-y-3">
        {feedback.map((item) => {
          const { icon: SeverityIcon, variant: severityVariant } = severityStyles[item.severity]
          const { icon: StatusIcon, variant: statusVariant } = statusStyles[item.status]
          return (
            <li key={item.id}>
              <Card padding="sm" className="gap-3 rounded-lg sm:px-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="text-base">{item.rule}</h3>
                    <p className="mt-0.5 text-xs text-muted">{item.category}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Badge variant={severityVariant}>
                      <SeverityIcon aria-hidden="true" /> {item.severity}
                    </Badge>
                    <Badge variant={statusVariant}>
                      <StatusIcon aria-hidden="true" /> {item.status}
                    </Badge>
                  </div>
                </div>
                <p className="text-sm text-secondary">
                  <strong className="font-medium text-foreground">Finding</strong> · {item.finding}
                </p>
                <p className="text-sm text-secondary">
                  <strong className="font-medium text-foreground">Recommendation</strong> ·{' '}
                  {item.recommendation}
                </p>
              </Card>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
