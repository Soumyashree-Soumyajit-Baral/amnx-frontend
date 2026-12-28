import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Link, useLocation } from 'wouter'
import { Eye, EyeOff, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { accentGradient, accentText, Logo } from '@/components/public/brand'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ApiError } from '@/lib/api'
import { useCheckPasswordSetup, usePasswordSetup } from '@/lib/auth'
import { cn } from '@/lib/utils'

const schema = z
  .object({
    newPassword: z.string().min(12, 'Use at least 12 characters').max(200, 'Password is too long'),
    confirmPassword: z.string(),
  })
  .refine((v) => v.newPassword === v.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match',
  })
type Values = z.infer<typeof schema>

const errorMessage = (error: unknown, fallback: string) =>
  error instanceof ApiError ? error.message : fallback

/** Opened from the "Set Your New Password" button in the account email. */
export function SetPasswordPage() {
  // The token comes after "#", which browsers never send to a web server.
  const [token] = useState(
    () => new URLSearchParams(window.location.hash.slice(1)).get('token') ?? '',
  )
  const account = useCheckPasswordSetup(token)

  return (
    <div
      className="public-site bg-pub-alt grid min-h-svh place-items-center p-4"
      data-theme="light"
    >
      <main className="w-full max-w-md space-y-7">
        <div className="flex justify-center">
          <Logo />
        </div>
        <div className="border-pub-border bg-pub-surface rounded-2xl border p-8 shadow-[0_20px_50px_-24px_rgb(15_23_42/0.25)] sm:p-10">
          {!token ? (
            <LinkProblem message="This link is incomplete. Open it again from the email, or sign in with your temporary password." />
          ) : account.isPending ? (
            <Loader2
              className="text-pub-muted mx-auto size-6 animate-spin"
              aria-label="Checking your link"
            />
          ) : account.isError ? (
            <LinkProblem
              message={errorMessage(account.error, 'Could not check this link. Please try again.')}
            />
          ) : (
            <SetPasswordForm token={token} email={account.data.email} />
          )}
        </div>
      </main>
    </div>
  )
}

function LinkProblem({ message }: { message: string }) {
  return (
    <div className="text-center">
      <h1 className="text-pub-heading text-2xl font-bold tracking-tight">
        We can’t open this link
      </h1>
      <p role="alert" className="text-pub-body mt-3 text-sm leading-relaxed">
        {message}
      </p>
      <Link
        href="/login"
        className={cn('mt-6 inline-block text-sm font-medium hover:underline', accentText)}
      >
        Go to sign in
      </Link>
    </div>
  )
}

function SetPasswordForm({ token, email }: { token: string; email: string }) {
  const setup = usePasswordSetup()
  const [, navigate] = useLocation()
  const [show, setShow] = useState(false)
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({ resolver: zodResolver(schema) })

  const onSubmit = handleSubmit(({ newPassword }) =>
    setup.mutate(
      { token, newPassword },
      {
        onSuccess: () => {
          toast.success('Password set. You are signed in.')
          navigate('/app', { replace: true })
        },
      },
    ),
  )

  const fields = [
    { name: 'newPassword', label: 'New password' },
    { name: 'confirmPassword', label: 'Confirm new password' },
  ] as const

  return (
    <>
      <h1 className="text-pub-heading text-2xl font-bold tracking-tight">Set your new password</h1>
      <p className="text-pub-body mt-2 text-sm">
        For <span className="text-pub-heading font-medium break-all">{email}</span>
      </p>
      <form onSubmit={onSubmit} className="mt-7 space-y-5" noValidate>
        {/* Lets password managers save the new password against the right account. */}
        <input type="text" autoComplete="username" value={email} readOnly hidden />
        {fields.map((f, i) => (
          <div key={f.name} className="space-y-2">
            <Label htmlFor={f.name} className="text-pub-heading">
              {f.label}
            </Label>
            <Input
              id={f.name}
              type={show ? 'text' : 'password'}
              autoComplete="new-password"
              autoFocus={i === 0}
              className="h-11"
              aria-invalid={errors[f.name] ? true : undefined}
              aria-describedby={`${f.name}-note`}
              {...register(f.name)}
            />
            {errors[f.name] ? (
              <p id={`${f.name}-note`} className="text-pub-danger text-xs">
                {errors[f.name]?.message}
              </p>
            ) : (
              i === 0 && (
                <p id={`${f.name}-note`} className="text-pub-muted text-xs">
                  At least 12 characters.
                </p>
              )
            )}
          </div>
        ))}
        <button
          type="button"
          onClick={() => setShow((v) => !v)}
          className="text-pub-body hover:text-pub-heading flex items-center gap-1.5 text-xs"
        >
          {show ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
          {show ? 'Hide passwords' : 'Show passwords'}
        </button>
        {setup.error && (
          <p
            role="alert"
            className="border-pub-danger/30 bg-pub-danger/10 text-pub-danger rounded-lg border px-3 py-2 text-sm"
          >
            {errorMessage(setup.error, 'Could not set your password. Please try again.')}
          </p>
        )}
        <button
          type="submit"
          disabled={setup.isPending}
          className={cn(
            'flex h-11 w-full items-center justify-center gap-2 rounded-lg font-medium text-white transition-[filter] hover:brightness-110 disabled:opacity-70',
            accentGradient,
          )}
        >
          {setup.isPending && <Loader2 className="size-4 animate-spin" />}
          Set password
        </button>
      </form>
    </>
  )
}
