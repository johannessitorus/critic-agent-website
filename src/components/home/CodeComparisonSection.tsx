import Reveal from '@/components/animation/Reveal'
import Section from '@/components/common/Section'
import SectionHeading from '@/components/common/SectionHeading'
import Badge from '@/components/ui/Badge'

const BEFORE_CODE = `public function store(Request $request)
{
    $product = Product::create(
        $request->all()
    );

    return response()->json($product);
}`

const AFTER_CODE = `public function store(Request $request)
{
    $validated = $request->validate([
        'name' => 'required|string|max:255',
        'price' => 'required|numeric|min:0',
    ]);

    $product = Product::create($validated);

    return response()->json($product, 201);
}`

interface CodePanelProps {
  title: string
  code: string
  revised?: boolean
}

function CodePanel({ title, code, revised = false }: CodePanelProps) {
  return (
    <div className="h-full min-w-0 overflow-hidden rounded-xl border border-line bg-panel">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line p-4">
        <span className="text-sm font-medium text-foreground">{title}</span>

        <Badge variant={revised ? 'success' : 'warning'}>
          {revised ? 'Improved' : 'Needs review'}
        </Badge>
      </div>

      <pre className="overflow-x-auto p-5 font-mono text-xs leading-7 text-secondary sm:text-sm">
        <code>{code}</code>
      </pre>
    </div>
  )
}

export default function CodeComparisonSection() {
  return (
    <Section spacing="xl">
      <SectionHeading
        eyebrow="Code Comparison"
        title="See what improvement looks like."
        description="Contoh sederhana perbedaan implementasi controller sebelum dan setelah perbaikan."
        align="center"
      />

      <div className="mt-12 grid min-w-0 gap-5 lg:grid-cols-2">
        <Reveal className="min-w-0">
          <CodePanel title="Before Revision" code={BEFORE_CODE} />
        </Reveal>

        <Reveal className="min-w-0" delay={0.1}>
          <CodePanel title="After Revision" code={AFTER_CODE} revised />
        </Reveal>
      </div>

      <p className="mt-5 text-center text-xs leading-relaxed text-muted">
        Illustrative code example. Actual revisions depend on the controller and evaluation
        requirements.
      </p>
    </Section>
  )
}
