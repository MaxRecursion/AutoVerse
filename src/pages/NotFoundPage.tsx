import type { ReactNode } from 'react'
import { ArrowRight } from 'lucide-react'
import { Link, useLocation } from 'react-router'
import { topicHref } from '@/components/learning/labels'
import { useDocumentTitle } from '@/components/learning/useDocumentTitle'
import { queryFromPath } from '@/features/home/homeData'
import { SearchEntry } from '@/features/search/SearchEntry'
import { labPath, sortLabs } from '@/features/home/labOverview'
import { labs } from '@/features/labs/registry'
import { getTopic } from '@/lib/content'
import type { Topic } from '@/lib/schemas'

const START_POINTS = [
  { to: '/', label: 'Home' },
  { to: '/explore', label: 'Explore the car' },
  { to: '/map', label: 'System map' },
  { to: '/learn', label: 'All lessons' },
  { to: '/labs', label: 'All labs' },
] as const

const POPULAR_LESSONS = ['how-a-car-works', 'four-stroke-cycle', 'torque-and-power', 'differential', 'brake-hydraulics', 'tyres-and-grip']

const popularLessons = POPULAR_LESSONS.map(getTopic).filter((t): t is Topic => !!t)

/** Any unmatched route: what went wrong, a pre-filled search, and popular ways back in. */
export default function NotFoundPage() {
  useDocumentTitle('Page not found')
  const { pathname } = useLocation()
  const query = queryFromPath(pathname)

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:py-16">
      <h1 className="text-3xl font-semibold text-paper sm:text-4xl">Page not found</h1>
      <p className="mt-3 max-w-2xl leading-relaxed text-steel-300">The link may be mistyped, or the page may have moved.</p>

      <SearchEntry
        className="mt-6 max-w-2xl"
        query={query || undefined}
        placeholder={query ? `Search for “${query}”` : 'Search lessons, labs and parts…'}
      />

      <div className="mt-12 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
        <LinkGroup title="Start points">
          {START_POINTS.map((p) => (
            <NavItem key={p.to} to={p.to} label={p.label} />
          ))}
        </LinkGroup>
        {popularLessons.length > 0 && (
          <LinkGroup title="Popular lessons">
            {popularLessons.map((t) => (
              <NavItem key={t.id} to={topicHref(t)} label={t.title} />
            ))}
          </LinkGroup>
        )}
        {labs.length > 0 && (
          <LinkGroup title="3D labs">
            {sortLabs(labs).map((l) => (
              <NavItem key={l.id} to={labPath(l)} label={l.title} />
            ))}
          </LinkGroup>
        )}
      </div>
    </div>
  )
}

function LinkGroup({ title, children }: { title: string; children: ReactNode }) {
  const id = `nf-${title.toLowerCase().replace(/\s+/g, '-')}`
  return (
    <nav aria-labelledby={id}>
      <h2 id={id} className="mb-1 text-base font-semibold text-paper">
        {title}
      </h2>
      <ul className="-mx-2 flex flex-col">{children}</ul>
    </nav>
  )
}

function NavItem({ to, label }: { to: string; label: string }) {
  return (
    <li>
      <Link to={to} className="group flex min-h-11 pointer-coarse:min-h-12 items-center justify-between gap-3 rounded-md px-2 py-2 text-sm text-steel-300 transition-colors hover:bg-tint/[0.05] hover:text-paper">
        {label}
        <ArrowRight aria-hidden className="size-3.5 shrink-0 text-steel-400 transition-colors group-hover:text-cyan" />
      </Link>
    </li>
  )
}
