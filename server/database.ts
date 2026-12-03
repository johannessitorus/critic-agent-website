import { z } from 'zod'
import { orderOverviewSchema, orderReferenceSchema, PAYMENT_STATUSES } from '../shared/orders.ts'
import type { OrderRequest, PaymentStatus } from '../shared/orders.ts'
import type { readDatabaseConfig } from './config.ts'

type DatabaseConfig = ReturnType<typeof readDatabaseConfig>

export const paymentAttemptSchema = z.object({
  gateway_reference: z.string(),
  amount: z.number().int().positive(),
  currency: z.literal('IDR'),
  status: z.enum(PAYMENT_STATUSES),
  snap_token: z.string().nullable(),
  lease: z.string().nullable(),
})
export type PaymentAttempt = z.infer<typeof paymentAttemptSchema>
export type CreateOrderInput = {
  reference: string
  tokenHash: string
  keyHash: string
  payloadHash: string
  amount: number
  order: OrderRequest
}
export type VerifiedPayment = {
  reference: string
  transactionId: string
  amount: number
  currency: 'IDR'
  status: PaymentStatus | 'review'
  gatewayStatus: string
  eventKey: string
}
export interface Database {
  rate(key: string, max: number): Promise<boolean>
  create(input: CreateOrderInput): Promise<{ reference: string; conflict: boolean }>
  overview(
    reference: string,
    tokenHash: string,
  ): Promise<z.infer<typeof orderOverviewSchema> | null>
  reserve(reference: string, tokenHash: string): Promise<PaymentAttempt | null>
  saveToken(reference: string, lease: string, token: string): Promise<boolean>
  latest(reference: string, tokenHash: string): Promise<PaymentAttempt | null>
  byGateway(reference: string): Promise<PaymentAttempt | null>
  reconcile(payment: VerifiedPayment): Promise<boolean>
}

export function createDatabase(config: DatabaseConfig, fetcher = fetch): Database {
  const key = config.SUPABASE_SERVICE_ROLE_KEY
  const headers = {
    apikey: key,
    'Content-Type': 'application/json',
    ...(key.startsWith('sb_secret_') ? {} : { Authorization: `Bearer ${key}` }),
  }
  async function rpc<Schema extends z.ZodType>(
    name: string,
    body: object,
    schema: Schema,
  ): Promise<z.output<Schema>> {
    const response = await fetcher(new URL(`/rest/v1/rpc/phase9_${name}`, config.SUPABASE_URL), {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(6500),
      redirect: 'error',
    })
    if (!response.ok) throw new Error('Database request failed')
    return schema.parse(await response.json())
  }
  const credentials = (reference: string, tokenHash: string) => ({
    p_reference: reference,
    p_token_hash: tokenHash,
  })

  return {
    rate: (key, max) => rpc('rate', { p_key: key, p_max: max }, z.boolean()),
    create: ({ reference, tokenHash, keyHash, payloadHash, amount, order }) =>
      rpc(
        'create_order',
        {
          ...credentials(reference, tokenHash),
          p_key_hash: keyHash,
          p_payload_hash: payloadHash,
          p_amount: amount,
          p_plan: order.planId,
          p_customer: order.customer,
          p_requirements: order.requirements,
          p_delivery: order.delivery,
        },
        z.object({ reference: orderReferenceSchema, conflict: z.boolean() }),
      ),
    overview: (reference, tokenHash) =>
      rpc('overview', credentials(reference, tokenHash), orderOverviewSchema.nullable()),
    reserve: (reference, tokenHash) =>
      rpc('reserve_payment', credentials(reference, tokenHash), paymentAttemptSchema.nullable()),
    saveToken: (reference, lease, token) =>
      rpc('save_token', { p_gateway: reference, p_lease: lease, p_token: token }, z.boolean()),
    latest: (reference, tokenHash) =>
      rpc('latest_payment', credentials(reference, tokenHash), paymentAttemptSchema.nullable()),
    byGateway: (reference) =>
      rpc('payment_by_gateway', { p_gateway: reference }, paymentAttemptSchema.nullable()),
    reconcile: (payment) =>
      rpc(
        'reconcile',
        {
          p_gateway: payment.reference,
          p_transaction: payment.transactionId,
          p_amount: payment.amount,
          p_currency: payment.currency,
          p_status: payment.status,
          p_gateway_status: payment.gatewayStatus,
          p_event_key: payment.eventKey,
        },
        z.boolean(),
      ),
  }
}
