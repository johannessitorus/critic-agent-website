import { useLayoutEffect, useRef, useState } from 'react'
import { DEMO_EXAMPLES } from '@/data/demo'
import { simulateEvaluation } from '@/features/demo/simulation'
import type { DemoEvaluation, DemoExample, EditorMode } from '@/types/demo'

export function useDemo() {
  const [example, setExample] = useState<DemoExample>(DEMO_EXAMPLES[0])
  const [evaluation, setEvaluation] = useState<DemoEvaluation>({ status: 'idle' })
  const [mode, setMode] = useState<EditorMode>('code')
  const activeRun = useRef<AbortController | null>(null)

  useLayoutEffect(() => () => activeRun.current?.abort(), [])

  function reset() {
    activeRun.current?.abort()
    activeRun.current = null
    setEvaluation({ status: 'idle' })
    setMode('code')
  }

  function selectExample(id: string) {
    const selected = DEMO_EXAMPLES.find((item) => item.id === id)
    if (activeRun.current || !selected || selected === example) return
    reset()
    setExample(selected)
  }

  async function run() {
    if (activeRun.current) return
    const controller = new AbortController()
    activeRun.current = controller
    setMode('code')

    try {
      const result = await simulateEvaluation(example, controller.signal, (stage) => {
        if (!controller.signal.aborted) setEvaluation({ status: 'running', stage })
      })
      if (!controller.signal.aborted) setEvaluation({ status: 'completed', result })
    } catch {
      if (!controller.signal.aborted) {
        setEvaluation({ status: 'error', message: 'Simulasi gagal. Jalankan evaluasi kembali.' })
      }
    } finally {
      if (activeRun.current === controller) activeRun.current = null
    }
  }

  return { example, evaluation, mode, setMode, reset, selectExample, run }
}
