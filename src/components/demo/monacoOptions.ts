import type { editor } from 'monaco-editor'

export const MONACO_OPTIONS = {
  accessibilitySupport: 'auto',
  automaticLayout: true,
  contextmenu: false,
  cursorBlinking: 'solid',
  domReadOnly: true,
  fontFamily: "'JetBrains Mono Variable', Consolas, monospace",
  fontSize: 13,
  lineHeight: 22,
  lineNumbers: 'on',
  lineNumbersMinChars: 3,
  minimap: { enabled: false },
  readOnly: true,
  scrollBeyondLastLine: false,
  smoothScrolling: false,
  wordWrap: 'on',
} satisfies editor.IStandaloneEditorConstructionOptions
