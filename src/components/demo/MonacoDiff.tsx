import { useLayoutEffect, useRef } from 'react'
import { DiffEditor } from '@monaco-editor/react'
import type { editor } from 'monaco-editor'
import { MONACO_OPTIONS } from '@/components/demo/monacoOptions'

interface MonacoDiffProps {
  original: string
  revised: string
  onReady: () => void
}

const DIFF_OPTIONS = {
  ...MONACO_OPTIONS,
  originalEditable: false,
  originalAriaLabel: 'Original Controller diff',
  modifiedAriaLabel: 'Revised Controller diff',
  renderIndicators: true,
  renderSideBySide: true,
  useInlineViewWhenSpaceIsLimited: true,
  renderSideBySideInlineBreakpoint: 800,
} satisfies editor.IStandaloneDiffEditorConstructionOptions

export default function MonacoDiff({ original, revised, onReady }: MonacoDiffProps) {
  const diffEditor = useRef<editor.IStandaloneDiffEditor | null>(null)

  useLayoutEffect(() => {
    return () => {
      const instance = diffEditor.current
      const models = instance?.getModel()
      if (!instance || !models) return

      // Monaco requires detaching both models before the React wrapper disposes the widget.
      instance.setModel(null)
      models.original.dispose()
      models.modified.dispose()
      diffEditor.current = null
    }
  }, [])

  return (
    <div className="flex h-full min-w-0 flex-col">
      <div className="flex gap-3 border-b border-line px-4 py-2 text-xs">
        <span className="text-status-error">− Removed</span>
        <span className="text-brand-light">+ Added</span>
      </div>
      <div className="min-h-0 min-w-0 flex-1">
        <DiffEditor
          language="php"
          theme="vs-dark"
          original={original}
          modified={revised}
          loading={null}
          options={DIFF_OPTIONS}
          onMount={(instance) => {
            diffEditor.current = instance
            onReady()
          }}
        />
      </div>
    </div>
  )
}
