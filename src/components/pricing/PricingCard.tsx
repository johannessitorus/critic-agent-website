import { Check } from 'lucide-react'

import ActionLink from '@/components/common/ActionLink'
import Badge from '@/components/ui/Badge'
import { Card, CardDescription, CardTitle } from '@/components/ui/Card'
import {
  BUNDLE_VALUE,
  PRICING_FEATURES,
  PRICING_PLANS,
  billingLabel,
  formatRupiah,
  planOrderPath,
} from '@/data/pricing'
import type { PricingPlanId } from '@/types/pricing'

export default function PricingCard({ planId }: { planId: PricingPlanId }) {
  const plan = PRICING_PLANS[planId]
  const value = planId === 'controller-bundle' ? BUNDLE_VALUE : undefined
  const features = plan.features.map((key) => PRICING_FEATURES[key].description)

  return (
    <Card
      variant={value ? 'featured' : 'default'}
      className="h-full min-w-0 gap-5 rounded-lg p-5 xl:p-6"
    >
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <CardTitle className="text-[1.125rem]">{plan.name}</CardTitle>
          {value && (
            <Badge size="sm" variant="primary">
              Best Value
            </Badge>
          )}
        </div>
        <CardDescription>{plan.description}</CardDescription>
      </div>
      <div>
        <p className="font-display text-3xl leading-tight font-bold tracking-tight">
          {formatRupiah(plan.price)}
        </p>
        <p className="mt-1 text-sm text-secondary">
          {billingLabel(plan.billingUnit, plan.controllerCount)}
        </p>
      </div>
      <ul className="space-y-2.5 border-t border-line pt-5 text-sm">
        {plan.controllerCount > 0 && (
          <li className="flex items-start gap-2.5">
            <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-brand-light" />
            Pemeriksaan {plan.controllerCount} controller
          </li>
        )}
        {features.map((feature) => (
          <li key={feature} className="flex items-start gap-2.5">
            <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-brand-light" />
            {feature}
          </li>
        ))}
      </ul>
      <div className="mt-auto space-y-4">
        {value ? (
          <p className="text-xs text-secondary">
            <strong className="font-semibold text-brand-light">
              Hemat {formatRupiah(value.saving)} ({value.savingPercent}%)
            </strong>{' '}
            dari harga satuan {formatRupiah(value.separatePrice)}. Harga efektif{' '}
            {formatRupiah(value.perController)} per controller.
          </p>
        ) : (
          <p className="text-xs text-secondary">{plan.note}</p>
        )}
        <ActionLink
          to={planOrderPath(planId)}
          variant={value ? 'primary' : 'outline'}
          className="w-full"
        >
          {plan.action}
        </ActionLink>
      </div>
    </Card>
  )
}
