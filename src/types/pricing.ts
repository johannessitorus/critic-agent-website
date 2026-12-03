export type PricingPlanId = 'single-controller' | 'controller-bundle' | 'installation-support'
export type BillingUnit = 'controller' | 'controller-package' | 'installation-package'

export type PricingFeature = {
  label: string
  description: string
}

export interface PricingPlan<Feature extends string> {
  name: string
  price: number
  controllerCount: number
  billingUnit: BillingUnit
  description: string
  features: readonly Feature[]
  note: string
  action: string
}

export interface PricingFAQItem {
  question: string
  answer: string
  link?: { to: string; label: string }
}
