import type { UseFormRegister } from 'react-hook-form'
import { Checkbox, NativeSelect, Textarea } from '@/components/form-controls'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { FieldDef } from '@/modules/types'
import { cn } from '@/lib/utils'

type Props = {
  field: FieldDef
  register: UseFormRegister<Record<string, unknown>>
  error?: string
}

/** One form field, drawn from its definition in the module registry. */
export function FieldInput({ field, register, error }: Props) {
  const id = `field-${field.name}`
  const describedBy = [error && `${id}-error`, field.help && `${id}-help`].filter(Boolean).join(' ')
  const common = {
    id,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': describedBy || undefined,
    ...register(field.name),
  }

  if (field.type === 'checkbox') {
    return (
      <div className="flex items-start gap-2.5 pt-1 sm:col-span-1">
        <Checkbox {...common} className="mt-0.5" />
        <div className="space-y-0.5">
          <Label htmlFor={id} className="font-normal">
            {field.label}
          </Label>
          {field.help && (
            <p id={`${id}-help`} className="text-muted-foreground text-xs">
              {field.help}
            </p>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className={cn('space-y-1.5', field.type === 'textarea' && 'sm:col-span-2')}>
      <Label htmlFor={id}>
        {field.label}
        {field.required && (
          <span className="text-destructive" aria-hidden>
            *
          </span>
        )}
      </Label>
      {field.type === 'select' ? (
        <NativeSelect {...common} defaultValue="">
          <option value="">Select…</option>
          {field.options?.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </NativeSelect>
      ) : field.type === 'textarea' ? (
        <Textarea {...common} rows={3} placeholder={field.placeholder} />
      ) : (
        <Input
          {...common}
          type={field.type === 'number' ? 'number' : field.type}
          step={field.type === 'number' ? 'any' : undefined}
          inputMode={field.type === 'number' ? 'decimal' : undefined}
          placeholder={field.placeholder}
        />
      )}
      {error ? (
        <p id={`${id}-error`} className="text-destructive text-xs">
          {error}
        </p>
      ) : field.help ? (
        <p id={`${id}-help`} className="text-muted-foreground text-xs">
          {field.help}
        </p>
      ) : null}
    </div>
  )
}
