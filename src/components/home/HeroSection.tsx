import { ArrowDown, ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'

import Reveal from '@/components/animation/Reveal'
import Section from '@/components/common/Section'
import HeroPreview from '@/components/home/HeroPreview'
import Badge from '@/components/ui/Badge'

import { ROUTES } from '@/constants/routes'

export default function HeroSection() {
  return (
    <Section spacing="xl" className="overflow-hidden">
      <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
        <Reveal direction="up">
          <div className="flex flex-col items-start gap-6">
            <Badge variant="primary" dot>
              AI-Powered Developer Tool
            </Badge>

            <h1 className="font-display text-4xl leading-tight font-bold tracking-tight text-foreground sm:text-5xl xl:text-6xl">
              Generate code with AI.
              <span className="mt-2 block text-brand-light">Make it better with Critic Agent.</span>
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-secondary sm:text-lg">
              Evaluasi, identifikasi kesalahan, dan revisi Laravel REST API controller yang
              dihasilkan AI melalui proses automated evaluation dan iterative code revision.
            </p>

            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <Link
                to={ROUTES.DEMO}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-md bg-brand px-6 text-sm font-semibold text-inverse transition-colors hover:bg-brand-hover focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none"
              >
                Try Demo
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>

              <a
                href="#how-it-works"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-md border border-line-strong px-6 text-sm font-medium text-foreground transition-colors hover:bg-panel-hover focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none"
              >
                How It Works
                <ArrowDown className="size-4" aria-hidden="true" />
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted">
              <span>Laravel REST API</span>

              <span aria-hidden="true" className="size-1 rounded-full bg-line-strong" />

              <span>Automated Evaluation</span>

              <span aria-hidden="true" className="size-1 rounded-full bg-line-strong" />

              <span>Iterative Revision</span>
            </div>
          </div>
        </Reveal>

        <Reveal direction="up" delay={0.15}>
          <HeroPreview />
        </Reveal>
      </div>
    </Section>
  )
}
