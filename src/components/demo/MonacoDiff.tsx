import { useLayoutEffect, useRef, useState } from 'react'
import { loader } from '@monaco-editor/react'
import type { editor } from 'monaco-editor'
import { MONACO_OPTIONS } from '@/components/demo/monacoOptions'

interface MonacoDiffProps {
  original: string
  revised: string
  onReady: () => void
}

const DIFF_OPTIONS = {
  ...MONACO_OPTIONS,
  theme: 'vs-dark',
  originalEditable: false,
  originalAriaLabel: 'Original Controller diff',
  modifiedAriaLabel: 'Revised Controller diff',
  renderIndicators: true,
  renderSideBySide: true,
  useInlineViewWhenSpaceIsLimited: true,
  renderSideBySideInlineBreakpoint: 800,
} satisfies editor.IStandaloneDiffEditorConstructionOptions

export default function MonacoDiff({ original, revised, onReady }: MonacoDiffProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [failure, setFailure] = useState<Error>()

  useLayoutEffect(() => {
    let active = true
    let instance: editor.IStandaloneDiffEditor | undefined
    let originalModel: editor.ITextModel | undefined
    let modifiedModel: editor.ITextModel | undefined

    void loader
      .init()
      .then((monaco) => {
        if (!active || !containerRef.current) return

        const before = monaco.editor.createModel(original, 'php')
        originalModel = before
        const after = monaco.editor.createModel(revised, 'php')
        modifiedModel = after
        const widget = monaco.editor.createDiffEditor(containerRef.current, DIFF_OPTIONS)
        instance = widget
        widget.setModel({ original: before, modified: after })
        onReady()
      })
      .catch(() => {
        if (active) setFailure(new Error('Monaco Diff Editor failed to initialize'))
      })

    return () => {
      active = false
      instance?.setModel(null)
      instance?.dispose()
      originalModel?.dispose()
      modifiedModel?.dispose()
    }
  }, [original, revised, onReady])

  if (failure) throw failure

  return (
    <div className="flex h-full min-w-0 flex-col">
      <div className="flex gap-3 border-b border-line px-4 py-2 text-xs">
        <span className="text-status-error">− Removed</span>
        <span className="text-brand-light">+ Added</span>
      </div>
      <div ref={containerRef} className="min-h-0 min-w-0 flex-1" />
    </div>
  )
}
