import { z } from 'zod'
import type { Database, PaymentAttempt, VerifiedPayment } from './database.ts'
import type { readPaymentConfig } from './config.ts'
import { HttpError } from './http.ts'
import { sha256, validSignature } from './security.ts'

type PaymentConfig = ReturnType<typeof readPaymentConfig>
const gatewayReference = z.string().regex(/^CA-P-[a-f0-9]{32}$/)
const amountString = z.string().regex(/^\d{1,10}(?:\.00)?$/)
export const notificationSchema = z.object({
  order_id: gatewayReference,
  gross_amount: amountString,
  status_code: z.string().regex(/^\d{3}$/),
  signature_key: z.string().max(128),
  currency: z.string().optional(),
})
const gatewayStatusSchema = z.object({
  order_id: gatewayReference,
  gross_amount: amountString,
  currency: z.literal('IDR'),
  transaction_id: z.string().min(1).max(128),
  transaction_status: z.string().min(1).max(32),
  fraud_status: z.enum(['accept', 'deny', 'challenge']).optional(),
})
const snapResponseSchema = z.object({ token: z.string().min(1).max(512) })

export type GatewayStatus = z.infer<typeof gatewayStatusSchema>
export interface Gateway {
  clientKey: string
  create(attempt: PaymentAttempt): Promise<string>
  status(reference: string): Promise<GatewayStatus | null>
}

export function createGateway(config: PaymentConfig, fetcher = fetch): Gateway {
  const headers = {
    Authorization: `Basic ${Buffer.from(config.MIDTRANS_SERVER_KEY + ':').toString('base64')}`,
    Accept: 'application/json',
    'Content-Type': 'application/json',
  }
  function request(url: string, options?: RequestInit) {
    return fetcher(url, {
      ...options,
      headers,
      signal: AbortSignal.timeout(6500),
      redirect: 'error',
    })
  }
  return {
    clientKey: config.MIDTRANS_CLIENT_KEY,
    async create(attempt) {
      const response = await request('https://app.sandbox.midtrans.com/snap/v1/transactions', {
        method: 'POST',
        body: JSON.stringify({
          transaction_details: {
            order_id: attempt.gateway_reference,
            gross_amount: attempt.amount,
          },
          page_expiry: { unit: 'minutes', duration: 60 },
          expiry: { unit: 'minutes', duration: 60 },
        }),
      })
      if (!response.ok)
        throw new HttpError(
          503,
          'PAYMENT_UNAVAILABLE',
          'Snap belum dapat dibuka. Coba lagi setelah satu menit.',
        )
      return snapResponseSchema.parse(await response.json()).token
    },
    async status(reference) {
      const response = await request(
        `https://api.sandbox.midtrans.com/v2/${encodeURIComponent(reference)}/status`,
      )
      if (!response.ok && response.status !== 404) throw new Error('Gateway status unavailable')
      const data: unknown = await response.json()
      const missing = z.object({ status_code: z.literal('404') }).safeParse(data)
      if (missing.success) return null
      if (!response.ok) throw new Error('Gateway status unavailable')
      return gatewayStatusSchema.parse(data)
    },
  }
}

export function toVerifiedPayment(attempt: PaymentAttempt, status: GatewayStatus): VerifiedPayment {
  if (
    status.order_id !== attempt.gateway_reference ||
    Number(status.gross_amount) !== attempt.amount ||
    status.currency !== attempt.currency
  ) {
    throw new HttpError(422, 'PAYMENT_MISMATCH', 'Referensi, nominal, atau mata uang tidak cocok.')
  }

  const { transaction_status: raw, fraud_status: fraud } = status
  let mapped: VerifiedPayment['status'] = 'review'
  if (
    (raw === 'settlement' || (raw === 'capture' && fraud === 'accept')) &&
    fraud !== 'challenge' &&
    fraud !== 'deny'
  )
    mapped = 'paid'
  else if (raw === 'refund') mapped = 'refunded'
  else if (raw === 'expire') mapped = 'expired'
  else if (['deny', 'cancel', 'failure'].includes(raw) || (raw === 'capture' && fraud === 'deny'))
    mapped = 'failed'
  else if (raw === 'pending' || (raw === 'capture' && fraud === 'challenge')) mapped = 'pending'

  return {
    reference: status.order_id,
    transactionId: status.transaction_id,
    amount: attempt.amount,
    currency: status.currency,
    status: mapped,
    gatewayStatus: raw,
    eventKey: sha256(JSON.stringify([status.order_id, status.transaction_id, raw, fraud, mapped])),
  }
}

export async function reconcileStatus(
  database: Database,
  gateway: Gateway,
  attempt: PaymentAttempt,
) {
  const status = await gateway.status(attempt.gateway_reference)
  if (status) {
    const applied = await database.reconcile(toVerifiedPayment(attempt, status))
    if (!applied)
      throw new HttpError(422, 'PAYMENT_MISMATCH', 'Data pembayaran tidak dapat dicocokkan.')
  }
  return status
}

export function checkNotification(
  notification: z.infer<typeof notificationSchema>,
  secret: string,
) {
  if (
    !validSignature(
      notification.signature_key,
      notification.order_id,
      notification.status_code,
      notification.gross_amount,
      secret,
    )
  ) {
    throw new HttpError(401, 'INVALID_SIGNATURE', 'Notifikasi pembayaran tidak dapat diverifikasi.')
  }
}
