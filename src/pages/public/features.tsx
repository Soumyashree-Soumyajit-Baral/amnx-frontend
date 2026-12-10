import { Link } from 'wouter'
import {
  ArrowRight,
  BadgeCheck,
  History,
  KeyRound,
  Lock,
  ShieldCheck,
  Users,
  type LucideIcon,
} from 'lucide-react'
import { accentGradient, accentText, Eyebrow } from '@/components/public/brand'
import { PageHero } from '@/components/public/public-layout'
import { Reveal } from '@/components/public/reveal'
import { modules } from '@/modules/registry'
import { cn } from '@/lib/utils'

type Layer = { group: string; id: string; title: string; intro: string; capabilities: string[] }

/** Capabilities per layer, drawn from the AMNX functional blueprint. */
const layers: Layer[] = [
  {
    group: 'Master data',
    id: 'master-data',
    title: 'Aviation-grade master data',
    intro:
      'One core part record with category extensions, so rotables, expendables, consumables and tools each carry the controls they need.',
    capabilities: [
      'Serialization, lot control, shelf life and life-limit flags per part',
      'Alternates, supersession and interchangeability with approval rules',
      'Vendor approval status, risk category and certificate expiry tracking',
      'Employee licences, recurrent training and signing authorisations',
      'Stores with allowed condition codes, customs status and climate limits',
    ],
  },
  {
    group: 'Supply chain',
    id: 'supply-chain',
    title: 'Demand to payment, without gaps',
    intro:
      'Every purchase traces back to a demand, and every payment waits for the right paperwork.',
    capabilities: [
      'Demands from line maintenance, MCC, planning or stock replenishment',
      'Inability to supply triggers a purchase requisition and a cannibalisation search together',
      'RFI, RFP and RFQ sent only to approved vendors',
      'Comparative statement of quotes ranked by total landed cost, with override reasons',
      'Three-way match of PO, goods receipt and invoice before payment',
      'GST, E-Way Bill, Bill of Entry and customs duty fields for India and imports',
    ],
  },
  {
    group: 'Inventory',
    id: 'inventory',
    title: 'Stock you can trust',
    intro:
      'Know exactly what you hold, where, in what condition and who owns it, and prove it at audit.',
    capabilities: [
      'Stock by store, bin, condition code, lot, serial number and owner',
      'Cyclical counts that cover every part number in the year',
      'Unannounced snap checks triggered by managers',
      'Nine correctional document types: conversions, write-offs, additions, adjustments and more',
      'Board of survey and recovery tracking for losses',
    ],
  },
  {
    group: 'Logistics',
    id: 'logistics',
    title: 'From the shelf to the aircraft side',
    intro: 'A full chain of custody for every shipment leaving your stores.',
    capabilities: [
      'Packing notes to ATA Spec 300, MIL-STD-2073 or IATA DGR',
      'Packer and checker must be different people',
      'Stock outward, gate pass, AWB, LR and courier tracking',
      'COMAT on your own fleet, interline and commercial air cargo',
      'Dangerous goods, ESD and temperature-sensitive handling flags',
    ],
  },
  {
    group: 'Trading',
    id: 'trading',
    title: 'Repairs, loans, exchanges and warranty',
    intro: 'The commercial engine of the rotable market, with every obligation tracked to closure.',
    capabilities: [
      'Repair cycle from removal tag to repair order, return or BER',
      'Not-to-exceed limits and turnaround tracking for MROs',
      'Inward and outward loans: free of cost, replacement and chargeable return',
      'Ten exchange types with core return, deposit and conformance tracking',
      'Warranty claims with pro-rata credits and recovery method',
    ],
  },
  {
    group: 'Engineering',
    id: 'engineering',
    title: 'Engineering context for every part',
    intro:
      'Link material to the aircraft, tasks and publications that need it, or connect to your existing M&E system.',
    capabilities: [
      'Fleet register with ownership, lease dates and utilisation',
      'Work orders with RII flags, MEL deferrals and billing',
      'Technical library for ADs, SBs, AMP, MPD and CMM',
      'Reliability alerts with root cause and corrective action',
    ],
  },
]

const platform: { icon: LucideIcon; title: string; text: string }[] = [
  {
    icon: Lock,
    title: 'Secure sign-in',
    text: 'Hashed passwords, a 12-character minimum and sessions the browser cannot hand to scripts.',
  },
  {
    icon: KeyRound,
    title: 'Controlled passwords',
    text: 'Admin-issued passwords must be changed at first sign-in. A reset signs the user out everywhere.',
  },
  {
    icon: Users,
    title: 'User management',
    text: 'Superadmins create accounts, reset passwords and deactivate access instantly.',
  },
  {
    icon: History,
    title: 'Full history',
    text: 'Every record keeps who created it, every edit and every status change.',
  },
  {
    icon: ShieldCheck,
    title: 'Safe concurrent editing',
    text: 'If someone else saved first, you are warned instead of overwriting their work.',
  },
  {
    icon: BadgeCheck,
    title: 'Multi-tenant by design',
    text: 'Each organisation’s data is kept separate, with global standards such as ATA chapters shared.',
  },
]

