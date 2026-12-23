import Link from 'next/link'
import { Logo } from '@/components/Logo'
import { StringLights } from '@/components/StringLights'
import { CONTACT_EMAIL, CONTACT_NAME, CONTACT_PHONE, telHref } from '@/lib/site'

const LINKS = [
  { href: '/create', label: 'Make a carol' },
  { href: '/wish-wall', label: 'Wish Wall' },
  { href: '/about', label: 'About' },
  { href: '/privacy', label: 'Privacy' },
  { href: '/contact', label: 'Contact' },
]

function Icon({ name }: { name: 'person' | 'mail' | 'phone' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="size-4.5 flex-none"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {name === 'person' && (
        <>
          <circle cx="12" cy="8" r="4" />
          <path d="M4.5 20c1.2-3.6 4-5.5 7.5-5.5s6.3 1.9 7.5 5.5" />
        </>
      )}
      {name === 'mail' && (
        <>
          <rect x="3" y="5.5" width="18" height="13" rx="2.5" />
          <path d="m4 7.5 8 6 8-6" />
        </>
      )}
      {name === 'phone' && (
        <path d="M6.6 3.5h2.6l1.4 4.3-2 1.4a11 11 0 0 0 6.2 6.2l1.4-2 4.3 1.4v2.6a2.1 2.1 0 0 1-2.3 2.1C10.7 19 5 13.3 4.5 5.8a2.1 2.1 0 0 1 2.1-2.3Z" />
      )}
    </svg>
  )
}

/** Site footer: logo, links, the owner's contact details. */
export function SiteFooter() {
  const hasContact = Boolean(CONTACT_NAME || CONTACT_EMAIL || CONTACT_PHONE)

  return (
    <footer className="site-footer relative z-10 mt-20">
      <StringLights />

      <div
        className={`mx-auto grid w-full max-w-6xl gap-10 px-5 pt-8 pb-10 sm:px-8 ${
          hasContact
            ? 'lg:grid-cols-[1.5fr_1fr_1.3fr] sm:grid-cols-2'
            : 'sm:grid-cols-[2fr_1fr]'
        }`}
      >
        <div>
          <Logo />
          <p className="mt-4 max-w-[34ch] leading-relaxed text-ink-soft">
            Send a little choir to someone&rsquo;s door. Free, with no app and
            no sign-up.
          </p>
        </div>

        <nav aria-labelledby="footer-explore">
          <h2 id="footer-explore" className="footer-heading">
            Explore
          </h2>
          <ul className="mt-3 space-y-2">
            {LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="footer-link">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {hasContact ? (
          <div>
            <h2 className="footer-heading">Get in touch</h2>
            <ul className="mt-3 space-y-2.5">
              {CONTACT_NAME ? (
                <li className="flex items-center gap-2.5 text-ink-soft">
                  <Icon name="person" />
                  <span>{CONTACT_NAME}</span>
                </li>
              ) : null}
              {CONTACT_EMAIL ? (
                <li>
                  <a
                    href={`mailto:${CONTACT_EMAIL}`}
                    className="footer-link inline-flex items-center gap-2.5 break-all"
                  >
                    <Icon name="mail" />
                    {CONTACT_EMAIL}
                  </a>
                </li>
              ) : null}
              {CONTACT_PHONE ? (
                <li>
                  <a
                    href={telHref(CONTACT_PHONE)}
                    className="footer-link inline-flex items-center gap-2.5"
                  >
                    <Icon name="phone" />
                    {CONTACT_PHONE}
                  </a>
                </li>
              ) : null}
            </ul>
          </div>
        ) : null}
      </div>

      <div className="footer-base">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-1.5 px-5 py-5 text-sm text-ink-soft sm:flex-row sm:justify-between sm:px-8">
          <p>Every carol here. Maligayang Pasko! 🎄</p>
          {CONTACT_NAME ? <p>Made with care by {CONTACT_NAME}</p> : null}
        </div>
      </div>
    </footer>
  )
}
