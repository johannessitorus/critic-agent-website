import { DEMO_DISCLAIMER } from '@/data/demo'
import type { DemoExample, DemoResult, DemoScore, DemoStage } from '@/types/demo'

export const DEMO_STAGES = [
  { label: 'Initializing', description: 'Menyiapkan contoh controller.', progress: 15 },
  { label: 'Evaluating', description: 'Menampilkan tiga pemeriksaan contoh.', progress: 40 },
  { label: 'Generating Feedback', description: 'Menyiapkan temuan dan saran.', progress: 65 },
  { label: 'Revising Controller', description: 'Menyiapkan versi revisi.', progress: 85 },
  { label: 'Finalizing', description: 'Menghitung skor simulasi.', progress: 100 },
] as const satisfies readonly DemoStage[]

function delay(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    signal.throwIfAborted()
    const timer = setTimeout(() => {
      signal.removeEventListener('abort', abort)
      resolve()
    }, ms)

    function abort() {
      clearTimeout(timer)
      reject(signal.reason)
    }
    signal.addEventListener('abort', abort, { once: true })
  })
}

function calculateScore(passed: number, total: number): DemoScore {
  return { passed, total, percentage: total === 0 ? 0 : (passed / total) * 100 }
}

export async function simulateEvaluation(
  example: DemoExample,
  signal: AbortSignal,
  onProgress: (stage: DemoStage) => void,
): Promise<DemoResult> {
  const startedAt = performance.now()

  for (const stage of DEMO_STAGES) {
    signal.throwIfAborted()
    onProgress(stage)
    await delay(500, signal)
  }
  signal.throwIfAborted()

  const total = example.feedback.length
  const initial = example.feedback.filter(({ status }) => status === 'Passed').length
  const revised = example.feedback.filter(({ status }) => status !== 'Failed').length
  const initialScore = calculateScore(initial, total)
  const revisedScore = calculateScore(revised, total)

  return {
    controllerId: example.id,
    filename: example.filename,
    mode: 'simulation',
    disclaimer: DEMO_DISCLAIMER,
    initialScore,
    revisedScore,
    improvement: revisedScore.percentage - initialScore.percentage,
    revisionIterations: 1,
    feedback: example.feedback,
    originalCode: example.originalCode,
    revisedCode: example.revisedCode,
    durationMs: Math.round(performance.now() - startedAt),
  }
}
