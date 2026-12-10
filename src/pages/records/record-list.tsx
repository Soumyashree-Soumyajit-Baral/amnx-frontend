import { useEffect, useState } from 'react'
import { Link, useLocation } from 'wouter'
import { ChevronLeft, ChevronRight, Plus, Search } from 'lucide-react'
import { NativeSelect } from '@/components/form-controls'
import { StatusBadge } from '@/components/status-badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { useRecordList } from '@/hooks/use-records'
import { formatDateTime, formatValue } from '@/lib/format'
import { statusOf } from '@/modules/registry'
import type { ModuleDef } from '@/modules/types'

const PAGE_SIZE = 25
const MAX_COLUMNS = 5

function useDebounced<T>(value: T, ms: number) {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), ms)
    return () => clearTimeout(id)
  }, [value, ms])
  return debounced
}

export function RecordListPage({ module }: { module: ModuleDef }) {
  const [, navigate] = useLocation()
  const [searchText, setSearchText] = useState('')
  const [status, setStatus] = useState('')
  const search = useDebounced(searchText.trim(), 300)

  // The page number belongs to one set of filters: changing them goes back to page 1.
  const filterKey = `${search}|${status}`
  const [paging, setPaging] = useState({ filterKey, page: 1 })
  const page = paging.filterKey === filterKey ? paging.page : 1
  const setPage = (update: (p: number) => number) => setPaging({ filterKey, page: update(page) })

  const { data, isPending, isError, error, isFetching } = useRecordList(module.key, {
    search,
    status,
    page,
    pageSize: PAGE_SIZE,
  })

  const columns = module.fields.filter((f) => f.list).slice(0, MAX_COLUMNS)
  const total = data?.total ?? 0
  const from = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1
  const to = Math.min(page * PAGE_SIZE, total)
  const filtered = Boolean(search || status)

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="bg-background grid size-10 place-items-center rounded-lg border">
            <module.icon className="size-5" />
          </span>
          <div>
            <h2 className="text-xl font-semibold tracking-tight">{module.title}</h2>
            <p className="text-muted-foreground text-sm">{module.description}</p>
          </div>
        </div>
        <Button asChild>
          <Link href={`/${module.key}/new`}>
            <Plus />
            New {module.singular}
          </Link>
        </Button>
      </div>

      <div className="flex flex-wrap gap-2">
        <div className="relative min-w-56 flex-1">
          <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
          <Input
            type="search"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder={`Search ${module.title.toLowerCase()}…`}
            className="pl-9"
            aria-label={`Search ${module.title}`}
          />
        </div>
        <NativeSelect
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="w-auto min-w-44"
          aria-label="Filter by status"
        >
          <option value="">All statuses</option>
          {module.statuses.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </NativeSelect>
      </div>

      <Card className="gap-0 overflow-hidden py-0">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/40 hover:bg-muted/40">
              <TableHead className="w-40">Number</TableHead>
              {columns.map((c) => (
                <TableHead key={c.name}>{c.label}</TableHead>
              ))}
              <TableHead>Status</TableHead>
              <TableHead className="hidden lg:table-cell">Updated</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isPending &&
              Array.from({ length: 5 }, (_, i) => (
                <TableRow key={i}>
                  <TableCell colSpan={columns.length + 3}>
                    <Skeleton className="h-5 w-full" />
                  </TableCell>
                </TableRow>
              ))}

            {isError && (
              <TableRow>
                <TableCell
                  colSpan={columns.length + 3}
                  className="text-destructive py-10 text-center"
                >
                  Could not load {module.title.toLowerCase()}: {error.message}
                </TableCell>
              </TableRow>
            )}

            {data?.items.length === 0 && (
              <TableRow>
                <TableCell colSpan={columns.length + 3} className="py-14 text-center">
                  <p className="font-medium">
                    {filtered ? 'No matching records' : `No ${module.title.toLowerCase()} yet`}
                  </p>
                  <p className="text-muted-foreground text-sm">
                    {filtered
                      ? 'Try a different search or status.'
                      : `Create the first ${module.singular} to get started.`}
                  </p>
                </TableCell>
              </TableRow>
            )}

            {data?.items.map((record) => (
              <TableRow
                key={record.recordId}
                className="cursor-pointer"
                onClick={() => navigate(`/${module.key}/${record.recordId}`)}
              >
                <TableCell className="font-mono text-xs">
                  <Link
                    href={`/${module.key}/${record.recordId}`}
                    className="hover:underline"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {record.docNumber}
                  </Link>
                </TableCell>
                {columns.map((c) => (
                  <TableCell key={c.name} className="max-w-56 truncate">
                    {formatValue(c, record.data[c.name])}
                  </TableCell>
                ))}
                <TableCell>
                  <StatusBadge status={statusOf(module, record.status)} />
                </TableCell>
                <TableCell className="text-muted-foreground hidden text-xs lg:table-cell">
                  {formatDateTime(record.updatedAt)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>

      {total > 0 && (
        <div className="flex items-center justify-between text-sm">
          <p className="text-muted-foreground" aria-live="polite">
            {from}–{to} of {total}
            {isFetching && !isPending ? ' · updating…' : ''}
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page === 1}
              onClick={() => setPage((p) => p - 1)}
            >
              <ChevronLeft />
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={to >= total}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
              <ChevronRight />
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
