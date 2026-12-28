import { Link } from 'wouter'
import {
  ArrowRight,
  Banknote,
  Eye,
  FileClock,
  Handshake,
  Network,
  ShieldCheck,
  Target,
  Timer,
  UserCheck,
  Zap,
  type LucideIcon,
} from 'lucide-react'
import { accentGradient, accentText, Eyebrow } from '@/components/public/brand'
import { PageHero } from '@/components/public/public-layout'
import { Reveal } from '@/components/public/reveal'
import { cn } from '@/lib/utils'

const commitments: { icon: LucideIcon; title: string; text: string }[] = [
  {
    icon: ShieldCheck,
    title: 'Protecting airworthiness',
    text: 'Every order, receipt and stock movement follows the rules: approved vendors only, valid release certificates and independent checks.',
  },
  {
    icon: Timer,
    title: 'Shortening every AOG',
    text: 'Demand, sourcing and cannibalization are linked, so an aircraft-on-ground need starts every recovery option at once.',
  },
  {
    icon: Banknote,
    title: 'Stopping financial leakage',
    text: 'Exchanges, loans, repairs, warranties and core returns are tracked to closure, so money and parts are not lost.',
  },
  {
    icon: FileClock,
    title: 'Making every action traceable',
    text: 'Each document keeps a permanent history of who did what and when, ready for any audit.',
  },
  {
    icon: Network,
    title: 'Connecting the whole supply chain',
    text: 'Airlines, MROs, distributors, lessors, engine shops and OEMs work from one shared record instead of emails and spreadsheets.',
  },
]

const values: { icon: LucideIcon; title: string; text: string }[] = [
  {
    icon: ShieldCheck,
    title: 'Safety first',
    text: 'Airworthiness is never traded for speed.',
  },
  {
    icon: FileClock,
    title: 'Traceability',
    text: 'If it is not recorded, it did not happen.',
  },
  {
    icon: Zap,
    title: 'Speed when it matters',
    text: 'An aircraft on ground is treated as an emergency.',
  },
  {
    icon: UserCheck,
    title: 'Accountability',
    text: 'No one checks their own work.',
  },
  {
    icon: Handshake,
    title: 'Partnership',
    text: 'We grow with the airlines, MROs and suppliers who use AMNX.',
  },
]

function IconBadge({ icon: Icon }: { icon: LucideIcon }) {
  return (
    <span className="grid size-12 shrink-0 place-items-center rounded-xl border border-[#E2622F]/30 bg-[#E2622F]/10">
      <Icon className={cn('size-5', accentText)} />
    </span>
  )
}

