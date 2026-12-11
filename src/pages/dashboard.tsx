import { useEffect, useMemo, useState } from 'react'
import { Link } from 'wouter'
import { animate, motion, useReducedMotion } from 'framer-motion'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  ArrowLeftRight,
  CheckCircle2,
  Circle,
  Plane,
  Sparkles,
  ClipboardList,
  FileText,
  Handshake,
  Package,
  PackageCheck,
  Plus,
  RefreshCw,
  Search,
  ShoppingCart,
  Wrench,
  X,
  type LucideIcon,
} from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { useApiHealth } from '@/hooks/use-api-health'
import { useSummary, type Summary } from '@/hooks/use-records'
import { useLocation } from 'wouter'
import { useCurrentUser } from '@/lib/auth'
import { moduleGroups, modules } from '@/modules/registry'
import { cn } from '@/lib/utils'

type KpiKey = keyof Summary['kpis']

const kpis: {
  key: KpiKey
  label: string
  hint: string
  href: string
  icon: LucideIcon
  alert?: boolean
}[] = [
  {
    key: 'openDemands',
    label: 'Open demands',
    hint: 'Not yet fulfilled',
    href: '/demands',
    icon: ClipboardList,
  },
  {
    key: 'aogDemands',
    label: 'AOG demands',
    hint: 'Aircraft on ground',
    href: '/demands',
    icon: AlertTriangle,
    alert: true,
  },
  {
    key: 'posAwaitingReceipt',
    label: 'POs awaiting receipt',
    hint: 'Issued, not fully received',
    href: '/purchase-orders',
    icon: ShoppingCart,
  },
  {
    key: 'repairsAtMro',
    label: 'Repairs at MRO',
    hint: 'Awarded or in repair',
    href: '/repairs',
    icon: Wrench,
  },
  {
    key: 'overdueLoans',
    label: 'Overdue loans',
    hint: 'Past their due date',
    href: '/loans',
    icon: Handshake,
    alert: true,
  },
  {
    key: 'overdueCoreReturns',
    label: 'Overdue core returns',
    hint: 'Past the return date',
    href: '/exchanges',
    icon: ArrowLeftRight,
    alert: true,
  },
]

const quickActions: { label: string; href: string; icon: LucideIcon }[] = [
  { label: 'New demand', href: '/demands/new', icon: ClipboardList },
  { label: 'New requisition', href: '/requisitions/new', icon: FileText },
  { label: 'Record a receipt', href: '/receipts/new', icon: PackageCheck },
  { label: 'New part', href: '/parts/new', icon: Package },
]

const healthCopy = {
  online: { label: 'All systems online', dot: 'bg-emerald-400' },
  degraded: { label: 'Database unavailable', dot: 'bg-amber-300' },
  offline: { label: 'API offline', dot: 'bg-red-400' },
  checking: { label: 'Checking connection', dot: 'bg-white/70 animate-pulse' },
} as const

/** First steps for a new workspace; each is done once its module has a record. */
const setupSteps: { module: string; label: string }[] = [
  { module: 'stores', label: 'Set up your stores' },
  { module: 'parts', label: 'Add parts to the master' },
  { module: 'partners', label: 'Add vendors and partners' },
  { module: 'employees', label: 'Add employees' },
  { module: 'demands', label: 'Raise your first demand' },
]

const BAR_COLOR = '#E2622F' // validated against the white card surface (dataviz check)

/** Counts up from 0 to `value` when it first appears or changes. */
function CountUp({ value }: { value: number }) {
  const reduce = useReducedMotion()
  const [shown, setShown] = useState(0)
  useEffect(() => {
    if (reduce) return
    const controls = animate(0, value, {
      duration: Math.min(0.4 + value * 0.04, 1.2),
      ease: 'easeOut',
      onUpdate: (v) => setShown(Math.round(v)),
    })
    return () => controls.stop()
  }, [value, reduce])
  return <>{(reduce ? value : shown).toLocaleString('en-IN')}</>
}

function greeting() {
  const hour = new Date().getHours()
  return hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'
}

