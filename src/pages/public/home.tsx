import { Link } from 'wouter'
import {
  ArrowRight,
  BadgeCheck,
  Banknote,
  Building2,
  ClipboardList,
  Cog,
  FileCheck2,
  Gauge,
  Handshake,
  Landmark,
  PackageCheck,
  Plane,
  ScanSearch,
  ShieldCheck,
  ShoppingCart,
  Timer,
  Truck,
  Warehouse,
  Wrench,
  type LucideIcon,
} from 'lucide-react'
import { accentGradient, accentText, Eyebrow } from '@/components/public/brand'
import { PageHero } from '@/components/public/public-layout'
import { Reveal } from '@/components/public/reveal'
import { moduleGroups, modules } from '@/modules/registry'
import { cn } from '@/lib/utils'

const flow: { icon: LucideIcon; label: string }[] = [
  { icon: ClipboardList, label: 'Demand' },
  { icon: ScanSearch, label: 'RFQ & CSQ' },
  { icon: ShoppingCart, label: 'Purchase order' },
  { icon: PackageCheck, label: 'Receipt & QA' },
  { icon: Warehouse, label: 'Stores' },
  { icon: Truck, label: 'Outbound' },
]

const facts = [
  { value: `${modules.length}`, label: 'Integrated modules' },
  { value: `${moduleGroups.length}`, label: 'Operational layers' },
  { value: 'FAA · EASA', label: 'Certificate-aware workflows' },
  { value: 'GST · Customs', label: 'India and import ready' },
]

const pillars: { icon: LucideIcon; title: string; text: string; points: string[] }[] = [
  {
    icon: ShieldCheck,
    title: 'Protect your operating certificate',
    text: 'Airworthiness rules live inside the workflow, not in a manual nobody opens.',
    points: [
      'Purchase only from approved vendors with valid certificates',
      '8130-3 and EASA Form 1 checked before stock becomes serviceable',
      'Separation of duties between buyer, receiver and inspector',
    ],
  },
  {
    icon: Timer,
    title: 'Shorten every AOG',
    text: 'When the shelf is empty, AMNX starts sourcing and cannibalization at the same time.',
    points: [
      'Purchase requisition and donor search raised in parallel',
      'AOG desks, NFO and hand-carry tracked to the minute',
      'Restoration of cannibalized parts never forgotten',
    ],
  },
  {
    icon: Banknote,
    title: 'Stop financial leakage',
    text: 'Exchanges, loans, repairs and warranties are where aviation quietly loses money.',
    points: [
      'Comparative statements ranked by total landed cost',
      'Core returns, loan due dates and repair TAT tracked with reminders',
      'Warranty checked before any repair is quoted',
    ],
  },
]

const rules: { icon: LucideIcon; title: string; text: string }[] = [
  {
    icon: BadgeCheck,
    title: 'No approved vendor, no PO',
    text: 'Orders for airworthy parts are blocked when the vendor is off the AVL or a certificate has expired.',
  },
  {
    icon: FileCheck2,
    title: 'No certificate, no serviceable stock',
    text: 'Parts without verified release paperwork stay in quarantine, and payment waits too.',
  },
  {
    icon: Handshake,
    title: 'Packed by is never checked by',
    text: 'Outbound packing, recounts and stock corrections all need a second, independent person.',
  },
  {
    icon: Wrench,
    title: 'Warranty first',
    text: 'Unserviceable units under OEM or MRO warranty are claimed, not sent out for a paid repair.',
  },
  {
    icon: Cog,
    title: 'Mutilation before BER closure',
    text: 'Beyond-economical-repair parts need disposal proof, so they cannot return as suspected unapproved parts.',
  },
  {
    icon: Gauge,
    title: 'No silent stock corrections',
    text: 'Every write-off, addition or adjustment is a document with an approver and a permanent history.',
  },
]

