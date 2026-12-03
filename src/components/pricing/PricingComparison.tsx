import { Check, Minus } from 'lucide-react'

import Section from '@/components/common/Section'
import { PRICING_FEATURES, PRICING_PLANS, PRICING_PLAN_IDS, formatRupiah } from '@/data/pricing'

const headerCell = 'border-b border-line px-4 py-3'
const bodyCell = 'border-b border-line px-4 py-3 text-secondary'
const plans = PRICING_PLAN_IDS.map((id) => PRICING_PLANS[id])

export default function PricingComparison() {
  return (
    <Section spacing="md" bordered variant="surface" aria-labelledby="pricing-comparison">
      <h2 id="pricing-comparison">Service Comparison</h2>
      <p className="mt-2 mb-5 text-sm text-secondary">
        Bandingkan cakupan evaluasi controller dengan bantuan menjalankan Critic Agent secara lokal.
      </p>
      <p id="comparison-scroll-help" className="mb-2 text-xs text-muted min-[656px]:hidden">
        Geser tabel ke samping untuk melihat semua paket.
      </p>
      <div
        id="pricing-comparison-scroll"
        role="region"
        aria-label="Tabel perbandingan paket Critic Agent"
        aria-describedby="comparison-scroll-help"
        tabIndex={0}
        className="overflow-x-auto rounded-lg border border-line bg-app"
      >
        <table className="w-full min-w-152 border-collapse text-left text-sm">
          <caption className="sr-only">
            Perbandingan harga dan cakupan tiga paket Critic Agent
          </caption>
          <thead className="bg-panel-elevated text-foreground">
            <tr>
              <th scope="col" className={headerCell}>
                Service
              </th>
              {plans.map(({ name }) => (
                <th key={name} scope="col" className={headerCell}>
                  {name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="[&>tr:last-child>*]:border-b-0">
            <tr>
              <th scope="row" className={headerCell}>
                Price
              </th>
              {plans.map(({ name, price }) => (
                <td key={name} className={bodyCell}>
                  {formatRupiah(price)}
                </td>
              ))}
            </tr>
            <tr>
              <th scope="row" className={headerCell}>
                Controllers reviewed
              </th>
              {plans.map(({ name, controllerCount }) => (
                <td key={name} className={bodyCell}>
                  {controllerCount || 'Tidak termasuk'}
                </td>
              ))}
            </tr>
            {Object.entries(PRICING_FEATURES).map(([key, feature]) => (
              <tr key={key}>
                <th scope="row" className={headerCell}>
                  {feature.label}
                </th>
                {plans.map(({ name, features }) => {
                  const included = features.some((featureId) => featureId === key)
                  return (
                    <td key={name} className={bodyCell}>
                      <span className="flex items-center gap-2">
                        {included ? (
                          <Check aria-hidden="true" className="size-4 shrink-0 text-brand-light" />
                        ) : (
                          <Minus aria-hidden="true" className="size-4 shrink-0 text-muted" />
                        )}
                        {included ? 'Termasuk' : 'Tidak termasuk'}
                      </span>
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Section>
  )
}
