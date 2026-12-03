import { z } from 'zod'
import { HttpError } from './http.ts'

type Environment = NodeJS.ProcessEnv
const tokenSecret = z.string().regex(/^[A-Za-z0-9_-]{43,}$/)
const databaseConfig = z.object({
  SUPABASE_URL: z.url().refine((value) => {
    const url = new URL(value)
    return (
      (url.protocol === 'https:' ||
        (url.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(url.hostname))) &&
      url.pathname === '/' &&
      !url.username &&
      !url.password &&
      !url.search &&
      !url.hash
    )
  }),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(20),
  ORDER_TOKEN_SECRET: tokenSecret,
})
const paymentConfig = z.object({
  MIDTRANS_SERVER_KEY: z.string().regex(/^SB-Mid-server-[A-Za-z0-9_-]+$/),
  MIDTRANS_CLIENT_KEY: z.string().regex(/^(?:SB-)?Mid-client-[A-Za-z0-9_-]+$/),
  MIDTRANS_IS_PRODUCTION: z.literal('false').optional(),
})
const webhookConfig = z.object({
  MIDTRANS_SIGNATURE_SECRET_KEY: z.string().min(16).optional(),
  MIDTRANS_LEGACY_SIGNATURE: z.enum(['true', 'false']).optional(),
})
export function readDatabaseConfig(env: Environment) {
  const result = databaseConfig.safeParse(env)
  if (!result.success)
    throw new HttpError(503, 'ORDER_UNAVAILABLE', 'Penyimpanan pesanan belum tersedia.')
  return result.data
}
export function readPaymentConfig(env: Environment) {
  const result = paymentConfig.safeParse(env)
  if (!result.success)
    throw new HttpError(503, 'PAYMENT_UNAVAILABLE', 'Pembayaran sandbox belum tersedia.')
  return result.data
}
export function readSignatureSecret(env: Environment) {
  const result = webhookConfig.safeParse(env)
  if (!result.success)
    throw new HttpError(503, 'VERIFICATION_UNAVAILABLE', 'Verifikasi pembayaran belum tersedia.')
  const { MIDTRANS_SIGNATURE_SECRET_KEY: secret, MIDTRANS_LEGACY_SIGNATURE: legacy } = result.data
  if (secret) return secret
  if (legacy === 'true') return readPaymentConfig(env).MIDTRANS_SERVER_KEY
  throw new HttpError(503, 'VERIFICATION_UNAVAILABLE', 'Verifikasi pembayaran belum tersedia.')
}
