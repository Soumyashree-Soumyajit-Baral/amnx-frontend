import { useApiHealth, type ApiHealth } from '@/hooks/use-api-health'
import { cn } from '@/lib/utils'

const labels: Record<ApiHealth, string> = {
  online: 'API online',
  degraded: 'Database unavailable',
  offline: 'API offline',
  checking: 'Checking API',
}

const dot: Record<ApiHealth, string> = {
  online: 'bg-emerald-500',
  degraded: 'bg-amber-500',
  offline: 'bg-red-500',
  checking: 'bg-muted-foreground animate-pulse',
}

export function ApiStatus({ className }: { className?: string }) {
  const { status } = useApiHealth()
  return (
    <span
      className={cn('text-muted-foreground inline-flex items-center gap-2 text-xs', className)}
      role="status"
    >
      <span className={cn('size-2 rounded-full', dot[status])} aria-hidden />
      {labels[status]}
    </span>
  )
}
