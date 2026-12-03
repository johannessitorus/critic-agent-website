import {
  Bot,
  Bug,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Code2,
  Database,
  FileCode2,
  GitCompare,
  ListChecks,
  RefreshCw,
  Server,
  ShieldAlert,
  ShieldCheck,
  Terminal,
} from 'lucide-react'

import type {
  EvaluationMetric,
  FeatureItem,
  ProblemItem,
  TechnologyItem,
  WorkflowStep,
} from '@/types/home'

export const HOME_PROBLEMS: ProblemItem[] = [
  {
    id: 'code-errors',
    title: 'Incorrect Generated Code',
    description:
      'Kode yang dihasilkan AI dapat mengandung kesalahan logika dan implementasi yang tidak sesuai spesifikasi.',
    icon: Bug,
  },
  {
    id: 'validation',
    title: 'Missing Validation',
    description:
      'Controller yang dihasilkan dapat memiliki validasi input dan penanganan kesalahan yang belum memadai.',
    icon: ShieldAlert,
  },
  {
    id: 'manual-review',
    title: 'Time-Consuming Review',
    description:
      'Pemeriksaan dan perbaikan kode secara manual membutuhkan waktu serta usaha tambahan.',
    icon: Clock,
  },
]

export const HOME_FEATURES: FeatureItem[] = [
  {
    id: 'evaluation',
    title: 'Automated Evaluation',
    description:
      'Mengevaluasi Laravel REST API controller berdasarkan aturan dan kriteria pengujian yang ditentukan.',
    icon: ClipboardCheck,
  },
  {
    id: 'feedback',
    title: 'Structured Feedback',
    description: 'Memberikan feedback terstruktur berdasarkan masalah yang ditemukan pada kode.',
    icon: ListChecks,
  },
  {
    id: 'revision',
    title: 'Iterative Code Revision',
    description: 'Merevisi kode berdasarkan hasil evaluasi melalui proses perbaikan iteratif.',
    icon: RefreshCw,
  },
  {
    id: 'crud',
    title: 'CRUD Controller Evaluation',
    description:
      'Mendukung evaluasi operasi Create, Read, Update, dan Delete pada Laravel controller.',
    icon: Database,
  },
  {
    id: 'comparison',
    title: 'Before & After Comparison',
    description: 'Membandingkan hasil evaluasi kode awal dengan kode setelah proses revisi.',
    icon: GitCompare,
  },
  {
    id: 'validation',
    title: 'Rule-Based Validation',
    description: 'Memeriksa kesesuaian kode terhadap aturan pengujian yang telah ditetapkan.',
    icon: ShieldCheck,
  },
]

export const HOME_WORKFLOW: WorkflowStep[] = [
  {
    id: 'input',
    number: '01',
    title: 'Input Controller',
    description: 'Masukkan Laravel REST API controller yang dihasilkan oleh AI.',
    icon: FileCode2,
  },
  {
    id: 'evaluate',
    number: '02',
    title: 'Evaluate',
    description: 'Critic Agent mengevaluasi kode berdasarkan kriteria pengujian.',
    icon: ClipboardCheck,
  },
  {
    id: 'revise',
    number: '03',
    title: 'Revise',
    description: 'Kode direvisi berdasarkan feedback dari hasil evaluasi.',
    icon: RefreshCw,
  },
  {
    id: 'result',
    number: '04',
    title: 'Review Result',
    description: 'Tinjau kode hasil revisi dan bandingkan hasil pengujiannya.',
    icon: CheckCircle2,
  },
]

export const HOME_EVALUATION: EvaluationMetric[] = [
  {
    id: 'initial',
    value: '31/33',
    label: 'Initial Evaluation',
    description: 'Jumlah aturan yang terpenuhi sebelum revisi pada contoh Products controller.',
  },
  {
    id: 'revised',
    value: '33/33',
    label: 'After Revision',
    description: 'Jumlah aturan yang terpenuhi setelah revisi pada contoh pengujian yang sama.',
  },
  {
    id: 'iterations',
    value: '1',
    label: 'Revision Iteration',
    description: 'Jumlah iterasi revisi pada contoh pengujian Products controller.',
  },
]

export const HOME_TECHNOLOGIES: TechnologyItem[] = [
  {
    id: 'laravel',
    name: 'Laravel',
    category: 'Target Framework',
    description: 'Framework PHP yang menjadi target evaluasi REST API controller.',
    icon: Code2,
  },
  {
    id: 'python',
    name: 'Python',
    category: 'Core Agent',
    description: 'Bahasa pemrograman untuk pengembangan Critic Agent.',
    icon: Terminal,
  },
  {
    id: 'qwen',
    name: 'Qwen2.5-7B-Instruct',
    category: 'Language Model',
    description: 'Model bahasa yang digunakan dalam proses generasi dan revisi kode.',
    icon: Bot,
  },
  {
    id: 'ollama',
    name: 'Ollama',
    category: 'Model Runtime',
    description: 'Runtime untuk menjalankan model bahasa secara lokal.',
    icon: Server,
  },
]
