import type { z } from 'zod'
import {
  checkoutSchema,
  orderOverviewSchema,
  orderReceiptSchema,
  orderReferenceSchema,
  paymentOverviewSchema,
  privateTokenSchema,
} from '../../shared/orders.ts'
import type { OrderRequest } from '../../shared/orders.ts'
import { ROUTES } from '@/constants/routes'

export type PrivateAccess = { reference: string; token: string }

export function readPrivateAccess(hash: string): PrivateAccess | undefined {
  const params = new URLSearchParams(hash.slice(1))
  const reference = orderReferenceSchema.safeParse(params.get('order'))
  const token = privateTokenSchema.safeParse(params.get('access'))
  if (reference.success && token.success) return { reference: reference.data, token: token.data }
}

export function privateStatusPath(access: PrivateAccess, payment = false) {
  return (
    (payment ? ROUTES.PAYMENT_STATUS : ROUTES.ORDER_STATUS) +
    '#' +
    new URLSearchParams({ order: access.reference, access: access.token })
  )
}

async function post<Schema extends z.ZodType>(
  path: string,
  body: object,
  schema: Schema,
  headers?: Record<string, string>,
  signal?: AbortSignal,
): Promise<z.output<Schema>> {
  let response: Response
  try {
    response = await fetch(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...headers },
      body: JSON.stringify(body),
      cache: 'no-store',
      credentials: 'omit',
      signal: signal
        ? AbortSignal.any([signal, AbortSignal.timeout(24000)])
        : AbortSignal.timeout(24000),
    })
  } catch {
    throw new Error('Server belum dapat dihubungi. Periksa koneksi dan coba lagi.')
  }
  const data: unknown = await response.json().catch(() => undefined)
  if (!response.ok) {
    const message =
      typeof data === 'object' &&
      data !== null &&
      'message' in data &&
      typeof data.message === 'string'
        ? data.message
        : 'Layanan belum tersedia. Coba lagi.'
    throw new Error(message)
  }
  const parsed = schema.safeParse(data)
  if (!parsed.success) throw new Error('Respons server tidak dapat diverifikasi. Coba lagi.')
  return parsed.data
}

export function createOrder(order: OrderRequest, idempotencyKey: string) {
  return post('/api/orders/create', order, orderReceiptSchema, {
    'Idempotency-Key': idempotencyKey,
  })
}
const authorization = (token: string) => ({ Authorization: `Bearer ${token}` })
export function loadOrder(access: PrivateAccess, signal?: AbortSignal) {
  return post(
    '/api/orders/status',
    { reference: access.reference },
    orderOverviewSchema,
    authorization(access.token),
    signal,
  )
}
export function loadPayment(access: PrivateAccess, signal?: AbortSignal) {
  return post(
    '/api/payments/status',
    { reference: access.reference },
    paymentOverviewSchema,
    authorization(access.token),
    signal,
  )
}
export function preparePayment(access: PrivateAccess, signal?: AbortSignal) {
  return post(
    '/api/payments/create',
    { reference: access.reference },
    checkoutSchema,
    authorization(access.token),
    signal,
  )
}
