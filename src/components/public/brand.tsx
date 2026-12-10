import { Link } from 'wouter'
import { Plane } from 'lucide-react'
import { cn } from '@/lib/utils'

/**
 * Public website theme. Change to 'dark' to switch every public page; the colours for
 * both are defined in src/index.css under .public-site.
 */
export const PUBLIC_THEME: 'light' | 'dark' = 'light'

/** Orange accent used across the public website. */
export const accentText = 'text-pub-accent'
export const accentGradient = 'bg-gradient-to-r from-[#E2622F] to-[#F29A63]'

export function Logo({ size = 'md', className }: { size?: 'sm' | 'md'; className?: string }) {
  const small = size === 'sm'
  return (
    <Link href="/" className={cn('flex items-center gap-2.5', className)} aria-label="AMNX home">
      <span
        className={cn(
          'grid place-items-center rounded-lg text-white shadow-[0_0_24px_-6px_rgb(232_102_58/0.8)]',
          accentGradient,
          small ? 'size-7' : 'size-9',
        )}
      >
        <Plane className={small ? 'size-3.5' : 'size-4.5'} />
      </span>
      <span className="leading-none">
        <span
          className={cn(
            'text-pub-heading block font-bold tracking-[0.14em]',
            small ? 'text-sm' : 'text-lg',
          )}
        >
          AMNX
        </span>
        {!small && (
          <span className="text-pub-body mt-1 block text-[9px] font-medium tracking-[0.2em] uppercase">
            Aviation Material Network
          </span>
        )}
      </span>
    </Link>
  )
}

/** Small pill label above a heading, e.g. CONTACT US. */
export function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <span
      className={cn(
        'inline-flex rounded-full border border-[#E2622F]/50 bg-[#E2622F]/[0.08] px-4 py-1.5 text-xs font-semibold tracking-[0.18em] uppercase',
        accentText,
      )}
    >
      {children}
    </span>
  )
}