export function DashboardPage() {
  const { data: user } = useCurrentUser()
  const summary = useSummary()
  const health = useApiHealth()
  const reduce = useReducedMotion()

  const [query, setQuery] = useState('')
  const [group, setGroup] = useState<string>('All')
  const selectLayer = (layer: string) => {
    setGroup(layer)
    setQuery('')
    document.getElementById('modules')?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' })
  }

  const visibleModules = useMemo(() => {
    const q = query.trim().toLowerCase()
    return modules.filter(
      (m) =>
        (group === 'All' || m.group === group) &&
        (!q || m.title.toLowerCase().includes(q) || m.description.toLowerCase().includes(q)),
    )
  }, [query, group])

  const totalRecords = Object.values(summary.data?.modules ?? {}).reduce((n, m) => n + m.total, 0)
  const attention = summary.data
    ? kpis.filter((k) => k.alert).reduce((n, k) => n + summary.data.kpis[k.key], 0)
    : 0

  // Cards rise in one after another on first load.
  const rise = (i: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 12 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.35, delay: i * 0.05, ease: 'easeOut' as const },
        }

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      {/* Welcome banner */}
      <motion.section
        {...rise(0)}
        className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#7C2D12] via-[#B23C12] to-[#D9531F] p-6 text-white shadow-[0_20px_50px_-24px_rgb(194_65_12/0.7)] sm:p-8"
      >
        <div
          className="absolute inset-0 [background-image:radial-gradient(rgb(255_255_255/0.35)_1px,transparent_1px)] [background-size:18px_18px] opacity-30"
          aria-hidden
        />
        <div
          className="absolute -top-24 -right-16 size-72 rounded-full bg-[#F29A63]/40 blur-3xl"
          aria-hidden
        />
        <Plane
          className="absolute right-6 -bottom-6 size-44 -rotate-12 text-white/10"
          aria-hidden
        />

        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-xl">
            <button
              type="button"
              onClick={() => health.refetch()}
              className="inline-flex items-center gap-2 rounded-full bg-black/20 px-3 py-1 text-xs font-medium backdrop-blur hover:bg-black/30"
              title="Check connection again"
            >
              <span
                className={cn('size-2 rounded-full', healthCopy[health.status].dot)}
                aria-hidden
              />
              {healthCopy[health.status].label}
              <RefreshCw
                className={cn('size-3', health.isFetching && 'animate-spin')}
                aria-hidden
              />
            </button>
            <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
              {greeting()}
              {user ? `, ${user.fullName.split(' ')[0]}` : ''}
            </h2>
            <p className="mt-2 text-white/85">
              {summary.isPending
                ? 'Loading your overview…'
                : attention > 0
                  ? `${attention} item${attention === 1 ? ' needs' : 's need'} your attention today.`
                  : 'Nothing needs urgent attention. Your material flow is on track.'}
            </p>
            <div className="mt-5 flex flex-wrap gap-2" aria-label="Quick actions">
              {quickActions.map((a) => (
                <Link
                  key={a.href}
                  href={a.href}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-white/15 px-3 py-2 text-sm font-medium backdrop-blur transition-colors hover:bg-white hover:text-[#9A3412] focus-visible:ring-3 focus-visible:ring-white/60 focus-visible:outline-none"
                >
                  <a.icon className="size-4" />
                  {a.label}
                </Link>
              ))}
            </div>
          </div>

          <dl className="grid grid-cols-2 gap-3 sm:w-80">
            <div className="rounded-xl bg-black/20 p-4 backdrop-blur">
              <dt className="text-xs text-white/75">Total records</dt>
              <dd className="mt-1 text-3xl font-bold tabular-nums">
                {summary.isPending ? '–' : <CountUp value={totalRecords} />}
              </dd>
            </div>
            <div className="rounded-xl bg-black/20 p-4 backdrop-blur">
              <dt className="text-xs text-white/75">Needs attention</dt>
              <dd className="mt-1 flex items-center gap-2 text-3xl font-bold tabular-nums">
                {summary.isPending ? '–' : <CountUp value={attention} />}
                {attention > 0 && (
                  <AlertTriangle className="size-5 text-amber-300" aria-label="Attention" />
                )}
              </dd>
            </div>
          </dl>
        </div>
      </motion.section>

      {/* Key figures */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-label="Key figures">
        {kpis.map((kpi, i) => {
          const value = summary.data?.kpis[kpi.key] ?? 0
          const urgent = kpi.alert && value > 0
          return (
            <motion.div key={kpi.key} {...rise(i + 1)}>
              <Link
                href={kpi.href}
                className={cn(
                  'group bg-card focus-visible:ring-ring/50 relative block h-full overflow-hidden rounded-xl border p-5 transition-all duration-200 outline-none hover:-translate-y-0.5 hover:shadow-[0_12px_30px_-16px_rgb(15_23_42/0.3)] focus-visible:ring-3',
                  urgent
                    ? 'border-red-200 bg-red-50/60 hover:border-red-300'
                    : 'hover:border-primary/40',
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <p className={cn('text-sm', urgent ? 'text-red-800' : 'text-muted-foreground')}>
                    {kpi.label}
                  </p>
                  <span
                    className={cn(
                      'grid size-9 place-items-center rounded-lg transition-colors',
                      urgent
                        ? 'bg-red-100 text-red-700'
                        : 'bg-accent text-accent-foreground group-hover:bg-primary group-hover:text-primary-foreground',
                    )}
                  >
                    <kpi.icon className="size-4" />
                  </span>
                </div>
                <div
                  className={cn(
                    'mt-2 text-3xl font-semibold tabular-nums',
                    urgent && 'text-red-700',
                  )}
                >
                  {summary.isPending ? (
                    <Skeleton className="h-9 w-12" />
                  ) : (
                    <CountUp value={value} />
                  )}
                </div>
                <div className="mt-3 flex items-center justify-between text-xs">
                  <span className={urgent ? 'text-red-800/80' : 'text-muted-foreground'}>
                    {kpi.hint}
                  </span>
                  <span
                    className={cn(
                      'flex -translate-x-1 items-center gap-1 font-medium opacity-0 transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:opacity-100',
                      urgent ? 'text-red-700' : 'text-primary',
                    )}
                  >
                    View <ArrowRight className="size-3.5" />
                  </span>
                </div>
              </Link>
            </motion.div>
          )
        })}
      </section>

      {/* Activity by layer + getting started */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Activity className="text-primary size-4" /> Records by layer
            </CardTitle>
            <CardDescription>Click a bar to show that layer’s modules below.</CardDescription>
          </CardHeader>
          <CardContent>
            <LayerChart summary={summary.data} loading={summary.isPending} onSelect={selectLayer} />
          </CardContent>
        </Card>
        <GettingStarted summary={summary.data} />
      </div>

      {/* Modules: search and filter */}
      <section id="modules" className="scroll-mt-20 space-y-4" aria-labelledby="modules-heading">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 id="modules-heading" className="text-base font-semibold">
            Modules
          </h3>
          <div className="relative w-full sm:w-72">
            <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Find a module…"
              aria-label="Find a module"
              className="border-input bg-background focus-visible:border-ring focus-visible:ring-ring/50 h-9 w-full rounded-md border pr-8 pl-9 text-sm outline-none focus-visible:ring-3"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="text-muted-foreground hover:text-foreground absolute top-1/2 right-2 -translate-y-1/2"
                aria-label="Clear search"
              >
                <X className="size-4" />
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by layer">
          {['All', ...moduleGroups].map((g) => {
            const active = group === g
            const count = g === 'All' ? modules.length : modules.filter((m) => m.group === g).length
            return (
              <button
                key={g}
                type="button"
                onClick={() => setGroup(g)}
                aria-pressed={active}
                className={cn(
                  'rounded-full border px-3 py-1 text-sm transition-colors',
                  active
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'bg-background text-muted-foreground hover:border-primary/40 hover:text-foreground',
                )}
              >
                {g}
                <span
                  className={cn(
                    'ml-1.5 text-xs',
                    active ? 'text-primary-foreground/80' : 'text-muted-foreground/70',
                  )}
                >
                  {count}
                </span>
              </button>
            )
          })}
        </div>

        {visibleModules.length === 0 ? (
          <div className="text-muted-foreground rounded-xl border border-dashed py-12 text-center text-sm">
            No module matches “{query}”.{' '}
            <button
              type="button"
              className="text-primary underline"
              onClick={() => {
                setQuery('')
                setGroup('All')
              }}
            >
              Show all
            </button>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {visibleModules.map((m, i) => {
              const count = summary.data?.modules[m.key]?.total ?? 0
              return (
                <motion.div
                  key={m.key}
                  layout={!reduce}
                  {...rise(Math.min(i, 8))}
                  className="relative"
                >
                  <Link
                    href={`/${m.key}`}
                    className="group bg-card hover:border-primary/40 focus-visible:ring-ring/50 flex h-full flex-col rounded-xl border p-4 pr-14 transition-all duration-200 outline-none hover:-translate-y-0.5 hover:shadow-[0_12px_30px_-16px_rgb(15_23_42/0.3)] focus-visible:ring-3"
                  >
                    <div className="flex items-center gap-3">
                      <span className="bg-accent text-accent-foreground group-hover:bg-primary group-hover:text-primary-foreground grid size-9 shrink-0 place-items-center rounded-lg transition-colors">
                        <m.icon className="size-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">{m.title}</p>
                        <p className="text-muted-foreground text-xs">
                          {summary.isPending ? '…' : `${count} record${count === 1 ? '' : 's'}`} ·{' '}
                          {m.group}
                        </p>
                      </div>
                    </div>
                    <p className="text-muted-foreground mt-3 text-xs leading-relaxed">
                      {m.description}
                    </p>
                    <span className="text-primary mt-3 flex items-center gap-1 text-xs font-medium opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                      Open {m.title.toLowerCase()} <ArrowRight className="size-3.5" />
                    </span>
                  </Link>
                  {/* Separate link so it isn't nested inside the card link. */}
                  <Link
                    href={`/${m.key}/new`}
                    aria-label={`New ${m.singular}`}
                    title={`New ${m.singular}`}
                    className="text-muted-foreground hover:bg-primary hover:text-primary-foreground focus-visible:ring-ring/50 bg-background absolute top-3.5 right-3.5 grid size-8 place-items-center rounded-lg border transition-colors outline-none focus-visible:ring-3"
                  >
                    <Plus className="size-4" />
                  </Link>
                </motion.div>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}

/** One bar per layer: how many records each holds. Single series, so no legend. */
function LayerChart({
  summary,
  loading,
  onSelect,
}: {
  summary?: Summary
  loading: boolean
  onSelect: (layer: string) => void
}) {
  const data = moduleGroups.map((layer) => ({
    layer,
    records: modules
      .filter((m) => m.group === layer)
      .reduce((n, m) => n + (summary?.modules[m.key]?.total ?? 0), 0),
  }))
  const total = data.reduce((n, d) => n + d.records, 0)

  if (loading) return <Skeleton className="h-56 w-full" />
  if (total === 0) {
    return (
      <div className="bg-muted/40 flex h-56 flex-col items-center justify-center gap-2 rounded-xl border border-dashed text-center">
        <Sparkles className="text-primary size-6" />
        <p className="text-sm font-medium">No records yet</p>
        <p className="text-muted-foreground max-w-xs text-xs">
          This chart fills in as your team adds parts, demands, orders and more.
        </p>
      </div>
    )
  }

  return (
    <div
      className="h-56"
      role="img"
      aria-label={`Records by layer: ${data.map((d) => `${d.layer} ${d.records}`).join(', ')}`}
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 0, right: 24, bottom: 0, left: 0 }}
          barCategoryGap={8}
        >
          <CartesianGrid horizontal={false} stroke="var(--border)" />
          <XAxis
            type="number"
            allowDecimals={false}
            tickLine={false}
            axisLine={false}
            tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }}
          />
          <YAxis
            type="category"
            dataKey="layer"
            width={136}
            tickLine={false}
            axisLine={false}
            tick={{ fill: 'var(--foreground)', fontSize: 12 }}
          />
          <Tooltip
            cursor={{ fill: 'var(--accent)' }}
            content={({ active, payload }) =>
              active && payload?.[0] ? (
                <div className="bg-popover rounded-lg border px-3 py-2 text-xs shadow-md">
                  <p className="font-medium">{payload[0].payload.layer}</p>
                  <p className="text-muted-foreground">
                    {payload[0].value} record{payload[0].value === 1 ? '' : 's'} · click to view
                  </p>
                </div>
              ) : null
            }
          />
          <Bar dataKey="records" radius={[0, 4, 4, 0]} maxBarSize={22}>
            {data.map((d) => (
              <Cell
                key={d.layer}
                fill={BAR_COLOR}
                className="cursor-pointer"
                onClick={() => onSelect(d.layer)}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

/** Setup checklist: ticks itself off as the first records are created. */
function GettingStarted({ summary }: { summary?: Summary }) {
  const [, navigate] = useLocation()
  const done = (key: string) => (summary?.modules[key]?.total ?? 0) > 0
  const completed = setupSteps.filter((s) => done(s.module)).length
  const pct = Math.round((completed / setupSteps.length) * 100)

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between text-base">
          Getting started
          <span className="text-muted-foreground text-xs font-normal tabular-nums">
            {completed}/{setupSteps.length}
          </span>
        </CardTitle>
        <div
          className="bg-muted mt-2 h-2 overflow-hidden rounded-full"
          role="progressbar"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Setup progress"
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#E2622F] to-[#F29A63] transition-[width] duration-700"
            style={{ width: `${pct}%` }}
          />
        </div>
      </CardHeader>
      <CardContent>
        {completed === setupSteps.length ? (
          <p className="text-sm text-emerald-700">You’re all set up. 🎉</p>
        ) : (
          <ul className="space-y-1">
            {setupSteps.map((step) => {
              const isDone = done(step.module)
              return (
                <li key={step.module}>
                  <button
                    type="button"
                    onClick={() => navigate(`/${step.module}${isDone ? '' : '/new'}`)}
                    className="hover:bg-accent group flex w-full items-center gap-2.5 rounded-lg px-2 py-2 text-left text-sm transition-colors"
                  >
                    {isDone ? (
                      <CheckCircle2
                        className="size-4 shrink-0 text-emerald-600"
                        aria-label="Done"
                      />
                    ) : (
                      <Circle
                        className="text-muted-foreground size-4 shrink-0"
                        aria-label="To do"
                      />
                    )}
                    <span className={cn(isDone && 'text-muted-foreground line-through')}>
                      {step.label}
                    </span>
                    <ArrowRight className="text-primary ml-auto size-3.5 opacity-0 transition-opacity group-hover:opacity-100" />
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}
