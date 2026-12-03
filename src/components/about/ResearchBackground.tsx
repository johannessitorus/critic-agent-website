import Section from '@/components/common/Section'
import { RESEARCH_GROUP } from '@/data/about'

export default function ResearchBackground() {
  return (
    <Section
      spacing="md"
      variant="surface"
      bordered
      aria-labelledby="research-background"
      containerClassName="grid gap-5 lg:grid-cols-[1fr_2fr]"
    >
      <h2 id="research-background">Research Background</h2>
      <div className="max-w-3xl space-y-4 text-secondary">
        <p>
          Critic Agent merupakan produk penelitian tugas akhir kelompok{' '}
          <strong className="font-medium text-foreground">{RESEARCH_GROUP}</strong>. Large Language
          Model dapat menghasilkan kode dari instruksi pengguna, tetapi kode tersebut masih perlu
          diperiksa terhadap spesifikasi fungsional, termasuk aturan validasi dan respons endpoint.
        </p>
        <p>
          Penelitian ini memisahkan generasi kode dari pemeriksaannya. Qwen2.5-7B-Instruct
          menghasilkan dan merevisi controller, sementara Critic Agent bertindak sebagai{' '}
          <strong className="font-medium text-foreground">tool-based critic</strong>. Hasil
          pemeriksaan alat menjadi feedback eksternal yang dapat diverifikasi dan dipakai model
          dalam siklus self-debugging.
        </p>
      </div>
    </Section>
  )
}
