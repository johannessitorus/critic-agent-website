import type { ResearchResult, ResearchStep, ResearchTechnology, TeamMember } from '@/types/about'

export const RESEARCH_GROUP = 'TA-D3TI-03'

export const PROBLEM_SOLUTION = [
  {
    problem:
      'Kesalahan sintaksis atau struktur controller dapat menghalangi kode untuk dijalankan.',
    method: 'Static Analysis',
    solution: 'Periksa sintaksis dan struktur controller tanpa menjalankan kode.',
  },
  {
    problem: 'Perilaku kode yang dibangkitkan belum tentu memenuhi spesifikasi fungsional.',
    method: 'Internal Test Generation',
    solution: 'Bentuk skenario pengujian internal dari perilaku yang ditetapkan dalam spesifikasi.',
  },
  {
    problem:
      'Status HTTP dan validasi input bisa keliru ketika endpoint menerima request tertentu.',
    method: 'Dynamic Testing',
    solution:
      'Jalankan skenario dalam lingkungan terisolasi dan cocokkan respons dengan hasil yang diharapkan.',
  },
  {
    problem: 'Menelusuri dan mendokumentasikan temuan secara manual memerlukan waktu.',
    method: 'Structured Feedback',
    solution:
      'Susun sumber, lokasi, penjelasan, dan bukti setiap temuan agar dapat ditindaklanjuti.',
  },
  {
    problem: 'Revisi yang terlihat benar masih perlu diperiksa kembali.',
    method: 'Iterative Self-Debugging',
    solution: 'Berikan temuan kepada model untuk merevisi kode, lalu periksa hasil revisinya.',
  },
] as const

export const RESEARCH_STEPS = [
  {
    title: 'Functional Specification',
    description: 'Tetapkan perilaku endpoint CRUD yang diharapkan.',
  },
  { title: 'Code Generation', description: 'Qwen2.5-7B-Instruct menghasilkan controller Laravel.' },
  { title: 'Static Analysis', description: 'Periksa sintaksis dan struktur controller.' },
  { title: 'Internal Test Generation', description: 'Susun skenario pengujian dari spesifikasi.' },
  {
    title: 'Dynamic Testing',
    description: 'Jalankan skenario dalam lingkungan terisolasi ketika kode siap diuji.',
  },
  {
    title: 'Structured Feedback',
    description: 'Rangkum sumber, lokasi, penjelasan, dan bukti temuan.',
  },
  { title: 'Code Revision', description: 'Model memakai feedback untuk merevisi controller.' },
  { title: 'Re-evaluation', description: 'Periksa kembali controller hasil revisi.' },
] satisfies readonly ResearchStep[]

export const RESEARCH_TECHNOLOGIES = [
  {
    name: 'Python',
    category: 'Agent Language',
    description: 'Mengorkestrasi pemeriksaan, pengujian, dan penyusunan feedback.',
  },
  {
    name: 'PHP',
    category: 'Target Language',
    description: 'Bahasa pemrograman controller yang diperiksa.',
  },
  {
    name: 'Laravel',
    category: 'Target Framework',
    description: 'Framework PHP tempat controller CRUD dijalankan.',
  },
  {
    name: 'Qwen2.5-7B-Instruct',
    category: 'Language Model',
    description: 'Menghasilkan dan merevisi kode controller.',
  },
  {
    name: 'Ollama',
    category: 'Model Runtime',
    description: 'Menjalankan model bahasa secara lokal.',
  },
  {
    name: 'Docker',
    category: 'Test Environment',
    description: 'Menyediakan lingkungan terisolasi untuk pengujian dinamis.',
  },
  {
    name: 'REST API',
    category: 'API Architecture',
    description: 'Menjadi konteks endpoint, request, dan respons yang diperiksa.',
  },
  {
    name: 'Static Analysis',
    category: 'Verification Method',
    description: 'Memeriksa sintaksis dan struktur kode tanpa eksekusi.',
  },
  {
    name: 'Dynamic Testing',
    category: 'Testing Method',
    description: 'Menguji perilaku kode saat dijalankan terhadap spesifikasi.',
  },
] satisfies readonly ResearchTechnology[]

export const PRODUCTS_RESULT = {
  controller: 'Products Controller',
  initialPassed: 31,
  revisedPassed: 33,
  totalChecks: 33,
  revisionIterations: 1,
} satisfies ResearchResult

export const PRODUCT_LIMITATIONS = [
  {
    title: 'Functional Scope',
    description:
      'Pemeriksaan berfokus pada kesesuaian fungsional controller CRUD REST API Laravel. Hasil bergantung pada kejelasan spesifikasi dan skenario yang dicakup.',
  },
  {
    title: 'Local Environment',
    description:
      'Alur penelitian menggunakan Qwen2.5-7B-Instruct dan memerlukan konfigurasi perangkat lokal serta lingkungan pengujian yang sesuai.',
  },
  {
    title: 'Coverage',
    description:
      'Kesalahan di luar cakupan alat masih dapat muncul. Audit keamanan menyeluruh dan jaminan bebas bug berada di luar cakupan pemeriksaan.',
  },
  {
    title: 'Website Demo',
    description:
      'Interactive Demo menampilkan contoh dan hasil simulasi yang sudah disiapkan. Proses evaluasi langsung dijalankan pada lingkungan penelitian.',
  },
] as const

// Names as written in the technical report. Add verified profile details when available.
export const TEAM_MEMBERS: readonly TeamMember[] = [
  { name: 'Mikhael Josua Roganda' },
  { name: 'Johannes C.P. Sitorus' },
  { name: 'Joys L.D.C Tampubolon' },
]
