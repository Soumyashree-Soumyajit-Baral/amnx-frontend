import { useId, useState, type ReactNode } from 'react'
import { Link, useLocation } from 'wouter'
import { ChevronDown, Menu, PanelLeftClose, PanelLeftOpen, Plane } from 'lucide-react'
import { ApiStatus } from '@/components/api-status'
import { UserMenu } from '@/components/layout/user-menu'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { adminNavigation, findNavItem, navigation } from '@/config/navigation'
import { useCurrentUser } from '@/lib/auth'
import { cn } from '@/lib/utils'
import { accentGradient } from '@/components/public/brand'

/** useState that is remembered in this browser. */
function useStoredState<T>(key: string, fallback: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key)
      return raw === null ? fallback : (JSON.parse(raw) as T)
    } catch {
      return fallback // storage blocked or unreadable
    }
  })
  const store = (next: T) => {
    setValue(next)
    try {
      localStorage.setItem(key, JSON.stringify(next))
    } catch {
      // Still works for this visit; it just won't be remembered.
    }
  }
  return [value, store] as const
}

function Brand({ collapsed = false }: { collapsed?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5 px-3 py-4">
      <span
        className={cn(
          'grid size-10 shrink-0 place-items-center rounded-xl text-white shadow-[0_0_20px_-6px_rgb(232_102_58/0.8)]',
          accentGradient,
        )}
      >
        <Plane className="size-5" />
      </span>
      <span className={cn('leading-tight whitespace-nowrap', collapsed && 'sr-only')}>
        <span className="block text-base font-bold tracking-tight">AMNX</span>
        <span className="text-muted-foreground block text-xs">Aviation Material Network</span>
      </span>
    </Link>
  )
}

const isActive = (path: string, location: string) =>
  location === path || (path !== '/' && location.startsWith(`${path}/`))

function SidebarNav({
  collapsed = false,
  closedGroups,
  onToggleGroup,
  onNavigate,
}: {
  /** Icon-only strip. Every module stays visible, as there are no headings to open. */
  collapsed?: boolean
  closedGroups: string[]
  onToggleGroup: (label: string) => void
  onNavigate?: () => void
}) {
  const [location] = useLocation()
  const { data: user } = useCurrentUser()
  const idPrefix = useId()
  const groups = user?.isSuperAdmin ? [...navigation, adminNavigation] : navigation

  return (
    <nav
      className={cn(
        'flex-1 overflow-x-hidden overflow-y-auto px-2 pb-6',
        collapsed ? '[scrollbar-width:none] space-y-2' : 'space-y-3',
      )}
      aria-label="Modules"
    >
      {groups.map((group, i) => {
        const open = collapsed || !closedGroups.includes(group.label)
        const hasActive = group.items.some((item) => isActive(item.path, location))
        const listId = `${idPrefix}-${i}`
        return (
          <div key={group.label} className={cn(collapsed && i > 0 && 'border-t pt-2')}>
            {!collapsed && (
              <button
                type="button"
                onClick={() => onToggleGroup(group.label)}
                aria-expanded={open}
                aria-controls={listId}
                className={cn(
                  'hover:bg-accent/60 focus-visible:ring-ring mb-0.5 flex w-full items-center justify-between gap-2 rounded-md px-3 py-1 text-left text-[11px] font-semibold tracking-wide uppercase outline-none focus-visible:ring-2 focus-visible:ring-inset',
                  // A closed group still shows that the current page is inside it.
                  !open && hasActive ? 'text-accent-foreground' : 'text-slate-800',
                )}
              >
                {group.label}
                <ChevronDown
                  className={cn(
                    'text-muted-foreground size-3.5 shrink-0 transition-transform duration-200 motion-reduce:transition-none',
                    !open && '-rotate-90',
                  )}
                  aria-hidden
                />
              </button>
            )}
            <div
              id={listId}
              inert={!open}
              className={cn(
                'grid transition-[grid-template-rows] duration-200 motion-reduce:transition-none',
                open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
              )}
            >
              <ul className="min-h-0 space-y-0.5 overflow-hidden" aria-label={group.label}>
                {group.items.map((item) => {
                  const active = isActive(item.path, location)
                  const Icon = item.icon
                  return (
                    <li key={item.path}>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Link
                            href={item.path}
                            onClick={onNavigate}
                            aria-current={active ? 'page' : undefined}
                            className={cn(
                              'focus-visible:ring-ring flex items-center gap-2.5 rounded-md px-3 text-sm whitespace-nowrap transition-colors outline-none focus-visible:ring-2 focus-visible:ring-inset',
                              collapsed ? 'justify-center py-2.5' : 'py-1.5',
                              active
                                ? 'bg-accent text-accent-foreground font-medium'
                                : 'text-muted-foreground hover:bg-accent/60 hover:text-foreground',
                            )}
                          >
                            <Icon className="size-4 shrink-0" />
                            <span className={cn(collapsed && 'sr-only')}>{item.title}</span>
                          </Link>
                        </TooltipTrigger>
                        {collapsed && (
                          <TooltipContent side="right" sideOffset={6}>
                            {item.title}
                          </TooltipContent>
                        )}
                      </Tooltip>
                    </li>
                  )
                })}
              </ul>
            </div>
          </div>
        )
      })}
    </nav>
  )
}

export function AppShell({ children }: { children: ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [collapsed, setCollapsed] = useStoredState('amnx.sidebar-collapsed', false)
  const [closedGroups, setClosedGroups] = useStoredState<string[]>('amnx.sidebar-closed-groups', [])
  const toggleGroup = (label: string) =>
    setClosedGroups(
      closedGroups.includes(label)
        ? closedGroups.filter((g) => g !== label)
        : [...closedGroups, label],
    )
  const [location] = useLocation()
  const current = findNavItem(location)

  return (
    <div className="bg-muted/30 flex min-h-svh">
      {/* Desktop sidebar */}
      <aside
        id="app-sidebar"
        className={cn(
          'bg-background sticky top-0 hidden h-svh shrink-0 flex-col overflow-hidden border-r transition-[width] duration-200 motion-reduce:transition-none lg:flex',
          collapsed ? 'w-16' : 'w-64',
        )}
      >
        <Brand collapsed={collapsed} />
        <SidebarNav collapsed={collapsed} closedGroups={closedGroups} onToggleGroup={toggleGroup} />
      </aside>

      {/* Mobile sidebar */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="flex w-64 flex-col p-0">
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          <Brand />
          <SidebarNav
            closedGroups={closedGroups}
            onToggleGroup={toggleGroup}
            onNavigate={() => setMobileOpen(false)}
          />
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
          <Button
            variant="ghost"
            size="icon"
            className="text-muted-foreground -ml-2 hidden lg:inline-flex"
            onClick={() => setCollapsed(!collapsed)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-expanded={!collapsed}
            aria-controls="app-sidebar"
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <PanelLeftOpen /> : <PanelLeftClose />}
          </Button>
          <h1 className="truncate text-lg font-semibold tracking-tight">
            {current?.title ?? 'AMNX'}
          </h1>
          <ApiStatus className="ml-auto hidden sm:inline-flex" />
          <UserMenu />
        </header>
        <main className="flex-1 p-4 lg:p-6">{children}</main>
      </div>
    </div>
  )
}
