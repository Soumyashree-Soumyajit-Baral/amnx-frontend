import { useEffect, useState, type ReactNode } from 'react'
import { Link, useLocation } from 'wouter'
import { LayoutDashboard, LogIn, Menu, X } from 'lucide-react'
import { useCurrentUser } from '@/lib/auth'
import { cn } from '@/lib/utils'
import { accentGradient, accentText, Logo, PUBLIC_THEME } from './brand'

const YEAR = new Date().getFullYear()

const links = [
  { href: '/', label: 'Home' },
  { href: '/features', label: 'Features' },
  { href: '/about', label: 'About Us' },
  { href: '/privacy', label: 'Privacy Policy' },
  { href: '/contact', label: 'Contact Us' },
]

function NavLink({ href, label, onClick }: { href: string; label: string; onClick?: () => void }) {
  const [location] = useLocation()
  const active = location === href
  return (
    <Link
      href={href}
      onClick={onClick}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'relative rounded-lg px-4 py-2 text-[15px] transition-colors',
        active ? cn('bg-pub-chip', accentText) : 'text-pub-text hover:text-pub-heading',
      )}
    >
      {label}
      {active && (
        <span
          className={cn(
            'absolute -bottom-2.5 left-1/2 hidden h-0.5 w-6 -translate-x-1/2 rounded-full md:block',
            accentGradient,
          )}
          aria-hidden
        />
      )}
    </Link>
  )
}

function AccountButton({ className }: { className?: string }) {
  const { data: user } = useCurrentUser()
  const signedIn = Boolean(user)
  return (
    <Link
      href={signedIn ? '/app' : '/login'}
      className={cn(
        'inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-[15px] font-medium text-white shadow-[0_8px_24px_-10px_rgb(232_102_58/0.9)] transition-[filter] hover:brightness-110',
        accentGradient,
        className,
      )}
    >
      {signedIn ? <LayoutDashboard className="size-4" /> : <LogIn className="size-4" />}
      {signedIn ? 'Open App' : 'Login'}
    </Link>
  )
}

/** Header and footer for the public website. Stays mounted while pages change. */
export function PublicLayout({ children }: { children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [location] = useLocation()

  // Each new page starts at the top.
  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [location])

  return (
    <div
      className="public-site bg-pub-bg text-pub-text flex min-h-svh flex-col antialiased"
      data-theme={PUBLIC_THEME}
    >
      <header className="border-pub-border bg-pub-bg/85 sticky top-0 z-40 border-b backdrop-blur-md">
        <div className="mx-auto flex h-[4.5rem] max-w-6xl items-center justify-between gap-4 px-5">
          <Logo />
          <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
            {links.map((l) => (
              <NavLink key={l.href} {...l} />
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <AccountButton className="hidden sm:inline-flex" />
            <button
              type="button"
              className="text-pub-text hover:bg-pub-chip grid size-10 place-items-center rounded-lg md:hidden"
              onClick={() => setMenuOpen((v) => !v)}
              aria-expanded={menuOpen}
              aria-controls="public-mobile-menu"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            >
              {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>
        {menuOpen && (
          <nav
            id="public-mobile-menu"
            className="border-pub-border flex flex-col gap-1 border-t px-5 py-4 md:hidden"
            aria-label="Main"
          >
            {links.map((l) => (
              <NavLink key={l.href} {...l} onClick={() => setMenuOpen(false)} />
            ))}
            <AccountButton className="mt-2 justify-center sm:hidden" />
          </nav>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-pub-border border-t">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-5 py-8 text-sm sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
            <Logo size="sm" />
            <span className="bg-pub-border hidden h-5 w-px sm:block" aria-hidden />
            <p className="text-pub-body">
              Procurement, inventory and supply chain software for aviation
            </p>
          </div>
          <p className="text-pub-muted">© {YEAR} AMNX. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}

/** Hero band with the dotted background and orange glow used on every public page. */
export function PageHero({ children }: { children: ReactNode }) {
  return (
    <section className="border-pub-border relative overflow-hidden border-b">
      <div className="public-dots absolute inset-0" aria-hidden />
      <div className="public-glow absolute inset-0" aria-hidden />
      <div className="relative mx-auto max-w-4xl px-5 py-20 text-center sm:py-24">{children}</div>
    </section>
  )
}
