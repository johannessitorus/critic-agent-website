import { Check, Circle, CircleAlert, LoaderCircle } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { DEMO_STAGES } from '@/features/demo/simulation'
import type { DemoEvaluation } from '@/types/demo'
import { cn } from '@/utils/cn'

export default function DemoProgress({ evaluation }: { evaluation: DemoEvaluation }) {
  const reducedMotion = useReducedMotion()
  const { status } = evaluation
  const stage = status === 'running' ? evaluation.stage : undefined
  const error = status === 'error' ? evaluation.message : undefined
  const completed = status === 'completed'
  const progress = completed ? 100 : (stage?.progress ?? 0)
  const label = completed
    ? 'Simulation complete'
    : (stage?.label ?? (error ? 'Evaluation failed' : 'Ready to run'))

  return (
    <section
      aria-labelledby="progress-heading"
      className="rounded-lg border border-line bg-panel p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <h2 id="progress-heading" className="text-lg">
          Evaluation Progress
        </h2>
        <p role="status" className="flex items-center gap-2 text-sm text-secondary">
          {stage && (
            <LoaderCircle
              aria-hidden="true"
              className="size-4 animate-spin text-brand-light motion-reduce:animate-none"
            />
          )}
          {completed && <Check aria-hidden="true" className="size-4 text-brand-light" />}
          {error && <CircleAlert aria-hidden="true" className="size-4 text-status-error" />}
          <span>{label}</span>
          <span className="font-mono text-xs text-foreground">{progress}%</span>
        </p>
      </div>
      <div
        role="progressbar"
        aria-labelledby="progress-heading"
        aria-valuenow={progress}
        aria-valuemin={0}
        aria-valuemax={100}
        className="mt-3 h-1.5 overflow-hidden rounded-full bg-panel-hover"
      >
        <motion.div
          className="h-full origin-left rounded-full bg-brand"
          initial={false}
          animate={{ scaleX: progress / 100 }}
          transition={{ duration: reducedMotion ? 0 : 0.2 }}
        />
      </div>
      <ol className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5 lg:gap-4">
        {DEMO_STAGES.map((step) => {
          const current = step === stage
          const done = completed || step.progress < progress
          const Icon = done ? Check : current ? LoaderCircle : Circle
          return (
            <li key={step.label} aria-current={current ? 'step' : undefined} className="flex gap-2">
              <Icon
                aria-hidden="true"
                className={cn(
                  'mt-0.5 size-4 shrink-0',
                  done || current ? 'text-brand-light' : 'text-muted',
                  current && 'animate-spin motion-reduce:animate-none',
                )}
              />
              <div>
                <span
                  className={cn(
                    'block text-xs font-medium',
                    current ? 'text-brand-light' : 'text-foreground',
                  )}
                >
                  {step.label}
                  {done && <span className="sr-only"> (completed)</span>}
                </span>
                <p className="mt-1 text-xs text-muted">{step.description}</p>
              </div>
            </li>
          )
        })}
      </ol>
      {error && (
        <p role="alert" className="mt-3 text-sm text-status-error">
          {error}
        </p>
      )}
    </section>
  )
}
