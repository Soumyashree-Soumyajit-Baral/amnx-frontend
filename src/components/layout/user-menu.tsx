import { KeyRound, LogOut, ShieldCheck } from 'lucide-react'
import { useLocation } from 'wouter'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useCurrentUser, useLogout } from '@/lib/auth'

export function UserMenu() {
  const { data: user } = useCurrentUser()
  const logout = useLogout()
  const [, navigate] = useLocation()
  if (!user) return null

  const initials = user.fullName
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" className="gap-2 px-2" aria-label="Account menu">
          <span className="bg-primary text-primary-foreground grid size-7 place-items-center rounded-full text-xs font-medium">
            {initials}
          </span>
          <span className="hidden text-sm sm:inline">{user.fullName}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuLabel className="space-y-0.5">
          <p className="text-sm font-medium">{user.fullName}</p>
          <p className="text-muted-foreground truncate text-xs font-normal">{user.email}</p>
          {user.isSuperAdmin && (
            <p className="flex items-center gap-1 pt-1 text-xs font-normal text-emerald-700">
              <ShieldCheck className="size-3.5" /> Superadmin
            </p>
          )}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => navigate('/account/password')}>
          <KeyRound />
          Change password
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => logout.mutate()} disabled={logout.isPending}>
          <LogOut />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
