import { lazy } from 'react'
import { FileCode, LockKeyhole } from 'lucide-react'
import DemoEditorViewport, { FallbackCode } from '@/components/demo/DemoEditorViewport'

const MonacoCode = lazy(() => import('@/components/demo/MonacoCode'))

interface DemoCodeEditorProps {
  filename: string
  code?: string
  revised?: boolean
}

export default function DemoCodeEditor({ filename, code, revised = false }: DemoCodeEditorProps) {
  const title = revised ? 'Revised Controller' : 'Original Controller'
  const label = `${title} · ${filename}`

  return (
    <section
      aria-label={title}
      className="min-w-0 overflow-hidden rounded-lg border border-line bg-panel"
    >
      <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-line px-4 py-3">
        <div className="flex min-w-0 items-start gap-2.5">
          <FileCode aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-brand-light" />
          <div className="min-w-0">
            <h3 className="text-sm">{title}</h3>
            <p className="mt-0.5 font-mono text-xs break-all text-muted">{filename}</p>
          </div>
        </div>
        {code && (
          <span className="flex items-center gap-1.5 text-xs text-secondary">
            <LockKeyhole aria-hidden="true" className="size-3" />
            {revised ? 'Revised · Read-only' : 'Read-only'}
          </span>
        )}
      </header>
      {code ? (
        <DemoEditorViewport fallback={<FallbackCode label={label} code={code} />}>
          {(onReady) => <MonacoCode code={code} label={label} onReady={onReady} />}
        </DemoEditorViewport>
      ) : (
        <div className="grid min-h-40 place-items-center px-5 py-10 lg:h-104">
          <p className="max-w-60 text-center text-sm text-secondary">
            Revised code tersedia setelah simulasi evaluasi selesai.
          </p>
        </div>
      )}
    </section>
  )
}
