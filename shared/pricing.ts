export const PLAN_PRICING = {
  'single-controller': { price: 10_000, controllerCount: 1 },
  'controller-bundle': { price: 40_000, controllerCount: 5 },
  'installation-support': { price: 50_000, controllerCount: 0 },
} as const

export type PricingPlanId = keyof typeof PLAN_PRICING

export function isPlanId(value: string): value is PricingPlanId {
  return Object.hasOwn(PLAN_PRICING, value)
}

export const PLAN_IDS = Object.keys(PLAN_PRICING) as [PricingPlanId, ...PricingPlanId[]]
