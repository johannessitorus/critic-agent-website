import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

import ActionLink from '@/components/common/ActionLink'
import Section from '@/components/common/Section'
import SectionHeading from '@/components/common/SectionHeading'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { CONTACT } from '@/constants/contact'
import { ROUTES } from '@/constants/routes'
import { ORDER_LABELS, PAYMENT_LABELS } from '@/data/order'
import { formatRupiah, PRICING_PLANS } from '@/data/pricing'
import { usePrivateStatus } from '@/features/order/usePrivateStatus'
import { preparePayment, privateStatusPath, readPrivateAccess } from '@/services/order-api'
import type { PrivateAccess } from '@/services/order-api'
import { buildWhatsAppUrl } from '@/utils/whatsapp'
import type { OrderStatus } from '../../../shared/orders.ts'

const dateFormat = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' })
const nextAction: Record<OrderStatus, string> = {
  submitted: 'Kirim kebutuhan lengkap melalui WhatsApp resmi dan cantumkan Order ID.',
  awaiting_requirements: 'Tim menunggu kebutuhan lengkap sebelum melakukan verifikasi.',
  under_review: 'Tim sedang memeriksa kesesuaian kebutuhan.',
  approved: 'Pantau status pembayaran sebelum tim memproses layanan.',
  processing: 'Tim sedang memproses layanan menggunakan Critic Agent lokal.',
  quality_check: 'Tim memeriksa hasil sebelum pengiriman melalui kanal yang dipilih.',
  completed: 'Tim telah menyelesaikan pesanan dan mengirimkan hasil.',
  cancelled: 'Pesanan dibatalkan. Hubungi tim untuk keterangan lebih lanjut.',
}

