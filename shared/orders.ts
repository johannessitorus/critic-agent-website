import { z } from 'zod'
import { PLAN_IDS } from './pricing.ts'

export const DELIVERY_OPTIONS = ['whatsapp', 'email', 'both'] as const
export const ORDER_STATUSES = [
  'submitted',
  'awaiting_requirements',
  'under_review',
  'approved',
  'processing',
  'quality_check',
  'completed',
  'cancelled',
] as const
export const PAYMENT_STATUSES = [
  'unpaid',
  'pending',
  'paid',
  'failed',
  'expired',
  'refunded',
] as const
export const INSTALLATION_STATES = ['unknown', 'installed', 'not_installed'] as const

const required = (max: number) => z.string().trim().min(1, 'Wajib diisi.').max(max)
const optional = (max: number) => z.string().trim().max(max).optional()
const evaluationRequirements = z.strictObject({
  projectName: required(120),
  laravelVersion: optional(30),
  phpVersion: optional(30),
  resources: required(300),
  specification: required(2000),
  notes: optional(1000),
})
const installationRequirements = z.strictObject({
  os: required(100),
  ram: required(60),
  gpu: optional(100),
  vram: optional(60),
  python: z.enum(INSTALLATION_STATES),
  docker: z.enum(INSTALLATION_STATES),
  ollama: z.enum(INSTALLATION_STATES),
  notes: optional(1000),
})
const customer = z.strictObject({
  name: required(100),
  email: z.string().trim().toLowerCase().max(254).pipe(z.email('Format email tidak valid.')),
  whatsapp: z
    .string()
    .trim()
    .max(32)
    .regex(/^(?:\+|00)?[0-9][0-9 ().-]*$/, 'Gunakan format internasional, misalnya +62…')
    .transform((value) => value.replace(/[ ().-]/g, '').replace(/^(?:\+|00)/, ''))
    .pipe(z.string().regex(/^[1-9]\d{6,14}$/, 'Gunakan nomor internasional dengan kode negara.')),
})
const common = {
  customer,
  delivery: z.enum(DELIVERY_OPTIONS),
  consent: z.boolean().refine((value) => value, 'Anda perlu menyetujui ketentuan pengajuan.'),
}

export const orderSchema = z.discriminatedUnion('planId', [
  z.strictObject({
    ...common,
    planId: z.literal(['single-controller', 'controller-bundle']),
    requirements: evaluationRequirements,
  }),
  z.strictObject({
    ...common,
    planId: z.literal('installation-support'),
    requirements: installationRequirements,
  }),
])
export const orderReferenceSchema = z.string().regex(/^CA-[A-F0-9]{24}$/)
export const privateTokenSchema = z.string().regex(/^[A-Za-z0-9_-]{43}$/)
export const orderAccessSchema = z.strictObject({ reference: orderReferenceSchema })

export type OrderRequest = z.output<typeof orderSchema>
export type OrderFormValues = z.input<typeof orderSchema>
export type OrderStatus = (typeof ORDER_STATUSES)[number]
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number]
export type DeliveryPreference = (typeof DELIVERY_OPTIONS)[number]

export const orderOverviewSchema = z.strictObject({
  reference: orderReferenceSchema,
  plan_id: z.enum(PLAN_IDS),
  amount: z.number().int().positive(),
  currency: z.literal('IDR'),
  order_status: z.enum(ORDER_STATUSES),
  payment_status: z.enum(PAYMENT_STATUSES),
  can_pay: z.boolean(),
  timeline: z.array(z.object({ status: z.enum([...ORDER_STATUSES, 'delivered']), at: z.string() })),
})
export type OrderOverview = z.infer<typeof orderOverviewSchema>
export const orderReceiptSchema = z.strictObject({
  reference: orderReferenceSchema,
  token: privateTokenSchema,
})
export const checkoutSchema = z.strictObject({
  token: z.string().min(1).max(512),
  clientKey: z.string().regex(/^(?:SB-)?Mid-client-[A-Za-z0-9_-]+$/),
})
export const paymentOverviewSchema = orderOverviewSchema.extend({
  verification_available: z.boolean(),
})