const audiences: { icon: LucideIcon; title: string }[] = [
  { icon: Plane, title: 'Airlines' },
  { icon: Wrench, title: 'MROs & repair stations' },
  { icon: Truck, title: 'Parts distributors' },
  { icon: Landmark, title: 'Lessors & asset managers' },
  { icon: Cog, title: 'Engine shops' },
  { icon: Building2, title: 'OEMs & pool operators' },
]

export function HomePage() {
  return (
    <>
      <PageHero>
        <Reveal>
          <Eyebrow>Aviation Material Network Exchange</Eyebrow>
          <h1 className="text-pub-heading mt-6 text-4xl font-bold tracking-tight sm:text-6xl sm:leading-[1.08]">
            Every Part. Every Certificate.
            <span className={cn('block', accentText)}>Always Airworthy.</span>
          </h1>
          <p className="text-pub-body mx-auto mt-6 max-w-2xl text-lg leading-relaxed">
            AMNX is the procurement and supply chain platform for airlines, MROs and parts
            distributors. From the first demand to the final gate pass, it keeps material traceable,
            compliant and moving.
          </p>
          <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/contact?topic=DEMO"
              className={cn(
                'inline-flex items-center justify-center gap-2 rounded-lg px-6 py-3 font-medium text-white shadow-[0_10px_30px_-12px_rgb(232_102_58/0.9)] hover:brightness-110',
                accentGradient,
              )}
            >
              Request a Demo
              <ArrowRight className="size-4" />
            </Link>
            <Link
              href="/features"
              className="border-pub-border-strong text-pub-heading hover:border-pub-border-strong hover:bg-pub-chip inline-flex items-center justify-center rounded-lg border px-6 py-3 font-medium"
            >
              Explore Features
            </Link>
          </div>
        </Reveal>

        <Reveal delay={0.15}>
          <ol
            className="mt-16 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6"
            aria-label="Procure-to-stock workflow"
          >
            {flow.map((step, i) => (
              <li
                key={step.label}
                className="border-pub-border bg-pub-surface relative flex flex-col items-center gap-2 rounded-xl border px-3 py-4"
              >
                <span className="text-pub-muted text-[10px] font-semibold tracking-widest">
                  0{i + 1}
                </span>
                <step.icon className={cn('size-5', accentText)} />
                <span className="text-pub-heading text-sm">{step.label}</span>
              </li>
            ))}
          </ol>
        </Reveal>
      </PageHero>

      <section className="border-pub-border bg-pub-alt border-b">
        <dl className="mx-auto grid max-w-6xl grid-cols-2 gap-px px-5 lg:grid-cols-4">
          {facts.map((f) => (
            <div key={f.label} className="px-4 py-8 text-center">
              <dt className="sr-only">{f.label}</dt>
              <dd className="text-pub-heading text-2xl font-semibold">{f.value}</dd>
              <dd className="text-pub-body mt-1 text-sm">{f.label}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-24">
        <Reveal className="mx-auto max-w-2xl text-center">
          <Eyebrow>Why AMNX</Eyebrow>
          <h2 className="text-pub-heading mt-5 text-3xl font-bold tracking-tight sm:text-4xl">
            Built for aviation, <span className={accentText}>not adapted to it</span>
          </h2>
          <p className="text-pub-body mt-4">
            Generic ERPs treat a landing-gear actuator like a box of screws. AMNX knows about
            condition codes, release certificates, life limits and cores.
          </p>
        </Reveal>
        <div className="mt-14 grid gap-5 md:grid-cols-3">
          {pillars.map((p, i) => (
            <Reveal key={p.title} delay={i * 0.08}>
              <article className="border-pub-border bg-pub-surface h-full rounded-2xl border p-7">
                <span className="grid size-12 place-items-center rounded-xl border border-[#E2622F]/30 bg-[#E2622F]/10">
                  <p.icon className={cn('size-5', accentText)} />
                </span>
                <h3 className="text-pub-heading mt-5 text-lg font-semibold">{p.title}</h3>
                <p className="text-pub-body mt-2">{p.text}</p>
                <ul className="text-pub-text mt-5 space-y-2.5 text-sm">
                  {p.points.map((point) => (
                    <li key={point} className="flex gap-2.5">
                      <BadgeCheck className={cn('mt-0.5 size-4 shrink-0', accentText)} />
                      {point}
                    </li>
                  ))}
                </ul>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="border-pub-border bg-pub-alt border-y">
        <div className="mx-auto max-w-6xl px-5 py-24">
          <Reveal className="max-w-2xl">
            <Eyebrow>Compliance by design</Eyebrow>
            <h2 className="text-pub-heading mt-5 text-3xl font-bold tracking-tight sm:text-4xl">
              Hard blocks, <span className={accentText}>not reminders</span>
            </h2>
            <p className="text-pub-body mt-4">
              The rules your quality manual already demands, enforced at the moment someone tries to
              break them.
            </p>
          </Reveal>
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {rules.map((r, i) => (
              <Reveal key={r.title} delay={(i % 3) * 0.06}>
                <div className="border-pub-border bg-pub-surface h-full rounded-xl border p-6">
                  <r.icon className={cn('size-5', accentText)} />
                  <h3 className="text-pub-heading mt-4 font-semibold">{r.title}</h3>
                  <p className="text-pub-body mt-2 text-sm leading-relaxed">{r.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-24">
        <Reveal className="mx-auto max-w-2xl text-center">
          <Eyebrow>The platform</Eyebrow>
          <h2 className="text-pub-heading mt-5 text-3xl font-bold tracking-tight sm:text-4xl">
            One system for the <span className={accentText}>whole material lifecycle</span>
          </h2>
        </Reveal>
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {moduleGroups.map((group, i) => (
            <Reveal key={group} delay={(i % 3) * 0.06} className="sm:last:col-span-2">
              <div className="border-pub-border bg-pub-surface h-full rounded-xl border p-6">
                <h3 className="text-pub-heading font-semibold">{group}</h3>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {modules
                    .filter((m) => m.group === group)
                    .map((m) => (
                      <li
                        key={m.key}
                        className="border-pub-border bg-pub-chip text-pub-text inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs"
                      >
                        <m.icon className="text-pub-body size-3.5" />
                        {m.title}
                      </li>
                    ))}
                </ul>
              </div>
            </Reveal>
          ))}
        </div>
        <div className="mt-10 text-center">
          <Link
            href="/features"
            className={cn(
              'inline-flex items-center gap-1.5 font-medium hover:underline',
              accentText,
            )}
          >
            See every feature <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>

      <section className="border-pub-border bg-pub-alt border-y">
        <div className="mx-auto max-w-6xl px-5 py-20">
          <Reveal className="text-center">
            <h2 className="text-pub-heading text-2xl font-bold tracking-tight sm:text-3xl">
              Made for every organisation that moves aviation parts
            </h2>
          </Reveal>
          <ul className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {audiences.map((a) => (
              <li
                key={a.title}
                className="border-pub-border bg-pub-surface text-pub-text flex flex-col items-center gap-3 rounded-xl border px-3 py-6 text-center text-sm"
              >
                <a.icon className={cn('size-6', accentText)} />
                {a.title}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-24">
        <Reveal>
          <div className="bg-pub-surface relative overflow-hidden rounded-3xl border border-[#E2622F]/30 px-6 py-14 text-center sm:px-12">
            <div className="public-glow absolute inset-0" aria-hidden />
            <div className="relative">
              <h2 className="text-pub-heading text-3xl font-bold tracking-tight sm:text-4xl">
                See AMNX with <span className={accentText}>your own parts</span>
              </h2>
              <p className="text-pub-body mx-auto mt-4 max-w-xl">
                Tell us about your fleet, stores and suppliers. We will walk you through the modules
                that matter to your operation.
              </p>
              <Link
                href="/contact?topic=DEMO"
                className={cn(
                  'mt-8 inline-flex items-center gap-2 rounded-lg px-6 py-3 font-medium text-white hover:brightness-110',
                  accentGradient,
                )}
              >
                Request a Demo <ArrowRight className="size-4" />
              </Link>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  )
}
