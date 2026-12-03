import { CheckCircle2, CircleAlert, FileCode2, Terminal } from 'lucide-react'

import Badge from '@/components/ui/Badge'

export default function HeroPreview() {
  return (
    <div className="overflow-hidden rounded-xl border border-line bg-panel shadow-xl">
      <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="size-2.5 rounded-full bg-status-error" />
          <span className="size-2.5 rounded-full bg-status-warning" />
          <span className="size-2.5 rounded-full bg-status-success" />
        </div>

        <span className="font-mono text-xs text-muted">critic-agent</span>

        <Terminal className="size-4 text-muted" aria-hidden="true" />
      </div>

      <div className="space-y-5 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2">
            <FileCode2 className="size-5 shrink-0 text-brand-light" aria-hidden="true" />

            <span className="truncate font-mono text-xs text-foreground sm:text-sm">
              ProductController.php
            </span>
          </div>

          <Badge variant="outline">Example</Badge>
        </div>

        <div className="space-y-3 rounded-lg border border-line bg-app p-4">
          <p className="font-mono text-xs text-muted">Initial evaluation</p>

          <div className="flex items-center gap-2">
            <CircleAlert className="size-4 shrink-0 text-status-warning" aria-hidden="true" />

            <span className="text-sm text-secondary">2 checks require improvement</span>
          </div>

          <div className="h-2 overflow-hidden rounded-full bg-panel-elevated">
            <div
              className="h-full rounded-full bg-status-warning"
              style={{ width: `${(31 / 33) * 100}%` }}
            />
          </div>

          <p className="font-mono text-xs text-secondary">31 / 33 checks passed</p>
        </div>

        <div className="space-y-3 rounded-lg border border-brand/25 bg-brand/5 p-4">
          <div className="flex items-center justify-between gap-3">
            <p className="font-mono text-xs text-brand-light">After revision</p>

            <CheckCircle2 className="size-5 text-status-success" aria-hidden="true" />
          </div>

          <div className="flex items-end gap-2">
            <span className="font-display text-4xl font-bold text-brand-light">33/33</span>

            <span className="pb-1 text-xs text-secondary">checks passed</span>
          </div>

          <div className="h-2 overflow-hidden rounded-full bg-panel-elevated">
            <div className="h-full w-full rounded-full bg-brand" />
          </div>

          <Badge variant="success" dot>
            Evaluation passed
          </Badge>
        </div>

        <p className="text-xs leading-relaxed text-muted">
          Example result from the Products controller evaluation. Not a live AI execution.
        </p>
      </div>
    </div>
  )
}
