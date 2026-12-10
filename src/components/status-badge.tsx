import type { StatusDef, StatusTone } from '@/modules/types'
import { cn } from '@/lib/utils'

const tones: Record<StatusTone, string> = {
  neutral: 'bg-muted text-muted-foreground border-border',
  info: 'bg-sky-50 text-sky-800 border-sky-200',
  success: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  warning: 'bg-amber-50 text-amber-900 border-amber-200',
  danger: 'bg-red-50 text-red-800 border-red-200',
}

export function StatusBadge({ status, className }: { status: StatusDef; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium whitespace-nowrap',
        tones[status.tone],
        className,
      )}
    >
      {status.label}
    </span>
  )
}
