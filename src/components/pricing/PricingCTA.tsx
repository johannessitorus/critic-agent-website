import ActionLink from '@/components/common/ActionLink'
import Section from '@/components/common/Section'
import { CONTACT } from '@/constants/contact'
import { ROUTES } from '@/constants/routes'
import { buildWhatsAppUrl } from '@/utils/whatsapp'

const whatsappUrl = buildWhatsAppUrl(CONTACT.whatsappNumber, CONTACT.consultationMessage)

export default function PricingCTA() {
  return (
    <Section
      spacing="md"
      aria-labelledby="pricing-cta"
      variant="surface"
      bordered
      containerClassName="flex flex-wrap items-center justify-between gap-5"
    >
      <div className="max-w-xl">
        <h2 id="pricing-cta" className="text-2xl">
          Order & Consultation
        </h2>
        <p id="pricing-contact-status" className="mt-2 text-sm text-secondary">
          {whatsappUrl
            ? 'Konsultasikan cakupan evaluasi atau kebutuhan instalasi sebelum memesan.'
            : 'Kontak WhatsApp resmi belum tersedia. Anda dapat mengajukan pemesanan melalui halaman Order.'}
        </p>
      </div>
      <div className="grid w-full gap-2 sm:flex sm:w-auto sm:flex-wrap">
        <ActionLink to={ROUTES.ORDER}>Order Now</ActionLink>
        {whatsappUrl ? (
          <ActionLink href={whatsappUrl} variant="outline">
            Contact Us
          </ActionLink>
        ) : (
          <ActionLink to={ROUTES.ORDER} variant="outline" aria-describedby="pricing-contact-status">
            Contact Us
          </ActionLink>
        )}
      </div>
    </Section>
  )
}
