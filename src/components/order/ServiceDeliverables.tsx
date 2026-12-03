import { PRICING_PLANS, PRICING_PLAN_IDS } from '@/data/pricing'
import { serviceDeliverables } from '@/data/order'
import type { PricingPlanId } from '@/types/pricing'

export default function ServiceDeliverables({ planId }: { planId?: PricingPlanId }) {
  return (
    <section aria-labelledby="service-deliverables">
      <h2 id="service-deliverables" className="text-xl">
        What You’ll Receive
      </h2>
      <p className="mt-2 text-sm text-secondary">
        Tim menyiapkan hasil evaluasi dan mengirim arsip ZIP secara manual. Paket instalasi berupa
        pendampingan dan panduan penggunaan.
      </p>
      <div className={planId ? 'mt-4' : 'mt-5 grid gap-5 md:grid-cols-3'}>
        {(planId ? [planId] : PRICING_PLAN_IDS).map((id) => (
          <div key={id} className="border-t border-line pt-3">
            {!planId && <h3 className="mb-2 text-base">{PRICING_PLANS[id].name}</h3>}
            <ul className="list-disc space-y-1 pl-4 text-sm leading-relaxed text-secondary">
              {serviceDeliverables(id).map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}
