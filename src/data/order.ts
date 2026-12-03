import { PLAN_PRICING } from '../../shared/pricing.ts'
import type { PricingPlanId } from '@/types/pricing'
import type { DeliveryPreference, OrderStatus, PaymentStatus } from '../../shared/orders.ts'

export const DELIVERY_LABELS: Record<DeliveryPreference, string> = {
  whatsapp: 'WhatsApp',
  email: 'Email',
  both: 'WhatsApp and Email',
}
export const ORDER_LABELS: Record<OrderStatus | 'delivered', string> = {
  submitted: 'Submitted',
  awaiting_requirements: 'Awaiting Requirements',
  under_review: 'Under Review',
  approved: 'Approved',
  processing: 'Processing',
  quality_check: 'Quality Check',
  delivered: 'Delivered',
  completed: 'Completed',
  cancelled: 'Cancelled',
}
export const PAYMENT_LABELS: Record<PaymentStatus, string> = {
  unpaid: 'Unpaid',
  pending: 'Pending',
  paid: 'Verified Payment',
  failed: 'Failed',
  expired: 'Expired',
  refunded: 'Refunded',
}
const evaluation = [
  'Original dan revised controller',
  'Structured feedback dan evaluation report (PDF)',
  'Evaluation result (JSON) dan bukti hasil pengujian',
  'Spesifikasi yang digunakan dan README penggunaan hasil',
]

export function serviceDeliverables(planId: PricingPlanId): readonly string[] {
  if (planId === 'installation-support') {
    return [
      'Environment checklist dan bantuan instalasi',
      'Konfigurasi dan verifikasi environment',
      'Panduan penggunaan dasar',
      'Dokumentasi troubleshooting jika diperlukan',
    ]
  }
  return [
    `Hasil evaluasi hingga ${PLAN_PRICING[planId].controllerCount} controller dalam arsip ZIP`,
    ...evaluation,
    ...(planId === 'controller-bundle' ? ['Ringkasan evaluasi proyek'] : []),
  ]
}

export const ORDER_STEPS = [
  { title: 'Submit Request', detail: 'Ajukan layanan dan simpan tautan privat status pesanan.' },
  {
    title: 'Send Requirements',
    detail: 'Kirim kebutuhan lengkap melalui WhatsApp resmi untuk verifikasi tim.',
  },
  {
    title: 'Approval & Payment',
    detail: 'Tim meninjau kebutuhan sebelum pembayaran Snap Sandbox tersedia.',
  },
  {
    title: 'Processing & Delivery',
    detail:
      'Tim memproses layanan secara lokal, memeriksa hasil, dan mengirimkannya secara manual.',
  },
] as const
