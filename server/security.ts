import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto'
import { privateTokenSchema } from '../shared/orders.ts'
import { HttpError } from './http.ts'

export const sha256 = (value: string) => createHash('sha256').update(value).digest('hex')
export const newOrderReference = () => 'CA-' + randomBytes(12).toString('hex').toUpperCase()
export const accessToken = (secret: string, reference: string, idempotencyKey: string) =>
  createHmac('sha256', Buffer.from(secret, 'base64url'))
    .update(`order-access:${reference}:${idempotencyKey}`)
    .digest('base64url')

export function requestTokenHash(request: Request) {
  const token = request.headers.get('authorization')?.match(/^Bearer (\S+)$/i)?.[1]
  if (!privateTokenSchema.safeParse(token).success || !token) {
    throw new HttpError(404, 'ORDER_NOT_FOUND', 'Pesanan atau akses privat tidak ditemukan.')
  }
  return sha256(token)
}

export function requestBucket(request: Request, scope: string, secret: string) {
  const ip =
    process.env.VERCEL === '1'
      ? request.headers.get('x-vercel-forwarded-for')?.split(',')[0]?.trim()
      : undefined
  return createHmac('sha256', secret)
    .update(`rate:${scope}:${ip || 'shared'}`)
    .digest('hex')
}

export function validSignature(
  signature: string,
  order: string,
  code: string,
  amount: string,
  secret: string,
) {
  if (!/^[a-f0-9]{128}$/i.test(signature)) return false
  const expected = createHash('sha512')
    .update(order + code + amount + secret)
    .digest()
  return timingSafeEqual(Buffer.from(signature, 'hex'), expected)
}
