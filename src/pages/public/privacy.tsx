import type { ReactNode } from 'react'
import { Link } from 'wouter'
import { accentText, Eyebrow } from '@/components/public/brand'
import { PageHero } from '@/components/public/public-layout'
import { cn } from '@/lib/utils'

const LAST_UPDATED = '8 December 2026'

type Section = { id: string; title: string; body: ReactNode }

const List = ({ items }: { items: ReactNode[] }) => (
  <ul className="marker:text-pub-accent mt-3 list-disc space-y-2 pl-5">
    {items.map((item, i) => (
      <li key={i}>{item}</li>
    ))}
  </ul>
)

const sections: Section[] = [
  {
    id: 'who-we-are',
    title: 'Who we are',
    body: (
      <p>
        AMNX (Aviation Material Network Exchange) is procurement, inventory and supply chain
        software for aviation, provided by Aviatrics Global Pvt Ltd (“we”, “us”). This policy
        explains what personal information we handle through this website and the AMNX application,
        and how.
      </p>
    ),
  },
  {
    id: 'information-we-collect',
    title: 'Information we collect',
    body: (
      <>
        <p>We collect only what we need to run the service:</p>
        <List
          items={[
            <>
              <strong className="text-pub-heading">Contact form messages:</strong> your name,
              company, email address, optional phone number, the topic you choose and your message.
            </>,
            <>
              <strong className="text-pub-heading">Account information:</strong> name, work email
              address and role for users of the AMNX application. Passwords are stored only as
              one-way hashes; we cannot read them.
            </>,
            <>
              <strong className="text-pub-heading">Operational data:</strong> records your
              organisation enters into AMNX, such as parts, vendors, orders and stock. Your
              organisation controls this data.
            </>,
            <>
              <strong className="text-pub-heading">Technical data:</strong> IP address and request
              details in server logs, used for security, rate limiting and troubleshooting.
            </>,
          ]}
        />
      </>
    ),
  },
  {
    id: 'how-we-use',
    title: 'How we use information',
    body: (
      <List
        items={[
          'To reply to your enquiry, arrange a demo or provide support.',
          'To provide, secure and maintain the AMNX application for your organisation.',
          'To keep an audit trail of changes, as aviation quality systems require.',
          'To detect and prevent abuse, such as repeated failed sign-ins or spam.',
          'To meet legal obligations.',
        ]}
      />
    ),
  },
  {
    id: 'cookies',
    title: 'Cookies',
    body: (
      <>
        <p>
          AMNX uses a single essential cookie,{' '}
          <code className="text-pub-heading">amnx_session</code>, to keep you signed in. It is set
          only after you sign in, cannot be read by scripts on the page, and expires after your
          session (8 hours by default) or when you sign out.
        </p>
        <p className="mt-3">
          We do not use advertising or analytics cookies, and we do not track you across other
          websites.
        </p>
      </>
    ),
  },
  {
    id: 'sharing',
    title: 'Sharing',
    body: (
      <>
        <p>We do not sell personal information. We share it only:</p>
        <List
          items={[
            'With hosting and infrastructure providers that run AMNX on our behalf, under confidentiality obligations.',
            'Within your organisation’s AMNX workspace, according to the access your administrator grants.',
            'When required by law, or to protect the rights and safety of our users and the public.',
          ]}
        />
      </>
    ),
  },
  {
    id: 'security',
    title: 'Security',
    body: (
      <List
        items={[
          'Passwords are hashed with Argon2, an industry-standard algorithm.',
          'Connections to the production service are encrypted in transit (HTTPS).',
          'Each organisation’s data is separated from other organisations.',
          'Changing or resetting a password signs that account out of every session.',
          'Sign-in and contact form attempts are rate limited.',
        ]}
      />
    ),
  },
  {
    id: 'retention',
    title: 'Retention',
    body: (
      <p>
        We keep contact form messages for as long as needed to respond and follow up, and account
        and operational data for as long as your organisation uses AMNX. Aviation records may need
        to be retained longer to meet regulatory requirements; your organisation decides these
        periods for its own data. When data is no longer needed, we delete or anonymise it.
      </p>
    ),
  },
  {
    id: 'your-rights',
    title: 'Your rights',
    body: (
      <>
        <p>
          Depending on where you are, including under India’s Digital Personal Data Protection Act,
          2023 and the EU and UK GDPR, you may have the right to:
        </p>
        <List
          items={[
            'Access the personal information we hold about you.',
            'Correct information that is inaccurate or incomplete.',
            'Ask us to delete your information, subject to legal retention duties.',
            'Withdraw consent where we rely on it, and raise a complaint with your data protection authority.',
          ]}
        />
        <p className="mt-3">
          If you use AMNX through your employer, contact your organisation’s administrator first;
          they control your account.
        </p>
      </>
    ),
  },
  {
    id: 'international',
    title: 'International transfers',
    body: (
      <p>
        Our infrastructure providers may process data in countries other than your own. Where that
        happens, we rely on appropriate safeguards required by applicable law.
      </p>
    ),
  },
  {
    id: 'children',
    title: 'Children',
    body: <p>AMNX is a business service and is not intended for anyone under 18.</p>,
  },
  {
    id: 'changes',
    title: 'Changes to this policy',
    body: (
      <p>
        We may update this policy as AMNX evolves. We will change the “last updated” date above and,
        for significant changes, notify account holders.
      </p>
    ),
  },
  {
    id: 'contact',
    title: 'Contact',
    body: (
      <p>
        For privacy questions or requests, write to us through the{' '}
        <Link
          href="/contact?topic=SUPPORT"
          className={cn('underline underline-offset-2', accentText)}
        >
          contact page
        </Link>{' '}
        and mention “Privacy” in your message.
      </p>
    ),
  },
]

export function PrivacyPage() {
  return (
    <>
      <PageHero>
        <Eyebrow>Privacy Policy</Eyebrow>
        <h1 className="text-pub-heading mt-6 text-4xl font-bold tracking-tight sm:text-5xl">
          Your Data, <span className={accentText}>Handled With Care</span>
        </h1>
        <p className="text-pub-body mx-auto mt-6 max-w-2xl text-lg">
          What we collect, why we collect it, and the choices you have.
        </p>
        <p className="text-pub-muted mt-4 text-sm">Last updated {LAST_UPDATED}</p>
      </PageHero>

      <div className="mx-auto grid max-w-6xl gap-12 px-5 py-20 lg:grid-cols-[14rem_minmax(0,1fr)]">
        <nav aria-label="On this page" className="hidden lg:block">
          <div className="sticky top-28">
            <p className="text-pub-muted text-xs font-semibold tracking-[0.18em] uppercase">
              On this page
            </p>
            <ol className="mt-4 space-y-2 text-sm">
              {sections.map((s, i) => (
                <li key={s.id}>
                  <a href={`#${s.id}`} className="text-pub-body hover:text-pub-heading">
                    {i + 1}. {s.title}
                  </a>
                </li>
              ))}
            </ol>
          </div>
        </nav>

        <article className="text-pub-body max-w-3xl space-y-12 leading-relaxed">
          {sections.map((s, i) => (
            <section key={s.id} id={s.id} className="scroll-mt-28">
              <h2 className="text-pub-heading text-xl font-semibold">
                <span className={cn('mr-2', accentText)}>{i + 1}.</span>
                {s.title}
              </h2>
              <div className="mt-4">{s.body}</div>
            </section>
          ))}
        </article>
      </div>
    </>
  )
}
