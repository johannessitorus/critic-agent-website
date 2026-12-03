import { z } from 'zod'
import { orderAccessSchema, orderSchema } from '../shared/orders.ts'
import { PLAN_PRICING } from '../shared/pricing.ts'
import { createDatabase } from './database.ts'
import type { Database } from './database.ts'
import { readDatabaseConfig, readPaymentConfig, readSignatureSecret } from './config.ts'
import {
  createGateway,
  reconcileStatus,
  notificationSchema,
  checkNotification,
} from './payments.ts'
import type { Gateway } from './payments.ts'
import { readJson, reply, failure, validate, HttpError } from './http.ts'
import {
  accessToken,
  newOrderReference,
  requestBucket,
  requestTokenHash,
  sha256,
} from './security.ts'

export type Operation =
  'order-create' | 'order-status' | 'payment-create' | 'payment-status' | 'payment-webhook'
export interface Services {
  database: Database
  tokenSecret: string
  gateway: () => Gateway
  signatureSecret: () => string
}

const productionServices = (): Services => {
  const config = readDatabaseConfig(process.env)
  return {
    database: createDatabase(config),
    tokenSecret: config.ORDER_TOKEN_SECRET,
    gateway: () => createGateway(readPaymentConfig(process.env)),
    signatureSecret: () => readSignatureSecret(process.env),
  }
}

const limits: Record<Operation, number> = {
  'order-create': 8,
  'order-status': 60,
  'payment-create': 12,
  'payment-status': 30,
  'payment-webhook': 100,
}

function notFound() {
  return new HttpError(404, 'ORDER_NOT_FOUND', 'Pesanan atau akses privat tidak ditemukan.')
}

export function createHandler(operation: Operation, services = productionServices) {
  return async (request: Request) => {
    if (request.method !== 'POST') {
      return reply({ code: 'METHOD_NOT_ALLOWED', message: 'Gunakan POST.' }, 405, { Allow: 'POST' })
    }
    try {
      if (
        request.headers.get('sec-fetch-site') === 'cross-site' &&
        operation !== 'payment-webhook'
      ) {
        throw new HttpError(403, 'ORIGIN', 'Permintaan lintas situs tidak diizinkan.')
      }
      const body = await readJson(request)
      const { database, tokenSecret, gateway, signatureSecret } = services()
      const bucket = requestBucket(request, operation, tokenSecret)

      if (operation === 'payment-webhook') {
        const notification = validate(notificationSchema, body)
        checkNotification(notification, signatureSecret())
        if (!(await database.rate(bucket, limits[operation])))
          throw new HttpError(429, 'RATE_LIMIT', 'Coba lagi dalam satu menit.')
        const attempt = await database.byGateway(notification.order_id)
        // A merchant can receive notifications for other integrations.
        if (!attempt) return reply({ received: true })
        if (
          Number(notification.gross_amount) !== attempt.amount ||
          (notification.currency && notification.currency !== attempt.currency)
        ) {
          throw new HttpError(
            422,
            'PAYMENT_MISMATCH',
            'Nominal atau mata uang notifikasi tidak cocok.',
          )
        }
        if (!(await reconcileStatus(database, gateway(), attempt))) {
          throw new HttpError(
            503,
            'VERIFICATION_UNAVAILABLE',
            'Verifikasi pembayaran belum tersedia.',
          )
        }
        return reply({ received: true })
      }

      if (!(await database.rate(bucket, limits[operation])))
        throw new HttpError(429, 'RATE_LIMIT', 'Coba lagi dalam satu menit.')
      if (operation === 'order-create') {
        const order = validate(orderSchema, body)
        const idempotencyKey = validate(
          z.uuid({ version: 'v4' }),
          request.headers.get('idempotency-key'),
        )
        const reference = newOrderReference()
        const candidate = accessToken(tokenSecret, reference, idempotencyKey)
        const stored = await database.create({
          order,
          reference,
          tokenHash: sha256(candidate),
          keyHash: sha256(idempotencyKey),
          payloadHash: sha256(JSON.stringify(order)),
          amount: PLAN_PRICING[order.planId].price,
        })
        if (stored.conflict)
          throw new HttpError(
            409,
            'ORDER_CONFLICT',
            'Upaya sebelumnya memakai data pesanan yang berbeda.',
          )
        return reply(
          {
            reference: stored.reference,
            token: accessToken(tokenSecret, stored.reference, idempotencyKey),
          },
          201,
        )
      }

      const { reference } = validate(orderAccessSchema, body)
      const hash = requestTokenHash(request)
      const overview = await database.overview(reference, hash)
      if (!overview) throw notFound()
      if (operation === 'order-status') return reply(overview)

      if (operation === 'payment-status') {
        const attempt = await database.latest(reference, hash)
        if (!attempt) return reply({ ...overview, verification_available: true })
        try {
          await reconcileStatus(database, gateway(), attempt)
          const updated = await database.overview(reference, hash)
          if (!updated) throw notFound()
          return reply({ ...updated, verification_available: true })
        } catch {
          return reply({ ...overview, verification_available: false })
        }
      }

      if (!overview.can_pay)
        throw new HttpError(
          409,
          'PAYMENT_NOT_ALLOWED',
          'Pesanan belum disetujui atau tidak bisa dibayar kembali.',
        )
      const midtrans = gateway()
      signatureSecret()
      const attempt = await database.reserve(reference, hash)
      if (!attempt)
        throw new HttpError(409, 'PAYMENT_NOT_ALLOWED', 'Pesanan tidak bisa dibayar saat ini.')
      if (attempt.snap_token)
        return reply({ token: attempt.snap_token, clientKey: midtrans.clientKey })
      if (!attempt.lease)
        throw new HttpError(
          409,
          'PAYMENT_IN_PROGRESS',
          'Pembayaran sedang disiapkan. Coba lagi dalam satu menit.',
        )

      // An interrupted retry reuses the original gateway reference. A known transaction must be reconciled first.
      if (await reconcileStatus(database, midtrans, attempt)) {
        throw new HttpError(
          409,
          'PAYMENT_IN_PROGRESS',
          'Transaksi sudah tercatat. Periksa status pembayaran.',
        )
      }
      const token = await midtrans.create(attempt)
      if (!(await database.saveToken(attempt.gateway_reference, attempt.lease, token))) {
        throw new HttpError(
          409,
          'PAYMENT_IN_PROGRESS',
          'Status pembayaran berubah. Periksa status sebelum mencoba lagi.',
        )
      }
      return reply({ token, clientKey: midtrans.clientKey })
    } catch (error) {
      return failure(error)
    }
  }
}
