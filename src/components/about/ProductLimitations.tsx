import Section from '@/components/common/Section'
import { PRODUCT_LIMITATIONS } from '@/data/about'

export default function ProductLimitations() {
  return (
    <Section
      spacing="md"
      aria-labelledby="product-limitations"
      containerClassName="grid gap-5 lg:grid-cols-[1fr_2fr]"
    >
      <h2 id="product-limitations">Product Limitations</h2>
      <ul className="grid gap-x-7 gap-y-5 sm:grid-cols-2">
        {PRODUCT_LIMITATIONS.map(({ title, description }) => (
          <li key={title} className="border-t border-line pt-3">
            <h3 className="text-base">{title}</h3>
            <p className="mt-1.5 text-sm text-secondary">{description}</p>
          </li>
        ))}
      </ul>
    </Section>
  )
}
