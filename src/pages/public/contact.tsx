import { useState, type ComponentProps } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation } from '@tanstack/react-query'
import { useSearch } from 'wouter'
import {
  Building2,
  CheckCircle2,
  Headset,
  Loader2,
  Mail,
  MessageSquare,
  MessagesSquare,
  Phone,
  Send,
  User,
  Users,
  type LucideIcon,
} from 'lucide-react'
import { accentGradient, accentText, Eyebrow } from '@/components/public/brand'
import { PageHero } from '@/components/public/public-layout'
import { Reveal } from '@/components/public/reveal'
import { api, ApiError } from '@/lib/api'
import { cn } from '@/lib/utils'

type Topic = 'DEMO' | 'SALES' | 'SUPPORT'

const topics: { value: Topic; icon: LucideIcon; title: string; text: string }[] = [
  {
    value: 'DEMO',
    icon: MessagesSquare,
    title: 'Request a Demo',
    text: 'See AMNX in action with your own parts, stores and suppliers.',
  },
  {
    value: 'SALES',
    icon: Users,
    title: 'Sales & Pricing',
    text: 'Talk to us about modules, user capacity and subscription plans.',
  },
  {
    value: 'SUPPORT',
    icon: Headset,
    title: 'Support',
    text: 'Already a customer? Reach our support team for help.',
  },
]

const schema = z.object({
  name: z.string().trim().min(1, 'Please enter your name').max(120),
  company: z.string().trim().min(1, 'Please enter your company').max(160),
  email: z.email('Please enter a valid email address'),
  phone: z
    .string()
    .trim()
    .max(40, 'Phone number is too long')
    .regex(/^[+\d\s().-]*$/, 'Please enter a valid phone number'),
  message: z
    .string()
    .trim()
    .min(10, 'Please write at least 10 characters')
    .max(5000, 'Message is too long'),
  website: z.string().optional(),
})
type Values = z.infer<typeof schema>

const inputClass =
  'w-full rounded-lg border border-pub-border bg-pub-input px-4 text-[15px] text-pub-heading placeholder:text-pub-muted outline-none transition-[border-color,box-shadow] focus:border-[#E2622F]/70 focus:ring-3 focus:ring-[#E2622F]/20 aria-invalid:border-pub-danger/70'

function Field({
  id,
  label,
  icon: Icon,
  required,
  error,
  children,
}: {
  id: string
  label: string
  icon: LucideIcon
  required?: boolean
  error?: string
  children: React.ReactNode
}) {
  return (
    <div className="space-y-2">
      <label
        htmlFor={id}
        className="text-pub-heading flex items-center gap-2 text-[15px] font-medium"
      >
        <Icon className={cn('size-4', accentText)} aria-hidden />
        {label}
        {required ? (
          <span className={accentText} aria-hidden>
            *
          </span>
        ) : (
          <span className="text-pub-muted text-xs font-normal">(Optional)</span>
        )}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="text-pub-danger text-sm">
          {error}
        </p>
      )}
    </div>
  )
}

function topicFromUrl(search: string): Topic {
  const value = new URLSearchParams(search).get('topic')
  return value === 'SALES' || value === 'SUPPORT' ? value : 'DEMO'
}

