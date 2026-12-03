import { ROUTES } from '@/constants/routes'
import { PLAN_PRICING } from '../../shared/pricing.ts'
import type {
  BillingUnit,
  PricingFAQItem,
  PricingFeature,
  PricingPlan,
  PricingPlanId,
} from '@/types/pricing'

export const PRICING_FEATURES = {
  staticAnalysis: { label: 'Static analysis', description: 'Static analysis' },
  dynamicTesting: { label: 'Dynamic testing', description: 'Dynamic testing' },
  structuredFeedback: {
    label: 'Structured feedback',
    description: 'Structured feedback per controller',
  },
  revision: { label: 'Code revision', description: 'Revisi kode berdasarkan hasil pemeriksaan' },
  installation: { label: 'Installation assistance', description: 'Bantuan instalasi Critic Agent' },
  environment: {
    label: 'Environment configuration',
    description: 'Konfigurasi Python, Docker, Ollama, dan Qwen2.5-7B-Instruct',
  },
  readiness: { label: 'Environment verification', description: 'Verifikasi kesiapan environment' },
  guidance: { label: 'Basic usage guidance', description: 'Panduan penggunaan dasar' },
} as const satisfies Record<string, PricingFeature>

type PricingFeatureId = keyof typeof PRICING_FEATURES

const evaluationFeatures = [
  'staticAnalysis',
  'dynamicTesting',
  'structuredFeedback',
  'revision',
] as const

export const PRICING_PLANS = {
  'single-controller': {
    name: 'Single Controller',
    ...PLAN_PRICING['single-controller'],
    billingUnit: 'controller',
    description:
      'Pemeriksaan dan perbaikan controller CRUD REST API Laravel berdasarkan spesifikasi fungsional.',
    features: evaluationFeatures,
    note: 'Untuk mahasiswa, developer pemula, dan pengguna LLM yang ingin memeriksa satu resource.',
    action: 'Order Now',
  },
  'controller-bundle': {
    name: 'Controller Bundle',
    ...PLAN_PRICING['controller-bundle'],
    billingUnit: 'controller-package',
    description:
      'Pemeriksaan dan perbaikan controller Laravel untuk beberapa resource dalam satu proyek.',
    features: evaluationFeatures,
    note: '',
    action: 'Choose Bundle',
  },
  'installation-support': {
    name: 'Installation & Assistance',
    ...PLAN_PRICING['installation-support'],
    billingUnit: 'installation-package',
    description:
      'Bantuan instalasi dan konfigurasi Critic Agent agar dapat dijalankan secara mandiri pada perangkat pengguna.',
    features: ['installation', 'environment', 'readiness', 'guidance'],
    note: 'Rincian pendampingan dan kompatibilitas perangkat dikonfirmasi sebelum pemesanan.',
    action: 'Get Support',
  },
} satisfies Record<PricingPlanId, PricingPlan<PricingFeatureId>>

export const PRICING_PLAN_IDS = Object.keys(PRICING_PLANS) as readonly PricingPlanId[]

const rupiah = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
})

export function formatRupiah(value: number) {
  return rupiah.format(value)
}

export function billingLabel(unit: BillingUnit, controllerCount: number) {
  const labels: Record<BillingUnit, string> = {
    controller: 'per controller',
    'controller-package': `per paket ${controllerCount} controller`,
    'installation-package': 'per paket instalasi dan pendampingan',
  }
  return labels[unit]
}

export function planOrderPath(planId: PricingPlanId) {
  return `${ROUTES.ORDER}?${new URLSearchParams({ plan: planId })}`
}

const single = PRICING_PLANS['single-controller']
const bundle = PRICING_PLANS['controller-bundle']
const separatePrice = single.price * bundle.controllerCount
const saving = separatePrice - bundle.price

export const BUNDLE_VALUE = {
  separatePrice,
  saving,
  savingPercent: (saving / separatePrice) * 100,
  perController: bundle.price / bundle.controllerCount,
}

export const PRICING_FAQ = [
  {
    question: 'What is Critic Agent?',
    answer:
      'Critic Agent adalah tool penelitian TA-D3TI-03 untuk memeriksa kesesuaian kode controller Laravel dengan spesifikasi fungsional dan memberi masukan untuk revisi.',
  },
  {
    question: 'What types of controllers are supported?',
    answer:
      'Cakupannya adalah controller CRUD REST API Laravel dengan perilaku yang dijelaskan dalam spesifikasi fungsional.',
  },
  {
    question: 'What is included in the evaluation service?',
    answer:
      'Layanan evaluasi mencakup analisis statis, pengujian dinamis ketika kode siap dijalankan, structured feedback, dan revisi berdasarkan temuan.',
  },
  {
    question: 'What information should I prepare before ordering?',
    answer:
      'Siapkan kode controller, spesifikasi fungsional, dan konteks yang diperlukan, seperti route, skema data, atau contoh request dan response. Untuk instalasi, siapkan informasi perangkat.',
  },
  {
    question: 'Can Critic Agent guarantee that my code is bug-free?',
    answer:
      'Hasil pemeriksaan bergantung pada spesifikasi dan pengujian yang dapat dijalankan. Kesalahan di luar cakupan pemeriksaan masih mungkin muncul.',
  },
  {
    question: 'What is the difference between Single Controller and Controller Bundle?',
    answer: `Single Controller mencakup ${single.controllerCount} controller. Controller Bundle mencakup ${bundle.controllerCount} controller dengan cakupan evaluasi yang sama per controller dan penghematan ${formatRupiah(saving)} dibanding pemesanan satuan.`,
  },
  {
    question: 'What are the requirements for running Critic Agent locally?',
    answer:
      'Lingkungan penelitian menggunakan Docker, Ollama, dan GPU dengan VRAM sekitar 8 GB. Kompatibilitas perlu dikonfirmasi untuk tiap perangkat karena angka tersebut belum divalidasi sebagai persyaratan minimum universal.',
  },
  {
    question: 'Does the installation package include a software license?',
    answer: 'Konfirmasikan ketentuan lisensi saat konsultasi sebelum memesan paket instalasi.',
  },
  {
    question: 'Is the interactive website demo a real AI evaluation?',
    answer:
      'Interactive Demo memakai contoh dan hasil evaluasi yang telah disiapkan. Demo berjalan sebagai simulasi dan tidak melakukan live inference.',
    link: { to: ROUTES.DEMO, label: 'Try Interactive Demo' },
  },
  {
    question: 'How do I place an order?',
    answer:
      'Pilih layanan dan kirim formulir pengajuan. Simpan tautan privat untuk memantau status. Pembayaran Midtrans Sandbox tersedia setelah tim menyetujui pengajuan.',
    link: { to: ROUTES.ORDER, label: 'Open Order Page' },
  },
] satisfies readonly PricingFAQItem[]
