export function buildWhatsAppUrl(number: string, message: string): string | undefined {
  const internationalNumber = number.trim()
  if (!/^[1-9]\d{6,14}$/.test(internationalNumber)) return undefined

  const url = new URL(internationalNumber, 'https://wa.me/')
  url.searchParams.set('text', message)
  return url.href
}