export function FeaturesPage() {
  return (
    <>
      <PageHero>
        <Reveal>
          <Eyebrow>Features</Eyebrow>
          <h1 className="text-pub-heading mt-6 text-4xl font-bold tracking-tight sm:text-5xl sm:leading-[1.1]">
            One Platform for the Entire <span className={accentText}>Material Lifecycle</span>
          </h1>
          <p className="text-pub-body mx-auto mt-6 max-w-2xl text-lg leading-relaxed">
            {modules.length} modules across master data, supply chain, inventory, logistics, trading
            and engineering, built around the way aviation material actually moves.
          </p>
        </Reveal>
        <nav className="mt-10 flex flex-wrap justify-center gap-2" aria-label="Feature areas">
          {[...layers, { id: 'platform', group: 'Platform' }].map((l) => (
            <a
              key={l.id}
              href={`#${l.id}`}
              className="border-pub-border text-pub-text hover:text-pub-heading rounded-full border px-4 py-1.5 text-sm hover:border-[#E2622F]/50"
            >
              {l.group}
            </a>
          ))}
        </nav>
      </PageHero>

      <div className="mx-auto max-w-6xl space-y-24 px-5 py-24">
        {layers.map((layer) => (
          <section
            key={layer.id}
            id={layer.id}
            className="scroll-mt-28"
            aria-labelledby={`${layer.id}-title`}
          >
            <div className="grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
              <Reveal>
                <p className={cn('text-xs font-semibold tracking-[0.18em] uppercase', accentText)}>
                  {layer.group}
                </p>
                <h2
                  id={`${layer.id}-title`}
                  className="text-pub-heading mt-3 text-3xl font-bold tracking-tight"
                >
                  {layer.title}
                </h2>
                <p className="text-pub-body mt-4">{layer.intro}</p>
                <ul className="text-pub-text mt-6 space-y-3 text-sm">
                  {layer.capabilities.map((c) => (
                    <li key={c} className="flex gap-2.5">
                      <BadgeCheck className={cn('mt-0.5 size-4 shrink-0', accentText)} />
                      {c}
                    </li>
                  ))}
                </ul>
              </Reveal>
              <div className="grid content-start gap-4 sm:grid-cols-2">
                {modules
                  .filter((m) => m.group === layer.group)
                  .map((m, i) => (
                    <Reveal key={m.key} delay={(i % 2) * 0.06}>
                      <article className="border-pub-border bg-pub-surface h-full rounded-xl border p-5">
                        <span className="grid size-10 place-items-center rounded-lg border border-[#E2622F]/30 bg-[#E2622F]/10">
                          <m.icon className={cn('size-4.5', accentText)} />
                        </span>
                        <h3 className="text-pub-heading mt-4 font-semibold">{m.title}</h3>
                        <p className="text-pub-body mt-1.5 text-sm leading-relaxed">
                          {m.description}
                        </p>
                      </article>
                    </Reveal>
                  ))}
              </div>
            </div>
          </section>
        ))}

        <section id="platform" className="scroll-mt-28" aria-labelledby="platform-title">
          <Reveal className="max-w-2xl">
            <p className={cn('text-xs font-semibold tracking-[0.18em] uppercase', accentText)}>
              Platform
            </p>
            <h2
              id="platform-title"
              className="text-pub-heading mt-3 text-3xl font-bold tracking-tight"
            >
              Security and control underneath it all
            </h2>
          </Reveal>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {platform.map((p, i) => (
              <Reveal key={p.title} delay={(i % 3) * 0.06}>
                <div className="border-pub-border bg-pub-surface h-full rounded-xl border p-6">
                  <p.icon className={cn('size-5', accentText)} />
                  <h3 className="text-pub-heading mt-4 font-semibold">{p.title}</h3>
                  <p className="text-pub-body mt-2 text-sm leading-relaxed">{p.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        <Reveal>
          <div className="border-pub-border bg-pub-surface flex flex-col items-center justify-between gap-6 rounded-2xl border px-8 py-10 text-center md:flex-row md:text-left">
            <div>
              <h2 className="text-pub-heading text-2xl font-bold">
                Want to see a module in action?
              </h2>
              <p className="text-pub-body mt-2">
                We will tailor the demo to your fleet and stores.
              </p>
            </div>
            <Link
              href="/contact?topic=DEMO"
              className={cn(
                'inline-flex shrink-0 items-center gap-2 rounded-lg px-6 py-3 font-medium text-white hover:brightness-110',
                accentGradient,
              )}
            >
              Request a Demo <ArrowRight className="size-4" />
            </Link>
          </div>
        </Reveal>
      </div>
    </>
  )
}
