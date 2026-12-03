import { useRef, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm, useWatch } from 'react-hook-form'

import { DELIVERY_OPTIONS, orderSchema } from '../../../shared/orders.ts'
import type { OrderFormValues, OrderRequest } from '../../../shared/orders.ts'
import { Card } from '@/components/ui/Card'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import ActionLink from '@/components/common/ActionLink'
import OrderRequirements from '@/components/order/OrderRequirements'
import ServiceDeliverables from '@/components/order/ServiceDeliverables'
import { DELIVERY_LABELS } from '@/data/order'
import { billingLabel, formatRupiah, PRICING_PLANS } from '@/data/pricing'
import { CONTACT } from '@/constants/contact'
import { createOrder, privateStatusPath } from '@/services/order-api'
import type { PrivateAccess } from '@/services/order-api'
import type { PricingPlanId } from '@/types/pricing'
import { buildWhatsAppUrl } from '@/utils/whatsapp'

type Receipt = { access: PrivateAccess; name: string }

function SubmittedOrder({ receipt, planId }: { receipt: Receipt; planId: PricingPlanId }) {
  const [copyStatus, setCopyStatus] = useState('')
  const plan = PRICING_PLANS[planId]
  const privatePath = privateStatusPath(receipt.access)
  const message = [
    'Halo tim Critic Agent.',
    '',
    'Saya telah mengajukan pemesanan layanan.',
    '',
    `Order ID: ${receipt.access.reference}`,
    `Nama: ${receipt.name}`,
    `Layanan: ${plan.name}`,
    '',
    'Saya ingin mengirimkan kebutuhan layanan untuk proses verifikasi.',
    '',
    'Terima kasih.',
  ].join('\n')
  const contactUrl = buildWhatsAppUrl(CONTACT.whatsappNumber, message)

  async function copy(value: string, label: string) {
    try {
      await navigator.clipboard.writeText(value)
      setCopyStatus(label + ' disalin.')
    } catch {
      setCopyStatus('Clipboard tidak tersedia. Salin teks atau tautan secara manual.')
    }
  }

  return (
    <Card role="region" aria-labelledby="request-created">
      <h2 id="request-created" className="text-xl">
        Order Request Created
      </h2>
      <p role="status" className="text-sm text-secondary">
        Pengajuan tersimpan. Simpan tautan status privat untuk membuka pesanan kembali. Bagikan
        hanya Order ID kepada tim.
      </p>
      <div>
        <p className="text-xs text-secondary">Order ID</p>
        <p className="font-mono text-sm break-all text-brand-light">{receipt.access.reference}</p>
      </div>
      <div className="flex flex-wrap gap-3">
        <ActionLink to={privatePath}>Open Order Status</ActionLink>
        <Button
          variant="outline"
          onClick={() =>
            void copy(new URL(privatePath, window.location.origin).href, 'Tautan privat')
          }
        >
          Copy Private Link
        </Button>
      </div>
      <p className="text-sm text-secondary">
        {contactUrl
          ? 'Buka WhatsApp untuk mengirim pesan konfirmasi dan kebutuhan. Pesan belum dikirim.'
          : 'Nomor WhatsApp resmi belum dikonfigurasi. Anda dapat menyalin pesan untuk digunakan setelah kontak tersedia.'}
      </p>
      <pre
        tabIndex={0}
        aria-label="Confirmation message"
        className="max-h-48 overflow-auto rounded-md border border-line bg-app p-3 text-xs break-words whitespace-pre-wrap"
      >
        {message}
      </pre>
      <div className="flex flex-wrap gap-3">
        {contactUrl && (
          <ActionLink href={contactUrl} variant="outline">
            Open WhatsApp
          </ActionLink>
        )}
        <Button variant="outline" onClick={() => void copy(message, 'Pesan konfirmasi')}>
          Copy Confirmation Message
        </Button>
      </div>
      <p role="status" className="text-sm text-secondary">
        {copyStatus}
      </p>
    </Card>
  )
}