export function AboutPage() {
  return (
    <>
      <PageHero>
        <Reveal>
          <Eyebrow>About AMNX</Eyebrow>
          <h1 className="text-pub-heading mt-6 text-4xl font-bold tracking-tight sm:text-5xl sm:leading-[1.1]">
            Every part traceable, available
            <span className={cn('block', accentText)}>and airworthy.</span>
          </h1>
          <p className="text-pub-body mx-auto mt-6 max-w-2xl text-lg leading-relaxed">
            AMNX (Aviation Material Network Exchange) is built by Aviatrics Global Pvt Ltd for the
            people who keep aircraft flying: the planners, buyers, storekeepers and engineers behind
            every part.
          </p>
        </Reveal>
      </PageHero>

      <section className="mx-auto max-w-6xl px-5 py-24">
        <div className="grid gap-5 lg:grid-cols-2">
          <Reveal className="h-full">
            <article
              aria-labelledby="vision-heading"
              className="bg-pub-surface relative h-full overflow-hidden rounded-2xl border border-[#E2622F]/30 p-8 sm:p-10"
            >
              <div className="public-glow absolute inset-0" aria-hidden />
              <div className="relative">
                <IconBadge icon={Eye} />
                <h2
                  id="vision-heading"
                  className="text-pub-heading mt-6 text-2xl font-bold tracking-tight sm:text-3xl"
                >
                  Our Vision
                </h2>
                <p className="text-pub-heading mt-4 text-lg leading-relaxed">
                  To be the trusted network on which the aviation industry finds, moves and
                  maintains every aircraft part, so that no aircraft waits on the ground for a part
                  and no unapproved part ever reaches one.
                </p>
              </div>
            </article>
          </Reveal>
          <Reveal delay={0.08} className="h-full">
            <article
              aria-labelledby="mission-heading"
              className="border-pub-border bg-pub-surface h-full rounded-2xl border p-8 sm:p-10"
            >
              <IconBadge icon={Target} />
              <h2
                id="mission-heading"
                className="text-pub-heading mt-6 text-2xl font-bold tracking-tight sm:text-3xl"
              >
                Our Mission
              </h2>
              <p className="text-pub-body mt-4 text-lg leading-relaxed">
                AMNX brings aviation procurement, stores, logistics and maintenance into one
                connected platform. Airworthiness rules are built into every step, so the right part
                reaches the right aircraft faster, with full traceability and without financial
                leakage.
              </p>
            </article>
          </Reveal>
        </div>
      </section>

      <section className="border-pub-border bg-pub-alt border-y">
        <div className="mx-auto max-w-6xl px-5 py-24">
          <Reveal className="max-w-2xl">
            <Eyebrow>How we deliver</Eyebrow>
            <h2 className="text-pub-heading mt-5 text-3xl font-bold tracking-tight sm:text-4xl">
              Our mission, <span className={accentText}>in practice</span>
            </h2>
          </Reveal>
          <ol className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {commitments.map((c, i) => (
              <li key={c.title}>
                <Reveal
                  delay={(i % 3) * 0.06}
                  className="border-pub-border bg-pub-surface h-full rounded-xl border p-6"
                >
                  <div className="flex items-center justify-between">
                    <c.icon className={cn('size-5', accentText)} />
                    <span className="text-pub-muted text-xs font-semibold tracking-widest">
                      0{i + 1}
                    </span>
                  </div>
                  <h3 className="text-pub-heading mt-4 font-semibold">{c.title}</h3>
                  <p className="text-pub-body mt-2 text-sm leading-relaxed">{c.text}</p>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-24">
        <Reveal className="mx-auto max-w-2xl text-center">
          <Eyebrow>What we stand for</Eyebrow>
          <h2 className="text-pub-heading mt-5 text-3xl font-bold tracking-tight sm:text-4xl">
            Our <span className={accentText}>core values</span>
          </h2>
        </Reveal>
        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {values.map((v, i) => (
            <li key={v.title}>
              <Reveal
                delay={i * 0.06}
                className="border-pub-border bg-pub-surface flex h-full flex-col items-center rounded-xl border px-5 py-7 text-center"
              >
                <IconBadge icon={v.icon} />
                <h3 className="text-pub-heading mt-4 font-semibold">{v.title}</h3>
                <p className="text-pub-body mt-2 text-sm leading-relaxed">{v.text}</p>
              </Reveal>
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-auto max-w-6xl px-5 pb-24">
        <Reveal>
          <div className="bg-pub-surface relative overflow-hidden rounded-3xl border border-[#E2622F]/30 px-6 py-14 text-center sm:px-12">
            <div className="public-glow absolute inset-0" aria-hidden />
            <div className="relative">
              <h2 className="text-pub-heading text-3xl font-bold tracking-tight sm:text-4xl">
                Let’s keep your fleet <span className={accentText}>flying</span>
              </h2>
              <p className="text-pub-body mx-auto mt-4 max-w-xl">
                Tell us about your operation, and we will show you how AMNX fits it.
              </p>
              <Link
                href="/contact"
                className={cn(
                  'mt-8 inline-flex items-center gap-2 rounded-lg px-6 py-3 font-medium text-white hover:brightness-110',
                  accentGradient,
                )}
              >
                Contact Us <ArrowRight className="size-4" />
              </Link>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  )
}
