import type { ReactNode } from 'react'
import { Redirect, useLocation, useSearch } from 'wouter'
import { Loader2 } from 'lucide-react'
import { useCurrentUser } from '@/lib/auth'

/** Renders children only for signed-in users; otherwise sends them to /login. Use inside /app. */
export function RequireAuth({ children }: { children: ReactNode }) {
  const { data: user, isPending, isError, refetch } = useCurrentUser()
  const [location] = useLocation()
  const search = useSearch()

  if (isPending) {
    return (
      <div className="grid min-h-svh place-items-center">
        <Loader2 className="text-muted-foreground size-6 animate-spin" aria-label="Loading" />
      </div>
    )
  }
  if (isError) {
    return (
      <div className="grid min-h-svh place-items-center p-6 text-center">
        <div className="space-y-2">
          <p className="font-medium">Cannot reach the AMNX server</p>
          <p className="text-muted-foreground text-sm">Check that amnx-backend is running.</p>
          <button className="text-sm underline" onClick={() => refetch()}>
            Try again
          </button>
        </div>
      </div>
    )
  }
  if (!user) {
    // This guard runs inside the /app router, so `location` is relative to /app.
    // "~/" makes the redirect absolute.
    const next =
      location === '/'
        ? ''
        : `?next=${encodeURIComponent(`/app${location}${search ? `?${search}` : ''}`)}`
    return <Redirect to={`~/login${next}`} replace />
  }
  // Accounts with an admin-set password must choose their own before anything else.
  if (user.mustChangePassword && location !== '/account/password') {
    return <Redirect to="/account/password" replace />
  }
  return <>{children}</>
}
