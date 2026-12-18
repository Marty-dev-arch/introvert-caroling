/**
 * The site's public origin, for absolute URLs in link previews.
 *
 * 1. NEXT_PUBLIC_SITE_URL, once you have a custom domain (e.g. https://carolling.ph)
 * 2. Vercel's production URL in production, or the deployment URL in previews
 * 3. localhost for development
 */
export function siteUrl(): URL {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL
  if (explicit) return new URL(explicit)
  const production = process.env.VERCEL_PROJECT_PRODUCTION_URL
  if (process.env.VERCEL_ENV === 'production' && production)
    return new URL(`https://${production}`)
  if (process.env.VERCEL_URL)
    return new URL(`https://${process.env.VERCEL_URL}`)
  return new URL(`http://localhost:${process.env.PORT ?? 3000}`)
}

export const SITE_NAME = 'E-Carolling'

// Only validated values are displayed. An explicit empty value hides the field.
function env(value: string | undefined, pattern: RegExp): string | undefined {
  const v = value?.trim()
  return v && pattern.test(v) ? v : undefined
}

/** AdSense publisher id, e.g. "ca-pub-1234567890123456". No value = no ads. */
export const ADSENSE_CLIENT = env(
  process.env.NEXT_PUBLIC_ADSENSE_CLIENT,
  /^ca-pub-\d{10,20}$/,
)

/** AdSense ad unit id (a responsive display unit), e.g. "1234567890". */
export const ADSENSE_SLOT = env(
  process.env.NEXT_PUBLIC_ADSENSE_SLOT,
  /^\d{6,20}$/,
)

/**
 * Fan-art carolers (Luffy, Asta, Goku, Frieren, Naruto): characters owned by their creators,
 * so they only appear while the site shows no ads. On unless NEXT_PUBLIC_FAN_CAROLERS=off,
 * and always off once NEXT_PUBLIC_ADSENSE_CLIENT is set.
 */
export function fanCarolersOn(
  adsenseClient: string | undefined,
  setting: string | undefined,
): boolean {
  return !adsenseClient && (setting ?? '').trim().toLowerCase() !== 'off'
}

export const FAN_CAROLERS = fanCarolersOn(
  ADSENSE_CLIENT,
  process.env.NEXT_PUBLIC_FAN_CAROLERS,
)

/** Public contact email, shown in the footer and on /contact. */
export const CONTACT_EMAIL = env(
  process.env.NEXT_PUBLIC_CONTACT_EMAIL,
  /^[^\s@<>"']+@[^\s@<>"']+\.[a-z]{2,}$/i,
)

/** Who runs the site (a person or a small team), shown in the footer and on /contact. */
export const CONTACT_NAME = env(
  process.env.NEXT_PUBLIC_CONTACT_NAME,
  /^[^<>"{}]{2,60}$/,
)

/** Public contact number, e.g. "+63 917 123 4567". Digits, spaces, +, -, ( ) only. */
export const CONTACT_PHONE = env(
  process.env.NEXT_PUBLIC_CONTACT_PHONE,
  /^\+?[0-9][0-9 ()-]{5,22}$/,
)

/** The number as a tel: link (no spaces or punctuation). */
export function telHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, '')}`
}
