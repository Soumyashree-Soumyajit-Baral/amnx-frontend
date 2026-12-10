import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Link, Redirect, useLocation, useSearch } from 'wouter'
import { ArrowLeft, ArrowRight, Loader2, Lock, Mail, ShieldCheck } from 'lucide-react'
import { accentGradient, accentText, Logo } from '@/components/public/brand'
import { ApiError } from '@/lib/api'
import { useCurrentUser, useLogin } from '@/lib/auth'
import { cn } from '@/lib/utils'

const schema = z.object({
  email: z.email('Enter a valid email address'),
  password: z.string().min(1, 'Enter your password'),
})
type Values = z.infer<typeof schema>

/** Only follow ?next= to paths inside this app, never to another site. */
function safeNext(raw: string | null) {
  return raw && /^\/app(?:[/?]|$)/.test(raw) ? raw : '/app'
}

const inputClass =
  'h-13 w-full rounded-xl border border-pub-border bg-white pl-12 text-[15px] text-pub-heading shadow-[0_1px_2px_rgb(15_23_42/0.04)] outline-none transition-[border-color,box-shadow] placeholder:text-pub-muted focus:border-[#E2622F]/70 focus:ring-3 focus:ring-[#E2622F]/20 aria-invalid:border-pub-danger/70'

export function LoginPage() {
  const { data: user } = useCurrentUser()
  const login = useLogin()
  const [, navigate] = useLocation()
  const next = safeNext(new URLSearchParams(useSearch()).get('next'))
  const [showPassword, setShowPassword] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({ resolver: zodResolver(schema) })

  if (user) return <Redirect to={next} replace />

  const onSubmit = handleSubmit((values) =>
    login.mutate(values, { onSuccess: () => navigate(next, { replace: true }) }),
  )

  const serverError =
    login.error instanceof ApiError
      ? login.error.message
      : login.error
        ? 'Something went wrong. Try again.'
        : null

  return (
    <div
      className="public-site relative grid min-h-svh place-items-center overflow-hidden bg-[linear-gradient(180deg,#f1f5fb,#e9eef6)] p-4 sm:p-6"
      data-theme="light"
    >
      <div className="grid w-full max-w-6xl overflow-hidden rounded-[28px] border border-white/70 bg-white shadow-[0_30px_80px_-30px_rgb(15_23_42/0.35)] lg:min-h-[600px] lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        {/* Image panel */}
        {/* The whole photo is always shown (object-contain, never cropped). On desktop the
            panel is taller than the photo, so a blurred copy fills the space around it. */}
        <div className="relative aspect-[1600/979] overflow-hidden lg:aspect-auto">
          <img
            src="/login-image.jpg"
            alt=""
            aria-hidden
            className="absolute inset-0 hidden size-full scale-110 object-cover blur-2xl lg:block"
          />
          <div className="absolute inset-0 hidden bg-white/10 lg:block" aria-hidden />
          <img
            src="/login-image.jpg"
            alt="Aircraft taking off over a cargo apron, with an inventory checklist overlay"
            className="relative size-full object-cover lg:absolute lg:inset-x-0 lg:top-1/2 lg:aspect-[1600/979] lg:h-auto lg:-translate-y-1/2 lg:[mask-image:linear-gradient(to_bottom,transparent,black_9%,black_91%,transparent)]"
          />
        </div>

        {/* Form panel */}
        <div className="flex flex-col justify-center bg-[#f7f9fc] px-6 py-10 sm:px-12 lg:px-16">
          <div className="mx-auto w-full max-w-md">
            <Logo />

            <p
              className={cn(
                'mt-10 text-xs font-semibold tracking-[0.2em] uppercase',
                accentText,
              )}
            >
              Your secure workspace
            </p>
            <h1 className="text-pub-heading mt-3 text-4xl font-bold tracking-tight">
              Welcome back
            </h1>
            <p className="text-pub-body mt-3">Use your work email and password to continue.</p>

            <form onSubmit={onSubmit} className="mt-8 space-y-5" noValidate>
              <div className="space-y-2">
                <label htmlFor="email" className="text-pub-heading block text-[15px] font-semibold">
                  Work Email <span className={accentText}>*</span>
                </label>
                <div className="relative">
                  <Mail
                    className="text-pub-muted pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2"
                    aria-hidden
                  />
                  <input
                    id="email"
                    type="email"
                    autoComplete="username"
                    autoFocus
                    placeholder="Enter your work email"
                    className={inputClass}
                    aria-invalid={errors.email ? true : undefined}
                    aria-describedby={errors.email ? 'email-error' : undefined}
                    {...register('email')}
                  />
                </div>
                {errors.email && (
                  <p id="email-error" className="text-pub-danger text-sm">
                    {errors.email.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="password"
                  className="text-pub-heading block text-[15px] font-semibold"
                >
                  Password <span className={accentText}>*</span>
                </label>
                <div className="relative">
                  <Lock
                    className="text-pub-muted pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2"
                    aria-hidden
                  />
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    className={cn(inputClass, 'pr-20')}
                    aria-invalid={errors.password ? true : undefined}
                    aria-describedby={errors.password ? 'password-error' : undefined}
                    {...register('password')}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="text-pub-heading hover:text-pub-accent absolute inset-y-0 right-0 px-5 text-sm font-semibold"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
                {errors.password && (
                  <p id="password-error" className="text-pub-danger text-sm">
                    {errors.password.message}
                  </p>
                )}
              </div>

              {serverError && (
                <p
                  role="alert"
                  className="border-pub-danger/30 bg-pub-danger/10 text-pub-danger rounded-xl border px-4 py-3 text-sm"
                >
                  {serverError}
                </p>
              )}

              <button
                type="submit"
                disabled={login.isPending}
                className={cn(
                  'group flex h-13 w-full items-center justify-between rounded-xl px-6 text-[15px] font-semibold text-white shadow-[0_12px_30px_-12px_rgb(232_102_58/0.9)] transition-[filter] hover:brightness-110 disabled:opacity-70',
                  accentGradient,
                )}
              >
                Continue
                {login.isPending ? (
                  <Loader2 className="size-5 animate-spin" />
                ) : (
                  <ArrowRight className="size-5 transition-transform group-hover:translate-x-0.5" />
                )}
              </button>
            </form>

            <div className="border-pub-border mt-8 border-t pt-6">
              <p className="text-pub-muted flex items-center justify-center gap-2 text-sm">
                <ShieldCheck className="size-4 text-emerald-600" aria-hidden />
                Protected sign-in for your AMNX workspace
              </p>
              <Link
                href="/"
                className="text-pub-body hover:text-pub-heading mt-3 flex items-center justify-center gap-1.5 text-sm"
              >
                <ArrowLeft className="size-3.5" />
                Back to the AMNX website
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
