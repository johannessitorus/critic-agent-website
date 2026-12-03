import type { LucideIcon } from 'lucide-react'

export interface ProblemItem {
  id: string
  title: string
  description: string
  icon: LucideIcon
}

export interface FeatureItem {
  id: string
  title: string
  description: string
  icon: LucideIcon
}

export interface WorkflowStep {
  id: string
  number: string
  title: string
  description: string
  icon: LucideIcon
}

export interface EvaluationMetric {
  id: string
  value: string
  label: string
  description: string
}

export interface TechnologyItem {
  id: string
  name: string
  category: string
  description: string
  icon: LucideIcon
}
