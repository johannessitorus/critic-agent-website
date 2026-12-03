import { lazy } from 'react'
import { GitCompare, LockKeyhole } from 'lucide-react'
import DemoEditorViewport, { FallbackCode } from '@/components/demo/DemoEditorViewport'
import type { DemoResult } from '@/types/demo'

const MonacoDiff = lazy(() => import('@/components/demo/MonacoDiff'))

export default function DemoDiffEditor({ result }: { result: DemoResult }) {
  const fallback = (
    <div className="grid min-w-0 gap-px bg-line lg:grid-cols-2">
      {[
        ['Original Controller', result.originalCode],
        ['Revised Controller', result.revisedCode],
      ].map(([label, code]) => (
        <div key={label} className="min-w-0 bg-panel-elevated">
          <h4 className="px-4 pt-3 text-sm">{label}</h4>
          <FallbackCode label={label} code={code} />
        </div>
      ))}
    </div>
  )

  return (
    <section
      aria-label="Controller Diff"
      className="min-w-0 overflow-hidden rounded-lg border border-line bg-panel"
    >
      <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-line px-4 py-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <GitCompare aria-hidden="true" className="size-4 shrink-0 text-brand-light" />
          <div className="min-w-0">
            <h3 className="text-sm">Original → Revised</h3>
            <p className="mt-0.5 font-mono text-xs break-all text-muted">{result.filename}</p>
          </div>
        </div>
        <span className="flex items-center gap-1 text-xs text-secondary">
          <LockKeyhole aria-hidden="true" className="size-3" /> Read-only
        </span>
      </header>
      <DemoEditorViewport fallback={fallback}>
        {(onReady) => (
          <MonacoDiff
            original={result.originalCode}
            revised={result.revisedCode}
            onReady={onReady}
          />
        )}
      </DemoEditorViewport>
    </section>
  )
}
