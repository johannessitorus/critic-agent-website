import { FlaskConical, Play, RotateCcw } from 'lucide-react'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import { DEMO_EXAMPLES } from '@/data/demo'
import type { DemoExample, DemoStatus } from '@/types/demo'

interface DemoToolbarProps {
  example: DemoExample
  status: DemoStatus
  onSelect: (id: string) => void
  onRun: () => void
  onReset: () => void
}

export default function DemoToolbar({
  example,
  status,
  onSelect,
  onRun,
  onReset,
}: DemoToolbarProps) {
  const running = status === 'running'

  return (
    <section
      aria-labelledby="playground-heading"
      className="rounded-lg border border-line bg-panel"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3 sm:px-5">
        <h2 id="playground-heading" className="text-lg">
          Controller Playground
        </h2>
        <Badge variant="primary">
          <FlaskConical aria-hidden="true" /> Simulation Mode
        </Badge>
      </div>

      <div className="flex flex-col gap-4 p-4 sm:p-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0 flex-1">
          <label htmlFor="demo-controller" className="block text-sm font-medium">
            Controller example
          </label>
          <select
            id="demo-controller"
            aria-describedby="demo-controller-description"
            value={example.id}
            disabled={running}
            onChange={(event) => onSelect(event.target.value)}
            className="mt-2 h-11 w-full rounded-md border border-line-strong bg-app px-3 text-sm disabled:opacity-60 sm:max-w-xs"
          >
            {DEMO_EXAMPLES.map(({ id, name }) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
          <p id="demo-controller-description" className="mt-2 text-sm text-secondary">
            {example.description}
          </p>
        </div>

        <div className="grid gap-2 min-[375px]:grid-cols-[1fr_auto] sm:flex">
          <Button className="h-11" isLoading={running} onClick={onRun}>
            {!running && <Play aria-hidden="true" />}
            {running ? 'Evaluating…' : status === 'completed' ? 'Run Again' : 'Run Evaluation'}
          </Button>
          <Button className="h-11" variant="outline" onClick={onReset}>
            <RotateCcw aria-hidden="true" /> Reset
          </Button>
        </div>
      </div>
    </section>
  )
}
