import type { FieldDef } from '@/modules/types'

const dateFormat = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
})
const dateTimeFormat = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})
const numberFormat = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 4 })

/** A YYYY-MM-DD string shown as e.g. 08 Dec 2026, without timezone shifts. */
export function formatDate(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return value
  return dateFormat.format(new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3])))
}

export function formatDateTime(iso: string) {
  return dateTimeFormat.format(new Date(iso))
}

/** Display text for a stored field value. Empty values become an em dash. */
export function formatValue(field: FieldDef, value: unknown): string {
  if (field.type === 'checkbox') return value ? 'Yes' : 'No'
  if (value === null || value === undefined || value === '') return '—'
  switch (field.type) {
    case 'select':
      return field.options?.find((o) => o.value === value)?.label ?? String(value)
    case 'date':
      return formatDate(String(value))
    case 'number':
      return typeof value === 'number' ? numberFormat.format(value) : String(value)
    default:
      return String(value)
  }
}

/** Today in local time as YYYY-MM-DD. */
export function todayIso() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
