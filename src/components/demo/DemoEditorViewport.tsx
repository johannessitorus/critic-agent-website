import { Suspense, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { LoaderCircle } from 'lucide-react'
import ContentErrorBoundary from '@/components/common/ContentErrorBoundary'

interface DemoEditorViewportProps {
  fallback: ReactNode
  children: (onReady: () => void) => ReactNode
}

const LOAD_TIMEOUT_MS = 12000

export default function DemoEditorViewport({ fallback, children }: DemoEditorViewportProps) {
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading')
  const [loaderReady, setLoaderReady] = useState(false)

  useEffect(() => {
    let active = true

    // Initialize before mounting React Monaco so CDN failures can go straight to the code viewer.
    void import('@monaco-editor/react')
      .then(({ loader }) => loader.init())
      .then(
        () => {
          if (active) setLoaderReady(true)
        },
        () => {
          if (active) setState('failed')
        },
      )

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (state !== 'loading') return
    const timeout = window.setTimeout(() => setState('failed'), LOAD_TIMEOUT_MS)
    return () => window.clearTimeout(timeout)
  }, [state])

  const fallbackContent = (
    <div className="flex h-full min-w-0 flex-col overflow-hidden">
      <p role="status" className="border-b border-line bg-panel px-4 py-2 text-xs text-secondary">
        Monaco tidak tersedia. Kode ditampilkan dalam mode teks.
      </p>
      <div className="min-h-0 flex-1 overflow-y-auto">{fallback}</div>
    </div>
  )

  return (
    <div className="relative h-88 min-w-0 overflow-hidden bg-panel-elevated lg:h-104">
      <ContentErrorBoundary fallback={fallbackContent}>
        {state === 'failed' ? (
          fallbackContent
        ) : (
          <>
            {state === 'loading' && (
              <p
                role="status"
                className="absolute inset-0 flex items-center justify-center gap-2 px-4 text-center text-sm text-secondary"
              >
                <LoaderCircle
                  aria-hidden="true"
                  className="size-4 animate-spin motion-reduce:animate-none"
                />
                Memuat editor PHP…
              </p>
            )}
            {loaderReady && (
              <div
                className="absolute inset-0 min-w-0"
                style={{ visibility: state === 'ready' ? 'visible' : 'hidden' }}
              >
                <Suspense fallback={null}>
                  {children(() =>
                    setState((current) => (current === 'loading' ? 'ready' : current)),
                  )}
                </Suspense>
              </div>
            )}
          </>
        )}
      </ContentErrorBoundary>
    </div>
  )
}

export function FallbackCode({ label, code }: { label: string; code: string }) {
  return (
    <pre
      aria-label={label}
      tabIndex={0}
      className="overflow-x-auto px-4 py-3 text-xs leading-6 text-foreground focus-visible:outline-offset-[-3px]"
    >
      <code>{code}</code>
    </pre>
  )
}
