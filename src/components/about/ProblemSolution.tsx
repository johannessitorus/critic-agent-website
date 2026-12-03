import { ArrowRight } from 'lucide-react'
import Section from '@/components/common/Section'
import { PROBLEM_SOLUTION } from '@/data/about'

export default function ProblemSolution() {
  return (
    <Section spacing="md" aria-labelledby="research-problem">
      <h2 id="research-problem" className="mb-5">
        Problem & Solution
      </h2>
      <div className="rounded-lg border border-line bg-panel">
        <div
          aria-hidden="true"
          className="hidden grid-cols-[1fr_1.25fr] gap-8 border-b border-line px-5 py-3 font-mono text-xs text-muted md:grid"
        >
          <span>Problem</span>
          <span>Critic Agent Approach</span>
        </div>
        <ul className="divide-y divide-line">
          {PROBLEM_SOLUTION.map(({ problem, method, solution }) => (
            <li
              key={method}
              className="grid gap-3 p-4 md:grid-cols-[1fr_1.25fr] md:items-start md:gap-8 md:px-5"
            >
              <p className="text-sm text-secondary">{problem}</p>
              <div className="flex items-start gap-2">
                <ArrowRight
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0 text-brand-light"
                />
                <div>
                  <h3 className="text-base">{method}</h3>
                  <p className="mt-1 text-sm text-secondary">{solution}</p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  )
}
