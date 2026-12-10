import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useLocation } from 'wouter'
import { Eye, EyeOff, KeyRound, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ApiError } from '@/lib/api'
import { useChangePassword, useCurrentUser } from '@/lib/auth'

const schema = z
  .object({
    currentPassword: z.string().min(1, 'Enter your current password'),
    newPassword: z.string().min(12, 'Use at least 12 characters').max(200, 'Password is too long'),
    confirmPassword: z.string(),
  })
  .refine((v) => v.newPassword === v.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match',
  })
  .refine((v) => v.newPassword !== v.currentPassword, {
    path: ['newPassword'],
    message: 'Choose a password different from your current one',
  })
type Values = z.infer<typeof schema>

export function ChangePasswordPage() {
  const { data: user } = useCurrentUser()
  const change = useChangePassword()
  const [, navigate] = useLocation()
  const [show, setShow] = useState(false)
  const forced = Boolean(user?.mustChangePassword)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({ resolver: zodResolver(schema) })

  const onSubmit = handleSubmit(({ currentPassword, newPassword }) =>
    change.mutate(
      { currentPassword, newPassword },
      {
        onSuccess: () => {
          toast.success('Password changed')
          navigate('/', { replace: true })
        },
      },
    ),
  )

  const fields = [
    {
      name: 'currentPassword',
      label: forced ? 'Temporary password' : 'Current password',
      autoComplete: 'current-password',
    },
    { name: 'newPassword', label: 'New password', autoComplete: 'new-password' },
    { name: 'confirmPassword', label: 'Confirm new password', autoComplete: 'new-password' },
  ] as const

  return (
    <div className="mx-auto max-w-md space-y-5 pt-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <KeyRound className="size-4" />
            {forced ? 'Choose your password' : 'Change password'}
          </CardTitle>
          <CardDescription>
            {forced
              ? 'Your administrator set a temporary password. Choose your own to continue.'
              : 'Signing in elsewhere will need the new password.'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} className="space-y-4" noValidate>
            {fields.map((f) => (
              <div key={f.name} className="space-y-1.5">
                <Label htmlFor={f.name}>{f.label}</Label>
                <Input
                  id={f.name}
                  type={show ? 'text' : 'password'}
                  autoComplete={f.autoComplete}
                  aria-invalid={errors[f.name] ? true : undefined}
                  {...register(f.name)}
                />
                {errors[f.name] ? (
                  <p className="text-destructive text-xs">{errors[f.name]?.message}</p>
                ) : f.name === 'newPassword' ? (
                  <p className="text-muted-foreground text-xs">At least 12 characters.</p>
                ) : null}
              </div>
            ))}

            <button
              type="button"
              onClick={() => setShow((v) => !v)}
              className="text-muted-foreground hover:text-foreground flex items-center gap-1.5 text-xs"
            >
              {show ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
              {show ? 'Hide passwords' : 'Show passwords'}
            </button>

            {change.error && (
              <p
                role="alert"
                className="border-destructive/30 bg-destructive/5 text-destructive rounded-md border px-3 py-2 text-sm"
              >
                {change.error instanceof ApiError
                  ? change.error.message
                  : 'Could not change password'}
              </p>
            )}

            <div className="flex justify-end gap-2">
              {!forced && (
                <Button type="button" variant="outline" onClick={() => history.back()}>
                  Cancel
                </Button>
              )}
              <Button type="submit" disabled={change.isPending}>
                {change.isPending && <Loader2 className="animate-spin" />}
                {forced ? 'Set password' : 'Change password'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
