import { useState } from 'react'
import { Link } from 'wouter'
import { ArrowLeft, ArrowRight, Loader2, Pencil } from 'lucide-react'
import { toast } from 'sonner'
import { NativeSelect } from '@/components/form-controls'
import { StatusBadge } from '@/components/status-badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import {
  useRecord,
  useUpdateRecord,
  type ModuleRecord,
  type RecordEvent,
} from '@/hooks/use-records'
import { ApiError } from '@/lib/api'
import { useCurrentUser } from '@/lib/auth'
import { formatDateTime, formatValue } from '@/lib/format'
import { sectionsOf, statusOf } from '@/modules/registry'
import type { ModuleDef } from '@/modules/types'

export function RecordDetailPage({ module, recordId }: { module: ModuleDef; recordId: string }) {
  const { data, isPending, isError, error } = useRecord(module.key, recordId)

  if (isPending) {
    return (
      <div className="mx-auto max-w-6xl space-y-5">
        <Skeleton className="h-12 w-80" />
        <Skeleton className="h-64 w-full" />
      </div>
    )
  }
  if (isError) {
    return (
      <div className="mx-auto max-w-6xl space-y-3">
        <p className="text-destructive text-sm">
          {error instanceof ApiError && error.status === 404
            ? `This ${module.singular} does not exist.`
            : `Could not load: ${error.message}`}
        </p>
        <Button asChild variant="outline" size="sm">
          <Link href={`/${module.key}`}>Back to {module.title.toLowerCase()}</Link>
        </Button>
      </div>
    )
  }

  const { record, events } = data
  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <Button asChild variant="ghost" size="icon" aria-label={`Back to ${module.title}`}>
            <Link href={`/${module.key}`}>
              <ArrowLeft />
            </Link>
          </Button>
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-mono text-lg font-semibold">{record.docNumber}</h2>
              <StatusBadge status={statusOf(module, record.status)} />
            </div>
            <p className="text-muted-foreground text-sm">
              {module.singular.charAt(0).toUpperCase() + module.singular.slice(1)} · {record.title}
            </p>
          </div>
        </div>
        <Button asChild variant="outline">
          <Link href={`/${module.key}/${record.recordId}/edit`}>
            <Pencil />
            Edit
          </Link>
        </Button>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr_18rem]">
        <div className="space-y-5">
          {sectionsOf(module).map((section) => (
            <Card key={section}>
              <CardHeader>
                <CardTitle className="text-sm">{section}</CardTitle>
              </CardHeader>
              <CardContent>
                <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
                  {module.fields
                    .filter((f) => f.section === section)
                    .map((field) => (
                      <div
                        key={field.name}
                        className={field.type === 'textarea' ? 'sm:col-span-2' : undefined}
                      >
                        <dt className="text-muted-foreground text-xs">{field.label}</dt>
                        <dd className="mt-0.5 text-sm break-words whitespace-pre-wrap">
                          {formatValue(field, record.data[field.name])}
                        </dd>
                      </div>
                    ))}
                </dl>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="space-y-5">
          <StatusCard key={record.status} module={module} record={record} />
          <HistoryCard module={module} record={record} events={events} />
        </div>
      </div>
    </div>
  )
}

function StatusCard({ module, record }: { module: ModuleDef; record: ModuleRecord }) {
  const [next, setNext] = useState(record.status)
  const update = useUpdateRecord(module.key, record.recordId)

  const apply = () =>
    update.mutate(
      { status: next, rowVersion: record.rowVersion },
      {
        onSuccess: () => toast.success(`Status changed to ${statusOf(module, next).label}`),
        onError: (error) =>
          toast.error(error instanceof ApiError ? error.message : 'Could not change status'),
      },
    )

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">Status</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <NativeSelect
          value={next}
          onChange={(e) => setNext(e.target.value)}
          aria-label="New status"
        >
          {module.statuses.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </NativeSelect>
        <Button
          className="w-full"
          onClick={apply}
          disabled={next === record.status || update.isPending}
        >
          {update.isPending && <Loader2 className="animate-spin" />}
          Change status
        </Button>
      </CardContent>
    </Card>
  )
}

function HistoryCard({
  module,
  record,
  events,
}: {
  module: ModuleDef
  record: ModuleRecord
  events: RecordEvent[]
}) {
  const { data: me } = useCurrentUser()
  const who = (userId: string | null) => (userId && userId === me?.userId ? 'you' : 'another user')

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">History</CardTitle>
      </CardHeader>
      <CardContent>
        <ol className="space-y-3 border-l pl-4">
          {events.map((event) => (
            <li key={event.eventId} className="relative text-sm">
              <span
                className="bg-border absolute top-1.5 -left-[1.3rem] size-2 rounded-full"
                aria-hidden
              />
              {event.action === 'STATUS_CHANGED' ? (
                <p className="flex flex-wrap items-center gap-1">
                  {statusOf(module, event.fromStatus ?? '').label}
                  <ArrowRight className="size-3" aria-label="to" />
                  <span className="font-medium">
                    {statusOf(module, event.toStatus ?? '').label}
                  </span>
                </p>
              ) : (
                <p className="font-medium">
                  {event.action === 'CREATED' ? 'Created' : 'Details edited'}
                </p>
              )}
              <p className="text-muted-foreground text-xs">
                {formatDateTime(event.occurredAt)} · by {who(event.userId)}
              </p>
            </li>
          ))}
        </ol>
        <p className="text-muted-foreground mt-4 text-xs">Version {record.rowVersion}</p>
      </CardContent>
    </Card>
  )
}
