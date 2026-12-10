import { Link } from 'wouter'
import { accentGradient, accentText } from '@/components/public/brand'
import { PageHero } from '@/components/public/public-layout'
import { cn } from '@/lib/utils'

export function PublicNotFoundPage() {
  return (
    <>
      <PageHero>
        <p className={cn('text-sm font-semibold tracking-[0.18em] uppercase', accentText)}>404</p>
        <h1 className="text-pub-heading mt-4 text-4xl font-bold tracking-tight">Page not found</h1>
        <p className="text-pub-body mt-4">This address doesn’t match any page on the AMNX site.</p>
        <Link
          href="/"
          className={cn(
            'mt-8 inline-flex rounded-lg px-6 py-3 font-medium text-white hover:brightness-110',
            accentGradient,
          )}
        >
          Back to home
        </Link>
      </PageHero>
    </>
  )
}
