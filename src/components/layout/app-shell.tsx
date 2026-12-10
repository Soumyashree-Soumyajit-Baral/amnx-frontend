import { useState, type ReactNode } from 'react'
import { Link, useLocation } from 'wouter'
import { Menu, Plane } from 'lucide-react'
import { ApiStatus } from '@/components/api-status'
import { UserMenu } from '@/components/layout/user-menu'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet'
import { adminNavigation, findNavItem, navigation } from '@/config/navigation'
import { useCurrentUser } from '@/lib/auth'
import { cn } from '@/lib/utils'
import { accentGradient } from '@/components/public/brand'

function Brand() {
  return (
    <Link href="/" className="flex items-center gap-2.5 px-3 py-4">
      <span
        className={cn(
          'grid size-10 place-items-center rounded-xl text-white shadow-[0_0_20px_-6px_rgb(232_102_58/0.8)]',
          accentGradient,
        )}
      >
        <Plane className="size-5" />
      </span>
      <span className="leading-tight">
        <span className="block text-base font-bold tracking-tight">AMNX</span>
        <span className="text-muted-foreground block text-xs">Aviation Material Network</span>
      </span>
    </Link>
  )
}

function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const [location] = useLocation()
  const { data: user } = useCurrentUser()
  const groups = user?.isSuperAdmin ? [...navigation, adminNavigation] : navigation

  return (
    <nav className="flex-1 space-y-5 overflow-y-auto px-2 pb-6" aria-label="Modules">
      {groups.map((group) => (
        <div key={group.label}>
          <p className="px-3 pb-1 text-[11px] font-semibold tracking-wide text-slate-800 uppercase">
            {group.label}
          </p>
          <ul className="space-y-0.5">
            {group.items.map((item) => {
              const active = item.path === '/' ? location === '/' : location.startsWith(item.path)
              const Icon = item.icon
              return (
                <li key={item.path}>
                  <Link
                    href={item.path}
                    onClick={onNavigate}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'flex items-center gap-2.5 rounded-md px-3 py-1.5 text-sm transition-colors',
                      active
                        ? 'bg-accent text-accent-foreground font-medium'
                        : 'text-muted-foreground hover:bg-accent/60 hover:text-foreground',
                    )}
                  >
                    <Icon className="size-4 shrink-0" />
                    {item.title}
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>
      ))}
    </nav>
  )
}

export function AppShell({ children }: { children: ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [location] = useLocation()
  const current = findNavItem(location)

  return (
    <div className="bg-muted/30 flex min-h-svh">
      {/* Desktop sidebar */}
      <aside className="bg-background sticky top-0 hidden h-svh w-64 shrink-0 flex-col border-r lg:flex">
        <Brand />
        <SidebarNav />
      </aside>

      {/* Mobile sidebar */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="flex w-64 flex-col p-0">
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          <Brand />
          <SidebarNav onNavigate={() => setMobileOpen(false)} />
        </SheetContent>
      </Sheet>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="bg-background/95 sticky top-0 z-10 flex h-14 items-center gap-3 border-b px-4 backdrop-blur lg:px-6">
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation"
          >
            <Menu />
          </Button>
          <h1 className="truncate text-lg font-semibold tracking-tight">{current?.title ?? 'AMNX'}</h1>
          <ApiStatus className="ml-auto hidden sm:inline-flex" />
          <UserMenu />
        </header>
        <main className="flex-1 p-4 lg:p-6">{children}</main>
      </div>
    </div>
  )
}
