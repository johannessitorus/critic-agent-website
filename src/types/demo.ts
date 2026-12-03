export type ControllerId = 'products' | 'books' | 'inventory'
export type DemoEvaluation =
  | { status: 'idle' }
  | { status: 'running'; stage: DemoStage }
  | { status: 'completed'; result: DemoResult }
  | { status: 'error'; message: string }
export type DemoStatus = DemoEvaluation['status']
export type FeedbackSeverity = 'High' | 'Medium' | 'Low'
export type FeedbackStatus = 'Passed' | 'Improved' | 'Failed'
export type EditorMode = 'code' | 'diff'

export interface DemoFeedbackItem {
  id: string
  rule: string
  category: string
  severity: FeedbackSeverity
  status: FeedbackStatus
  finding: string
  recommendation: string
}

export interface DemoExample {
  id: ControllerId
  name: string
  filename: string
  description: string
  originalCode: string
  revisedCode: string
  feedback: readonly DemoFeedbackItem[]
}

export interface DemoScore {
  passed: number
  total: number
  percentage: number
}

export interface DemoResult {
  controllerId: ControllerId
  filename: string
  mode: 'simulation'
  disclaimer: string
  initialScore: DemoScore
  revisedScore: DemoScore
  improvement: number
  revisionIterations: number
  feedback: readonly DemoFeedbackItem[]
  originalCode: string
  revisedCode: string
  durationMs: number
}

export interface DemoStage {
  label: string
  description: string
  progress: number
}
