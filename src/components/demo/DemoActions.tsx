import { useLayoutEffect, useRef, useState } from 'react'
import { Copy, Download, FileJson } from 'lucide-react'
import Button from '@/components/ui/Button'
import type { DemoResult } from '@/types/demo'
import { downloadFile } from '@/utils/download'

export default function DemoActions({ result }: { result: DemoResult }) {
  const [message, setMessage] = useState('')
  const [copyPending, setCopyPending] = useState(false)
  const copyRequest = useRef<{ showFeedback: boolean } | null>(null)

  useLayoutEffect(
    () => () => {
      copyRequest.current = null
    },
    [],
  )

  async function copyCode() {
    if (copyRequest.current) return
    const request = { showFeedback: true }
    copyRequest.current = request
    setMessage('')
    setCopyPending(true)

    let feedback: string
    try {
      await navigator.clipboard.writeText(result.revisedCode)
      feedback = 'Revised code disalin ke clipboard.'
    } catch {
      feedback = 'Clipboard tidak tersedia. Gunakan Download PHP untuk menyimpan kode.'
    }

    if (copyRequest.current !== request) return
    copyRequest.current = null
    setCopyPending(false)
    if (request.showFeedback) setMessage(feedback)
  }

  function exportResult(format: 'php' | 'json') {
    if (copyRequest.current) copyRequest.current.showFeedback = false

    try {
      if (format === 'php') {
        downloadFile(result.filename, result.revisedCode, 'text/plain;charset=utf-8')
      } else {
        downloadFile(
          `${result.controllerId}-evaluation-report.json`,
          JSON.stringify(result, null, 2) + '\n',
          'application/json;charset=utf-8',
        )
      }
      setMessage('Unduhan dimulai.')
    } catch {
      setMessage('Unduhan gagal dimulai. Coba lagi.')
    }
  }

  return (
    <section
      aria-labelledby="export-heading"
      className="rounded-lg border border-line bg-panel p-4 sm:p-5"
    >
      <h2 id="export-heading" className="mb-3 text-lg">
        Export Results
      </h2>
      <div className="grid gap-2 sm:flex sm:flex-wrap">
        <Button className="h-11" onClick={copyCode} isLoading={copyPending}>
          {!copyPending && <Copy aria-hidden="true" />} Copy Revised Code
        </Button>
        <Button className="h-11" variant="outline" onClick={() => exportResult('php')}>
          <Download aria-hidden="true" /> Download PHP
        </Button>
        <Button className="h-11" variant="outline" onClick={() => exportResult('json')}>
          <FileJson aria-hidden="true" /> Download Report
        </Button>
      </div>
      <p role="status" className="mt-2 min-h-6 text-sm text-secondary">
        {message}
      </p>
    </section>
  )
}
