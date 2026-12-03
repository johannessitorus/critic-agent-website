import { CodeXml, GitCompare, Info } from 'lucide-react'
import Section from '@/components/common/Section'
import SectionHeading from '@/components/common/SectionHeading'
import DemoActions from '@/components/demo/DemoActions'
import DemoCodeEditor from '@/components/demo/DemoCodeEditor'
import DemoDiffEditor from '@/components/demo/DemoDiffEditor'
import DemoFeedback from '@/components/demo/DemoFeedback'
import DemoProgress from '@/components/demo/DemoProgress'
import DemoScore from '@/components/demo/DemoScore'
import DemoToolbar from '@/components/demo/DemoToolbar'
import Button from '@/components/ui/Button'
import { DEMO_DISCLAIMER } from '@/data/demo'
import { useDemo } from '@/features/demo/useDemo'

export default function DemoPage() {
  const { example, evaluation, mode, setMode, reset, selectExample, run } = useDemo()
  const result = evaluation.status === 'completed' ? evaluation.result : undefined

  return (
    <Section spacing="sm" className="lg:pb-14" aria-labelledby="demo-heading">
      <div className="space-y-5">
        <header className="space-y-3">
          <SectionHeading
            as="h1"
            id="demo-heading"
            title="Interactive Demo"
            description="Bandingkan kode dan feedback untuk tiga contoh Laravel REST API controller."
          />
          <div className="flex items-start gap-3 rounded-md border border-line bg-panel px-4 py-2.5 text-sm text-secondary">
            <Info aria-hidden="true" className="mt-1 size-4 shrink-0 text-brand-light" />
            <p>{DEMO_DISCLAIMER}</p>
          </div>
        </header>

        <DemoToolbar
          example={example}
          status={evaluation.status}
          onSelect={selectExample}
          onRun={() => void run()}
          onReset={reset}
        />
        <DemoProgress evaluation={evaluation} />

        <section aria-labelledby="workspace-heading" className="min-w-0">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 id="workspace-heading" className="text-xl">
              Controller Workspace
            </h2>
            <div
              role="group"
              aria-label="Editor mode"
              className="flex flex-wrap gap-1 rounded-md border border-line bg-panel p-1"
            >
              <Button
                variant={mode === 'code' ? 'secondary' : 'ghost'}
                className="h-9"
                aria-pressed={mode === 'code'}
                onClick={() => setMode('code')}
              >
                <CodeXml aria-hidden="true" /> Code View
              </Button>
              <Button
                variant={mode === 'diff' ? 'secondary' : 'ghost'}
                className="h-9"
                aria-pressed={mode === 'diff'}
                disabled={!result}
                onClick={() => setMode('diff')}
              >
                <GitCompare aria-hidden="true" /> Diff View
              </Button>
            </div>
          </div>
          {mode === 'diff' && result ? (
            <DemoDiffEditor result={result} />
          ) : (
            <div className="grid min-w-0 gap-3 lg:grid-cols-2">
              <DemoCodeEditor filename={example.filename} code={example.originalCode} />
              <DemoCodeEditor filename={example.filename} code={result?.revisedCode} revised />
            </div>
          )}
        </section>

        {result && (
          <>
            <DemoScore result={result} />
            <DemoFeedback feedback={result.feedback} />
            <DemoActions result={result} />
          </>
        )}
      </div>
    </Section>
  )
}
