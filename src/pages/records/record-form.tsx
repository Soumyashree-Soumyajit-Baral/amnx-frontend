import { useMemo } from 'react'
import { useForm, type Resolver } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Link, useLocation } from 'wouter'
import { ArrowLeft, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { FieldInput } from '@/components/field-input'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import {
  useCreateRecord,
  useRecord,
  useUpdateRecord,
  type ModuleRecord,
  type RecordData,
} from '@/hooks/use-records'
import { ApiError } from '@/lib/api'
import { sectionsOf } from '@/modules/registry'
import type { ModuleDef } from '@/modules/types'

type FormValues = Record<string, unknown>

/** Form values (strings from inputs, booleans from checkboxes) to the data stored in the API. */
function toData(module: ModuleDef, values: FormValues): RecordData {
  const data: RecordData = {}
  for (const field of module.fields) {
    const raw = values[field.name]
    if (field.type === 'checkbox') {
      data[field.name] = Boolean(raw)
      continue
    }
    const text = typeof raw === 'string' ? raw.trim() : ''
    if (!text) data[field.name] = null
    else data[field.name] = field.type === 'number' ? Number(text) : text
  }
  return data
}

function toFormValues(module: ModuleDef, record?: ModuleRecord): FormValues {
  const values: FormValues = {}
  for (const field of module.fields) {
    const stored = record?.data[field.name]
    values[field.name] =
      field.type === 'checkbox'
        ? Boolean(stored)
        : stored === null || stored === undefined
          ? ''
          : String(stored)
  }
  return values
}

/** Builds a Zod schema from the module's field definitions. */
function buildSchema(module: ModuleDef) {
  const shape: Record<string, z.ZodType> = {}
  for (const field of module.fields) {
    shape[field.name] = field.type === 'checkbox' ? z.boolean().optional() : z.string().optional()
  }

  return z.object(shape).superRefine((values, ctx) => {
    for (const field of module.fields) {
      if (field.type === 'checkbox') continue
      const text =
        typeof values[field.name] === 'string' ? (values[field.name] as string).trim() : ''

      if (!text) {
        if (field.required)
          ctx.addIssue({
            code: 'custom',
            path: [field.name],
            message: `${field.label} is required`,
          })
        continue
      }
      if (field.type === 'number') {
        const n = Number(text)
        if (!Number.isFinite(n)) {
          ctx.addIssue({ code: 'custom', path: [field.name], message: 'Enter a number' })
        } else if (n < (field.min ?? 0)) {
          ctx.addIssue({
            code: 'custom',
            path: [field.name],
            message: `Must be ${field.min ?? 0} or more`,
          })
        }
      }
      if (field.type === 'email' && !z.email().safeParse(text).success) {
        ctx.addIssue({ code: 'custom', path: [field.name], message: 'Enter a valid email address' })
      }
      if (text.length > 5000) {
        ctx.addIssue({
          code: 'custom',
          path: [field.name],
          message: 'Too long (5,000 characters max)',
        })
      }
    }

    const rule = module.validate?.(toData(module, values))
    if (rule) ctx.addIssue({ code: 'custom', path: [rule.field], message: rule.message })
  })
}

export function RecordFormPage({ module, recordId }: { module: ModuleDef; recordId?: string }) {
  if (!recordId) return <RecordForm module={module} />
  return <EditRecord module={module} recordId={recordId} />
}

function EditRecord({ module, recordId }: { module: ModuleDef; recordId: string }) {
  const { data, isPending, isError, error } = useRecord(module.key, recordId)
  if (isPending) return <FormSkeleton />
  if (isError) {
    return (
      <p className="text-destructive mx-auto max-w-4xl text-sm">Could not load: {error.message}</p>
    )
  }
  return <RecordForm module={module} record={data.record} />
}

function RecordForm({ module, record }: { module: ModuleDef; record?: ModuleRecord }) {
  const [, navigate] = useLocation()
  const create = useCreateRecord(module.key)
  const update = useUpdateRecord(module.key, record?.recordId ?? '')
  const schema = useMemo(() => buildSchema(module), [module])
  const sections = useMemo(() => sectionsOf(module), [module])

  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<FormValues>({
    resolver: zodResolver(schema) as Resolver<FormValues>,
    defaultValues: toFormValues(module, record),
  })

  const saving = create.isPending || update.isPending
  const backHref = record ? `/${module.key}/${record.recordId}` : `/${module.key}`

  const onError = (error: unknown) =>
    toast.error(error instanceof ApiError ? error.message : 'Could not save. Try again.')

  const onSubmit = handleSubmit(
    (values) => {
      const data = toData(module, values)
      if (record) {
        update.mutate(
          { data, rowVersion: record.rowVersion },
          {
            onSuccess: () => {
              toast.success(`${record.docNumber} saved`)
              navigate(backHref)
            },
            onError,
          },
        )
      } else {
        create.mutate(data, {
          onSuccess: ({ record: created }) => {
            toast.success(`${created.docNumber} created`)
            navigate(`/${module.key}/${created.recordId}`)
          },
          onError,
        })
      }
    },
    () => toast.error('Some fields need attention'),
  )

  return (
    <form onSubmit={onSubmit} className="mx-auto max-w-4xl space-y-5" noValidate>
      <div className="flex items-center gap-3">
        <Button asChild variant="ghost" size="icon" aria-label="Back">
          <Link href={backHref}>
            <ArrowLeft />
          </Link>
        </Button>
        <div>
          <h2 className="text-xl font-semibold tracking-tight">
            {record ? `Edit ${record.docNumber}` : `New ${module.singular}`}
          </h2>
          <p className="text-muted-foreground text-sm">
            {record ? record.title : `${module.title} · fields marked * are required`}
          </p>
        </div>
      </div>

      {sections.map((section) => (
        <Card key={section}>
          <CardHeader>
            <CardTitle className="text-sm">{section}</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-x-5 gap-y-4 sm:grid-cols-2">
            {module.fields
              .filter((f) => f.section === section)
              .map((field) => (
                <FieldInput
                  key={field.name}
                  field={field}
                  register={register}
                  error={errors[field.name]?.message as string | undefined}
                />
              ))}
          </CardContent>
        </Card>
      ))}

      <div className="bg-background/95 sticky bottom-0 -mx-4 flex justify-end gap-2 border-t px-4 py-3 backdrop-blur lg:-mx-6 lg:px-6">
        <Button asChild variant="outline">
          <Link href={backHref}>Cancel</Link>
        </Button>
        <Button type="submit" disabled={saving || (Boolean(record) && !isDirty)}>
          {saving && <Loader2 className="animate-spin" />}
          {record ? 'Save changes' : `Create ${module.singular}`}
        </Button>
      </div>
    </form>
  )
}

function FormSkeleton() {
  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <Skeleton className="h-10 w-64" />
      <Skeleton className="h-56 w-full" />
      <Skeleton className="h-40 w-full" />
    </div>
  )
}
