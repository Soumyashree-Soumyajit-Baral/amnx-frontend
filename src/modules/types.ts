import type { LucideIcon } from 'lucide-react'

export type FieldType = 'text' | 'textarea' | 'number' | 'date' | 'select' | 'checkbox' | 'email'

export type Option = { value: string; label: string }

export type FieldDef = {
  /** Key stored in the record's data, camelCase. */
  name: string
  label: string
  type: FieldType
  /** Form section heading the field appears under. */
  section: string
  required?: boolean
  options?: Option[]
  /** Show as a column in the list table. */
  list?: boolean
  placeholder?: string
  help?: string
  /** Lower bound for number fields. Defaults to 0. */
  min?: number
}

export type StatusTone = 'neutral' | 'info' | 'success' | 'warning' | 'danger'

export type StatusDef = { value: string; label: string; tone: StatusTone }

export type ModuleDef = {
  /** URL segment and API key, e.g. 'purchase-orders'. Must match amnx-backend MODULES. */
  key: string
  title: string
  /** Name of one record, e.g. 'purchase order'. */
  singular: string
  group: string
  icon: LucideIcon
  description: string
  /** Field shown as the record's title. Must match titleField in amnx-backend. */
  titleField: string
  statuses: StatusDef[]
  fields: FieldDef[]
  /** Cross-field rules, e.g. packer and checker must differ. Return an error or null. */
  validate?: (values: Record<string, unknown>) => { field: string; message: string } | null
}
