import { Inbox, LayoutDashboard, UserCog, type LucideIcon } from 'lucide-react'
import { moduleGroups, modules } from '@/modules/registry'

export type NavItem = { title: string; path: string; icon: LucideIcon }
export type NavGroup = { label: string; items: NavItem[] }

/** Sidebar: the dashboard, then every module grouped as in the functional blueprint. */
export const navigation: NavGroup[] = [
  { label: 'Overview', items: [{ title: 'Dashboard', path: '/', icon: LayoutDashboard }] },
  ...moduleGroups.map((group) => ({
    label: group,
    items: modules
      .filter((m) => m.group === group)
      .map((m) => ({ title: m.title, path: `/${m.key}`, icon: m.icon })),
  })),
]

/** Shown only to superadmins. */
export const adminNavigation: NavGroup = {
  label: 'Administration',
  items: [
    { title: 'Users', path: '/admin/users', icon: UserCog },
    { title: 'Inquiries', path: '/admin/inquiries', icon: Inbox },
  ],
}

const allItems = [...navigation, adminNavigation].flatMap((g) => g.items)

/** The nav item for a location, matching on its first path segment (/parts/123 -> Parts). */
export function findNavItem(location: string) {
  if (location === '/') return allItems[0]
  const exact = allItems.find((item) => item.path === location)
  if (exact) return exact
  const first = `/${location.split('/')[1] ?? ''}`
  return allItems.find((item) => item.path === first)
}