export function ContactPage() {
  const search = useSearch()
  const [topic, setTopic] = useState<Topic>(() => topicFromUrl(search))
  const [sentTo, setSentTo] = useState<string | null>(null)

  const send = useMutation({
    mutationFn: (body: Omit<Values, 'phone'> & { phone?: string; topic: Topic }) =>
      api.post<{ ok: true }>('/api/v1/public/contact', body),
  })

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', company: '', email: '', phone: '', message: '', website: '' },
  })

  const onSubmit = handleSubmit((values) =>
    send.mutate(
      { ...values, phone: values.phone || undefined, topic },
      {
        onSuccess: () => {
          setSentTo(values.email)
          reset()
        },
      },
    ),
  )

  const a11y = (name: keyof Values): Partial<ComponentProps<'input'>> => ({
    id: `contact-${name}`,
    'aria-invalid': errors[name] ? true : undefined,
    'aria-describedby': errors[name] ? `contact-${name}-error` : undefined,
  })

  return (
    <>
      <PageHero>
        <Reveal>
          <Eyebrow>Contact Us</Eyebrow>
          <h1 className="text-pub-heading mt-6 text-4xl font-bold tracking-tight sm:text-6xl">
            Let’s Talk About Your <span className={accentText}>Supply Chain</span>
          </h1>
          <p className="text-pub-body mx-auto mt-6 max-w-2xl text-lg leading-relaxed">
            Whether you’re evaluating AMNX, ready to get started, or already a customer — we’re here
            to help.
          </p>
        </Reveal>
      </PageHero>

      <section className="mx-auto grid max-w-6xl gap-8 px-5 py-20 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="flex flex-col gap-5" role="radiogroup" aria-label="What can we help with?">
          {topics.map((t) => {
            const selected = topic === t.value
            return (
              <button
                key={t.value}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => setTopic(t.value)}
                className={cn(
                  // flex-1: the three cards share the column height, so both columns end level.
                  'bg-pub-surface flex w-full flex-1 flex-col items-start justify-center rounded-2xl border p-7 text-left transition-colors',
                  selected
                    ? 'border-[#E2622F]/60 shadow-[0_0_0_1px_rgb(226_98_47/0.25)]'
                    : 'border-pub-border hover:border-pub-border-strong',
                )}
              >
                <span
                  className={cn(
                    'grid size-12 place-items-center rounded-xl border',
                    selected
                      ? 'border-[#E2622F]/40 bg-[#E2622F]/20'
                      : 'border-[#E2622F]/25 bg-[#E2622F]/10',
                  )}
                >
                  <t.icon className={cn('size-5', accentText)} />
                </span>
                <span className="text-pub-heading mt-5 block font-semibold">{t.title}</span>
                <span className="text-pub-body mt-2 block leading-relaxed">{t.text}</span>
              </button>
            )
          })}
        </div>

        <div className="border-pub-border bg-pub-surface rounded-2xl border p-7 sm:p-10">
          {sentTo ? (
            <div
              className="flex h-full flex-col items-center justify-center py-12 text-center"
              role="status"
            >
              <CheckCircle2 className={cn('size-12', accentText)} />
              <h2 className="text-pub-heading mt-5 text-2xl font-semibold">Message sent</h2>
              <p className="text-pub-body mt-3 max-w-sm">
                Thank you. We will reply to <span className="text-pub-heading">{sentTo}</span> as
                soon as we can.
              </p>
              <button
                type="button"
                onClick={() => setSentTo(null)}
                className={cn('mt-8 text-sm font-medium hover:underline', accentText)}
              >
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={onSubmit} className="space-y-6" noValidate>
              <p className="text-pub-body text-sm">
                Topic:{' '}
                <span className="text-pub-heading">
                  {topics.find((t) => t.value === topic)?.title}
                </span>
              </p>

              <Field
                id="contact-name"
                label="Name"
                icon={User}
                required
                error={errors.name?.message}
              >
                <input
                  {...a11y('name')}
                  {...register('name')}
                  autoComplete="name"
                  placeholder="Your full name"
                  className={cn(inputClass, 'h-12')}
                />
              </Field>
              <Field
                id="contact-company"
                label="Company"
                icon={Building2}
                required
                error={errors.company?.message}
              >
                <input
                  {...a11y('company')}
                  {...register('company')}
                  autoComplete="organization"
                  placeholder="Your company name"
                  className={cn(inputClass, 'h-12')}
                />
              </Field>
              <Field
                id="contact-email"
                label="Email"
                icon={Mail}
                required
                error={errors.email?.message}
              >
                <input
                  {...a11y('email')}
                  {...register('email')}
                  type="email"
                  autoComplete="email"
                  placeholder="your@email.com"
                  className={cn(inputClass, 'h-12')}
                />
              </Field>
              <Field id="contact-phone" label="Phone" icon={Phone} error={errors.phone?.message}>
                <input
                  {...a11y('phone')}
                  {...register('phone')}
                  type="tel"
                  autoComplete="tel"
                  placeholder="+91 98765 43210"
                  className={cn(inputClass, 'h-12')}
                />
              </Field>
              <Field
                id="contact-message"
                label="Message"
                icon={MessageSquare}
                required
                error={errors.message?.message}
              >
                <textarea
                  id="contact-message"
                  aria-invalid={errors.message ? true : undefined}
                  aria-describedby={errors.message ? 'contact-message-error' : undefined}
                  {...register('message')}
                  rows={5}
                  placeholder="Tell us about your fleet, stores and what you'd like to achieve…"
                  className={cn(inputClass, 'resize-y py-3')}
                />
              </Field>

              {/* Honeypot: hidden from people and screen readers; bots fill it in. */}
              <div className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden>
                <label htmlFor="contact-website">Website</label>
                <input
                  id="contact-website"
                  tabIndex={-1}
                  autoComplete="off"
                  {...register('website')}
                />
              </div>

              {send.error && (
                <p
                  role="alert"
                  className="border-pub-danger/30 bg-pub-danger/10 text-pub-danger rounded-lg border px-4 py-3 text-sm"
                >
                  {send.error instanceof ApiError
                    ? send.error.message
                    : 'Could not send your message. Please try again.'}
                </p>
              )}

              <button
                type="submit"
                disabled={send.isPending}
                className={cn(
                  'flex h-12 w-full items-center justify-center gap-2 rounded-lg font-medium text-white shadow-[0_10px_30px_-12px_rgb(232_102_58/0.9)] transition-[filter] hover:brightness-110 disabled:opacity-70',
                  accentGradient,
                )}
              >
                {send.isPending ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Send className="size-4" />
                )}
                Send Message
              </button>
            </form>
          )}
        </div>
      </section>
    </>
  )
}
