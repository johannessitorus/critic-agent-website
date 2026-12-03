import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { isPlanId } from '../../../shared/pricing.ts'
import Section from '@/components/common/Section'
import SectionHeading from '@/components/common/SectionHeading'
import OrderForm from '@/components/order/OrderForm'
import { ORDER_STEPS } from '@/data/order'
import { formatRupiah, PRICING_PLANS, PRICING_PLAN_IDS } from '@/data/pricing'

export default function OrderPage() {
  const [params, setParams] = useSearchParams()
  const [submitting, setSubmitting] = useState(false)
  const requested = params.get('plan')
  const selected = requested && isPlanId(requested) ? requested : undefined

  return (
    <>
      <Section spacing="md" className="pb-0 lg:pb-0">
        <SectionHeading
          as="h1"
          eyebrow="Order"
          title="Let's improve your code."
          description="Lengkapi informasi untuk mengajukan pemesanan layanan Critic Agent."
        />
        <p className="mt-3 text-sm text-secondary">
          Pengajuan diperiksa oleh tim. Pembayaran tersedia di Midtrans Sandbox setelah persetujuan.
        </p>
        <div className="mt-6 max-w-lg">
          <label htmlFor="order-plan" className="font-display text-lg font-semibold">
            Service Selection
          </label>
          <select
            id="order-plan"
            value={selected ?? ''}
            disabled={submitting}
            onChange={(event) => {
              const plan = event.target.value
              const next = new URLSearchParams(params)
              if (isPlanId(plan)) next.set('plan', plan)
              else next.delete('plan')
              setParams(next, { replace: true, preventScrollReset: true })
            }}
            className="mt-2 h-11 w-full rounded-md border border-line-strong bg-panel px-3 text-sm"
          >
            <option value="">Pilih paket layanan</option>
            {PRICING_PLAN_IDS.map((id) => (
              <option key={id} value={id}>
                {PRICING_PLANS[id].name} · {formatRupiah(PRICING_PLANS[id].price)}
              </option>
            ))}
          </select>
          {selected && (
            <p className="mt-2 text-xs text-secondary">Mengganti paket memulai formulir baru.</p>
          )}
        </div>
      </Section>
      <Section spacing="md">
        {selected ? (
          <OrderForm key={selected} planId={selected} onSubmitting={setSubmitting} />
        ) : (
          <p className="text-sm text-secondary">
            Pilih salah satu layanan untuk membuka formulir pengajuan.
          </p>
        )}
      </Section>
      <Section spacing="md" variant="surface" bordered aria-labelledby="order-process">
        <h2 id="order-process" className="mb-5 text-2xl">
          Order Process
        </h2>
        <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {ORDER_STEPS.map(({ title, detail }, index) => (
            <li key={title} className="border-t border-line-strong pt-3">
              <span className="font-mono text-xs text-brand-light">
                {String(index + 1).padStart(2, '0')}
              </span>
              <h3 className="mt-1 text-base">{title}</h3>
              <p className="mt-1 text-sm text-secondary">{detail}</p>
            </li>
          ))}
        </ol>
      </Section>
    </>
  )
}
