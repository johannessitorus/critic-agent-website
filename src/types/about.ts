export interface ResearchStep {
  title: string
  description: string
}

export interface ResearchTechnology {
  name: string
  category: string
  description: string
}

export interface ResearchResult {
  controller: string
  initialPassed: number
  revisedPassed: number
  totalChecks: number
  revisionIterations: number
}

export interface TeamMember {
  name: string
  role?: string
  photo?: string
  description?: string
  github?: string
  linkedin?: string
}