export default function OrderForm({
  planId,
  onSubmitting,
}: {
  planId: PricingPlanId
  onSubmitting: (busy: boolean) => void
}) {
  const plan = PRICING_PLANS[planId]
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<OrderFormValues, unknown, OrderRequest>({
    resolver: zodResolver(orderSchema),
    defaultValues: { planId, delivery: 'both', consent: false },
  })

  const [error, setError] = useState('')
  const [receipt, setReceipt] = useState<Receipt>()
  const submission = useRef<{ body: string; key: string } | undefined>(undefined)
  const customerName = useWatch({ control, name: 'customer.name' })
  const delivery = useWatch({ control, name: 'delivery' })
  const submitting = useRef(false)

  async function submit(order: OrderRequest) {
    if (submitting.current) return
    submitting.current = true
    setError('')
    onSubmitting(true)
    try {
      const body = JSON.stringify(order)
      if (submission.current?.body !== body) submission.current = { body, key: crypto.randomUUID() }
      const access = await createOrder(order, submission.current.key)
      setReceipt({ access, name: order.customer.name })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Pengajuan belum dapat disimpan.')
    } finally {
      submitting.current = false
      onSubmitting(false)
    }
  }

  if (receipt) return <SubmittedOrder receipt={receipt} planId={planId} />

  return (
    <form
      noValidate
      onSubmit={(event) => void handleSubmit(submit)(event)}
      className="grid min-w-0 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(20rem,0.58fr)] lg:items-start"
    >
      <input type="hidden" {...register('planId')} />
      <div className="min-w-0 space-y-6">
        <fieldset className="min-w-0 border-t border-line pt-4">
          <legend className="pr-3 font-display text-xl font-semibold">Customer Information</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Full Name"
              autoComplete="name"
              required
              maxLength={100}
              {...register('customer.name')}
              error={errors.customer?.name?.message}
            />
            <Input
              label="Email Address"
              type="email"
              autoComplete="email"
              required
              maxLength={254}
              {...register('customer.email')}
              error={errors.customer?.email?.message}
            />
            <Input
              label="WhatsApp Number"
              type="tel"
              autoComplete="tel"
              required
              maxLength={32}
              placeholder="+62…"
              helperText="Gunakan kode negara, misalnya +62 untuk Indonesia."
              {...register('customer.whatsapp')}
              error={errors.customer?.whatsapp?.message}
            />
          </div>
        </fieldset>
        <OrderRequirements planId={planId} register={register} errors={errors} />
        <fieldset className="min-w-0 border-t border-line pt-4">
          <legend className="pr-3 font-display text-xl font-semibold">Delivery Preference</legend>
          <p className="mb-3 text-sm text-secondary">
            Tim mengirim hasil secara manual melalui kanal yang dipilih.
          </p>
          <div className="flex flex-wrap gap-2">
            {DELIVERY_OPTIONS.map((option) => (
              <label
                key={option}
                className="flex min-h-11 cursor-pointer items-center gap-2 rounded-md border border-line-strong px-3 text-sm has-checked:border-brand"
              >
                <input
                  type="radio"
                  value={option}
                  {...register('delivery')}
                  className="accent-brand"
                />
                {DELIVERY_LABELS[option]}
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      <Card className="min-w-0 gap-5 p-4 sm:p-5">
        <h2 className="text-xl">Order Summary</h2>
        <dl className="space-y-2 text-sm">
          <div>
            <dt className="text-muted">Selected Service</dt>
            <dd className="font-medium">
              {plan.name} · {billingLabel(plan.billingUnit, plan.controllerCount)}
            </dd>
          </div>
          {plan.controllerCount > 0 && (
            <div>
              <dt className="text-muted">Controller Quantity</dt>
              <dd>{plan.controllerCount}</dd>
            </div>
          )}
          <div>
            <dt className="text-muted">Customer Name</dt>
            <dd className="wrap-anywhere">{customerName?.trim() || '—'}</dd>
          </div>
          <div>
            <dt className="text-muted">Delivery</dt>
            <dd>{DELIVERY_LABELS[delivery]}</dd>
          </div>
          <div>
            <dt className="text-muted">Payment Method</dt>
            <dd>Midtrans Snap Sandbox</dd>
          </div>
        </dl>
        <div className="border-y border-line py-3">
          <p className="text-sm text-secondary">Estimated Total</p>
          <output className="font-display text-2xl font-bold text-brand-light">
            {formatRupiah(plan.price)}
          </output>
        </div>
        <p className="text-sm text-secondary">
          Pengajuan memulai verifikasi kebutuhan. Pembayaran sandbox tersedia setelah tim menyetujui
          pesanan.
        </p>
        <ServiceDeliverables planId={planId} />
        <details className="border-t border-line pt-3">
          <summary className="cursor-pointer rounded-sm text-sm font-medium">
            Privacy &amp; Service Terms
          </summary>
          <p className="mt-2 text-xs text-secondary">
            Nama, email, WhatsApp, dan ringkasan kebutuhan digunakan untuk mengelola pesanan.
            Midtrans menangani proses pembayaran sandbox. Kebutuhan dan hasil dikirim secara manual
            melalui WhatsApp atau email sesuai tahap layanan. Cakupan pemeriksaan bergantung pada
            spesifikasi yang diberikan. Jangan kirim credentials, secrets, production database dump,
            atau data sensitif yang tidak diperlukan. Rincian refund, retensi data, dan durasi
            layanan perlu dikonfirmasi bersama tim.
          </p>
        </details>
        <label className="flex min-h-11 items-start gap-2.5 text-sm">
          <input
            type="checkbox"
            {...register('consent')}
            required
            aria-invalid={Boolean(errors.consent)}
            aria-describedby={errors.consent ? 'order-consent-error' : undefined}
            className="mt-1 size-4 shrink-0 accent-brand"
          />
          Saya menyetujui ketentuan pengajuan dan penggunaan informasi untuk pemrosesan pesanan ini.
        </label>
        {errors.consent && (
          <p id="order-consent-error" className="text-xs text-status-error">
            {errors.consent.message}
          </p>
        )}
        <Button type="submit" isLoading={isSubmitting} fullWidth className="min-h-11">
          Submit Order Request
        </Button>
        {error && (
          <p role="alert" className="text-sm text-status-error">
            {error}
          </p>
        )}
      </Card>
    </form>
  )
}
