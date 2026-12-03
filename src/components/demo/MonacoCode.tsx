import Editor from '@monaco-editor/react'
import { MONACO_OPTIONS } from '@/components/demo/monacoOptions'

interface MonacoCodeProps {
  code: string
  label: string
  onReady: () => void
}

export default function MonacoCode({ code, label, onReady }: MonacoCodeProps) {
  return (
    <Editor
      language="php"
      theme="vs-dark"
      value={code}
      options={{ ...MONACO_OPTIONS, ariaLabel: label }}
      loading={null}
      onMount={onReady}
    />
  )
}
