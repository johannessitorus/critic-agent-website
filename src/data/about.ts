import type { TeamMember } from '@/types/about'

export const CAPABILITIES = [
  {
    title: 'Automated Code Evaluation',
    description:
      'Memeriksa sintaks dan struktur controller Laravel untuk menemukan masalah sejak awal.',
  },
  {
    title: 'Structured Feedback',
    description:
      'Menunjukkan lokasi masalah, bukti pemeriksaan, dan perubahan yang dapat ditinjau.',
  },
  {
    title: 'Iterative Self-Debugging',
    description:
      'Menggunakan temuan untuk memandu revisi, lalu memeriksa kembali kode yang diubah.',
  },
  {
    title: 'Functional Verification',
    description:
      'Menguji validasi input, status HTTP, dan respons endpoint terhadap spesifikasi yang Anda berikan.',
  },
] as const

export const TECHNOLOGY = [
  {
    name: 'PHP & Laravel',
    description: 'Controller CRUD REST API Laravel menjadi fokus layanan evaluasi.',
  },
  {
    name: 'Python & Docker',
    description:
      'Python mengatur pemeriksaan. Docker menyediakan lingkungan terisolasi untuk pengujian.',
  },
  {
    name: 'Qwen2.5-7B-Instruct & Ollama',
    description:
      'Tim menggunakan Ollama untuk menjalankan model secara lokal saat menghasilkan dan merevisi kode.',
  },
] as const

// Add only verified profile details.
export const TEAM_MEMBERS: readonly TeamMember[] = [
  { name: 'Mikhael Josua Roganda' },
  { name: 'Johannes C.P. Sitorus' },
  { name: 'Joys L.D.C Tampubolon' },
]