function StatusContent({ access, payment }: { access: PrivateAccess; payment: boolean }) {
  const navigate = useNavigate()
  const location = useLocation()
  const { data, error, loading, refresh } = usePrivateStatus(access, payment)
  const [checkoutError, setCheckoutError] = useState('')
  const [opening, setOpening] = useState(false)
  const checkout = useRef<AbortController | null>(null)
  useEffect(() => () => checkout.current?.abort(), [])
  const contactUrl = buildWhatsAppUrl(
    CONTACT.whatsappNumber,
    `Halo Critic Agent, saya ingin menanyakan pesanan ${access.reference}.`,
  )
  const callback =
    typeof location.state === 'object' && location.state !== null && 'callback' in location.state
      ? location.state.callback
      : undefined

  async function pay() {
    if (checkout.current) return
    const controller = new AbortController()
    checkout.current = controller
    setCheckoutError('')
    setOpening(true)
    try {
      const session = await preparePayment(access, controller.signal)
      const { openSnap } = await import('@/services/snap')
      await openSnap(session.token, session.clientKey, controller.signal, (event) => {
        checkout.current = null
        navigate(privateStatusPath(access, true), { state: { callback: event }, replace: true })
      })
    } catch (err) {
      if (controller.signal.aborted) return
      checkout.current = null
      setOpening(false)
      setCheckoutError(err instanceof Error ? err.message : 'Pembayaran belum dapat dibuka.')
    }
  }

  return (
    <div className="mt-6 space-y-4">
      <div className="flex flex-wrap gap-2">
        <Button onClick={refresh} variant="outline" isLoading={loading}>
          Refresh Status
        </Button>
        <ActionLink to={privateStatusPath(access, !payment)} variant="outline">
          {payment ? 'Back to Order Status' : 'Check Payment Status'}
        </ActionLink>
      </div>
      {loading && !data && (
        <p role="status" className="text-sm text-secondary">
          Memuat status pesanan…
        </p>
      )}
      {error && (
        <p role="alert" className="text-sm text-status-error">
          {error}
        </p>
      )}
      {data && (
        <Card>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="font-mono text-xs break-all text-brand-light">{data.reference}</p>
              <h2 className="mt-2 text-xl">{PRICING_PLANS[data.plan_id].name}</h2>
            </div>
            <p className="font-display text-xl font-semibold">{formatRupiah(data.amount)}</p>
          </div>
          <div className="flex flex-wrap gap-2" aria-live="polite">
            <Badge variant="outline">Order · {ORDER_LABELS[data.order_status]}</Badge>
            <Badge variant={data.payment_status === 'paid' ? 'success' : 'outline'}>
              Payment · {PAYMENT_LABELS[data.payment_status]}
            </Badge>
          </div>
          {payment && (
            <div role="status" className="space-y-1 text-sm text-secondary">
              {data.verification_available === false && (
                <p>
                  Verification unavailable. Status tersimpan terakhir ditampilkan. Coba Refresh
                  Status.
                </p>
              )}
              {data.verification_available !== false &&
                ['pending', 'unpaid'].includes(data.payment_status) && (
                  <p>Payment verification in progress. Status dikonfirmasi melalui server.</p>
                )}
              {data.payment_status === 'paid' && (
                <p>
                  Pembayaran telah diverifikasi oleh server. Tim akan meninjau pesanan untuk
                  pemrosesan.
                </p>
              )}
              {data.payment_status === 'failed' && (
                <p>
                  Percobaan pembayaran gagal. Kembali ke Order Status untuk melihat opsi yang
                  tersedia.
                </p>
              )}
              {data.payment_status === 'expired' && (
                <p>
                  Percobaan pembayaran kedaluwarsa. Kembali ke Order Status untuk memulai percobaan
                  baru jika tersedia.
                </p>
              )}
              {data.payment_status === 'refunded' && (
                <p>Gateway telah mengonfirmasi refund untuk transaksi ini.</p>
              )}
              {callback === 'close' && data.payment_status !== 'paid' && (
                <p>
                  Jendela pembayaran ditutup. Periksa status sebelum membuka pembayaran kembali.
                </p>
              )}
              {callback === 'error' && data.payment_status !== 'paid' && (
                <p>Snap melaporkan kendala. Status dari server tetap menjadi acuan.</p>
              )}
            </div>
          )}
          {!payment && (
            <>
              <div>
                <h3 className="text-base">Next Action</h3>
                <p className="mt-1 text-sm text-secondary">
                  {data.order_status === 'approved' && data.payment_status === 'paid'
                    ? 'Pembayaran telah terverifikasi. Tim akan memproses pesanan Anda.'
                    : nextAction[data.order_status]}
                </p>{' '}
              </div>
              {data.can_pay && (
                <div className="space-y-2">
                  <Button onClick={() => void pay()} isLoading={opening}>
                    Open Sandbox Payment
                  </Button>
                  {checkoutError && (
                    <p role="alert" className="text-sm text-status-error">
                      {checkoutError}
                    </p>
                  )}
                </div>
              )}
              <div>
                <h3 className="mb-2 text-base">Order Timeline</h3>
                <ol className="divide-y divide-line border-y border-line">
                  {data.timeline.map(({ status, at }) => (
                    <li
                      key={`${status}:${at}`}
                      className="flex flex-wrap justify-between gap-1 px-1 py-2 text-sm"
                    >
                      <span>{ORDER_LABELS[status]}</span>
                      <time dateTime={at} className="text-xs text-secondary">
                        {dateFormat.format(new Date(at))}
                      </time>
                    </li>
                  ))}
                </ol>
              </div>
              <div>
                {contactUrl ? (
                  <ActionLink href={contactUrl} variant="outline">
                    Contact on WhatsApp
                  </ActionLink>
                ) : (
                  <p className="text-sm text-muted">Nomor WhatsApp resmi belum dikonfigurasi.</p>
                )}
              </div>
            </>
          )}
        </Card>
      )}
    </div>
  )
}

export default function OrderStatusPage({ payment = false }: { payment?: boolean }) {
  const { hash } = useLocation()
  const access = readPrivateAccess(hash)
  return (
    <Section spacing="md" containerSize="lg">
      <SectionHeading
        as="h1"
        title={payment ? 'Payment Status' : 'Order Status'}
        description="Status diambil dari server menggunakan tautan privat pesanan."
      />
      {access ? (
        <StatusContent key={hash} access={access} payment={payment} />
      ) : (
        <Card className="mt-6 items-start">
          <p role="status" className="text-secondary">
            Buka kembali tautan privat yang disimpan saat membuat pengajuan. Order ID saja tidak
            dapat membuka status pesanan.
          </p>
          <ActionLink to={ROUTES.ORDER}>Open Order Page</ActionLink>
        </Card>
      )}
    </Section>
  )
}
