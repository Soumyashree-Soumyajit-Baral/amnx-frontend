import { lazy, Suspense, type ReactNode } from 'react'
import { Redirect, Route, Switch, useLocation } from 'wouter'
import { AppShell } from '@/components/layout/app-shell'
import { PublicLayout } from '@/components/public/public-layout'
import { RequireAuth } from '@/components/require-auth'
import { useCurrentUser } from '@/lib/auth'
import { findModule } from '@/modules/registry'
import type { ModuleDef } from '@/modules/types'
import { NotFoundPage } from '@/pages/not-found'
import { Skeleton } from '@/components/ui/skeleton'

// Each page loads on first visit, keeping the initial download small.
const LoginPage = lazy(() => import('@/pages/login').then((m) => ({ default: m.LoginPage })))
const SetPasswordPage = lazy(() =>
  import('@/pages/set-password').then((m) => ({ default: m.SetPasswordPage })),
)
const DashboardPage = lazy(() =>
  import('@/pages/dashboard').then((m) => ({ default: m.DashboardPage })),
)
const RecordListPage = lazy(() =>
  import('@/pages/records/record-list').then((m) => ({ default: m.RecordListPage })),
)
const RecordDetailPage = lazy(() =>
  import('@/pages/records/record-detail').then((m) => ({ default: m.RecordDetailPage })),
)
const RecordFormPage = lazy(() =>
  import('@/pages/records/record-form').then((m) => ({ default: m.RecordFormPage })),
)

const ChangePasswordPage = lazy(() =>
  import('@/pages/account/change-password').then((m) => ({ default: m.ChangePasswordPage })),
)
const UsersPage = lazy(() => import('@/pages/admin/users').then((m) => ({ default: m.UsersPage })))
const InquiriesPage = lazy(() =>
  import('@/pages/admin/inquiries').then((m) => ({ default: m.InquiriesPage })),
)

// Public website
const HomePage = lazy(() => import('@/pages/public/home').then((m) => ({ default: m.HomePage })))
const FeaturesPage = lazy(() =>
  import('@/pages/public/features').then((m) => ({ default: m.FeaturesPage })),
)
const AboutPage = lazy(() => import('@/pages/public/about').then((m) => ({ default: m.AboutPage })))
const PrivacyPage = lazy(() =>
  import('@/pages/public/privacy').then((m) => ({ default: m.PrivacyPage })),
)
const ContactPage = lazy(() =>
  import('@/pages/public/contact').then((m) => ({ default: m.ContactPage })),
)
const PublicNotFoundPage = lazy(() =>
  import('@/pages/public/not-found').then((m) => ({ default: m.PublicNotFoundPage })),
)

/**
 * The app used to live at the root (/parts, /admin/users…). Old links and bookmarks are
 * forwarded to /app; anything else is a public 404.
 */
function LegacyOrNotFound() {
  const [location] = useLocation()
  const first = location.split('/')[1] ?? ''
  if (findModule(first) || first === 'admin' || first === 'account') {
    return <Redirect to={`/app${location}${window.location.search}`} replace />
  }
  return <PublicNotFoundPage />
}

/** Superadmin-only pages show 404 to everyone else, without revealing they exist. */
function SuperAdminOnly({ children }: { children: ReactNode }) {
  const { data: user } = useCurrentUser()
  return user?.isSuperAdmin ? <>{children}</> : <NotFoundPage />
}

function PageFallback() {
  return (
    <div className="mx-auto max-w-6xl space-y-4 p-4">
      <Skeleton className="h-10 w-64" />
      <Skeleton className="h-64 w-full" />
    </div>
  )
}

/** Resolves :module to its definition, or shows 404 for an unknown module. */
function WithModule({
  moduleKey,
  children,
}: {
  moduleKey: string
  children: (m: ModuleDef) => ReactNode
}) {
  const module = findModule(moduleKey)
  return module ? <>{children(module)}</> : <NotFoundPage />
}

export default function App() {
  return (
    <Suspense fallback={<PageFallback />}>
      <Switch>
        <Route path="/login" component={LoginPage} />
        <Route path="/set-password" component={SetPasswordPage} />
        {/* The signed-in application. Paths inside are relative to /app. */}
        <Route path="/app" nest>
          <RequireAuth>
            <AppShell>
              {/* The sidebar and header stay put while pages load. */}
              <Suspense fallback={<PageFallback />}>
                <Switch>
                  <Route path="/" component={DashboardPage} />
                  {/* Fixed paths go before the /:module patterns, which would also match them. */}
                  <Route path="/account/password" component={ChangePasswordPage} />
                  <Route path="/admin/users">
                    <SuperAdminOnly>
                      <UsersPage />
                    </SuperAdminOnly>
                  </Route>
                  <Route path="/admin/inquiries">
                    <SuperAdminOnly>
                      <InquiriesPage />
                    </SuperAdminOnly>
                  </Route>
                  <Route path="/:module/new">
                    {({ module }) => (
                      <WithModule moduleKey={module}>
                        {(m) => <RecordFormPage key={m.key} module={m} />}
                      </WithModule>
                    )}
                  </Route>
                  <Route path="/:module/:id/edit">
                    {({ module, id }) => (
                      <WithModule moduleKey={module}>
                        {(m) => <RecordFormPage key={id} module={m} recordId={id} />}
                      </WithModule>
                    )}
                  </Route>
                  <Route path="/:module/:id">
                    {({ module, id }) => (
                      <WithModule moduleKey={module}>
                        {(m) => <RecordDetailPage key={id} module={m} recordId={id} />}
                      </WithModule>
                    )}
                  </Route>
                  <Route path="/:module">
                    {({ module }) => (
                      <WithModule moduleKey={module}>
                        {(m) => <RecordListPage key={m.key} module={m} />}
                      </WithModule>
                    )}
                  </Route>
                  <Route component={NotFoundPage} />
                </Switch>
              </Suspense>
            </AppShell>
          </RequireAuth>
        </Route>
        {/* Public website: the header and footer stay put while pages load. */}
        <Route>
          <PublicLayout>
            <Suspense fallback={<div className="min-h-[70vh]" aria-busy="true" />}>
              <Switch>
                <Route path="/" component={HomePage} />
                <Route path="/features" component={FeaturesPage} />
                <Route path="/about" component={AboutPage} />
                <Route path="/privacy" component={PrivacyPage} />
                <Route path="/contact" component={ContactPage} />
                <Route component={LegacyOrNotFound} />
              </Switch>
            </Suspense>
          </PublicLayout>
        </Route>
      </Switch>
    </Suspense>
  )
}
