import { useId, useState } from 'react'
import { ArrowLeft, ArrowRight, Box, ChevronDown, ExternalLink } from 'lucide-react'
import { Link, useParams } from 'react-router'
import { Breadcrumbs } from '@/components/layout/Breadcrumbs'
import { CategoryIcon } from '@/components/learning/CategoryIcon'
import { SystemLadder } from '@/components/learning/SystemLadder'
import { topicHref } from '@/components/learning/labels'
import { useDocumentTitle } from '@/components/learning/useDocumentTitle'
import { Button } from '@/components/ui/button'
import { buildLadder } from '@/features/progress/curriculum'
import { lessonStatus } from '@/features/progress/status'
import { labs } from '@/features/labs/registry'
import { categories, getCategoryBySlug, getPioneersForCategory, getTopicsInCategory, sourceArticles } from '@/lib/content'
import type { Category, SourceArticle } from '@/lib/schemas'
import { useProgress } from '@/stores/progress'

/** Only links whose page was actually retrieved (metadata recorded) are offered as further reading. */
const LINKABLE: ReadonlySet<SourceArticle['importStatus']> = new Set(['metadata-only', 'imported'])

const hostOf = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return ''
  }
}

/** /learn/:categorySlug — lessons, related lab and further reading for one category. */
export default function CategoryPage() {
  const { categorySlug = '' } = useParams()
  const completed = useProgress((s) => s.completed)
  const lessonSignals = useProgress((s) => s.lessons)
  const category = getCategoryBySlug(categorySlug)
  useDocumentTitle(category ? category.title : 'System not found')

  if (!category) return <CategoryNotFound slug={categorySlug} />

  const list = getTopicsInCategory(category.id)
  const rungs = buildLadder(list, completed)
  const ordered = rungs.flatMap((r) => r.topics)
  const next = ordered.find((t) => !completed[t.id])
  const doneCount = ordered.filter((t) => completed[t.id]).length
  const started = ordered.some((t) => lessonStatus(t.id, completed, lessonSignals) !== 'todo')
  const people = getPioneersForCategory(category.id)
  const relatedLabs = category.systemId ? labs.filter((l) => l.systemId === category.systemId).sort((a, b) => a.order - b.order) : []
  const reading = sourceArticles
    .filter((a) => a.mappedCategoryId === category.id && LINKABLE.has(a.importStatus))
    .sort((a, b) => a.title.localeCompare(b.title))
  const index = categories.findIndex((c) => c.id === category.id)
  const prev: Category | undefined = categories[index - 1]
  const nextCategory: Category | undefined = categories[index + 1]

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-5 sm:px-6 lg:py-6">
      <Breadcrumbs items={[{ label: 'Learn', to: '/learn' }, { label: category.title }]} />
      <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold text-paper sm:text-3xl">{category.title}</h1>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-steel-300">{category.summary}</p>
        </div>
        {list.length > 0 && (
          <div className="flex min-w-0 shrink-0 flex-col gap-2 sm:flex-row sm:items-center sm:gap-5 lg:max-w-md">
            <p className="shrink-0 text-sm tabular-nums text-steel-300">
              {doneCount} of {list.length} lessons complete
            </p>
            {next ? (
              <Button asChild className="h-auto min-h-10 justify-between whitespace-normal px-4 py-2 text-left">
                <Link to={topicHref(next)}>
                  {started ? 'Continue' : 'Start here'}: {next.title} <ArrowRight aria-hidden />
                </Link>
              </Button>
            ) : (
              <Button asChild variant="outline" className="h-10 px-4">
                <Link to="/progress">My progress</Link>
              </Button>
            )}
          </div>
        )}
      </header>

      <div className="mt-6 grid grid-cols-1 items-start gap-x-8 gap-y-10 lg:grid-cols-12" data-testid="category-workspace">
        <div className="min-w-0 lg:col-span-8">
          {list.length ? (
            <SystemLadder rungs={rungs} nextId={next?.id} />
          ) : (
            <div className="panel p-6">
              <p className="text-paper">Lessons for this system are still being written.</p>
              <Button asChild variant="outline" className="mt-4 h-10">
                <Link to="/learn">Browse all lessons</Link>
              </Button>
            </div>
          )}
        </div>

        <aside className="grid min-w-0 grid-cols-1 items-start gap-8 sm:grid-cols-2 lg:col-span-4 lg:grid-cols-1" aria-label={`More about ${category.title}`}>
          {relatedLabs.length > 0 && (
            <section aria-labelledby="lab-heading" className="min-w-0">
              <h2 id="lab-heading" className="mb-2 text-base font-semibold text-paper">
                3D {relatedLabs.length === 1 ? 'lab' : 'labs'}
              </h2>
              <ul className="flex flex-col gap-2">
                {relatedLabs.map((lab) => (
                  <li key={lab.id}>
                    <Link to={`/labs/${lab.id}`} className="group panel flex min-w-0 items-start gap-3 p-3 transition-colors hover:border-cyan/40 hover:bg-graphite-850">
                      <Box aria-hidden className="mt-0.5 size-4 shrink-0 text-steel-400 group-hover:text-cyan" />
                      <span className="min-w-0">
                        <span className="block text-sm font-medium text-paper group-hover:text-cyan">{lab.title}</span>
                        <span className="mt-0.5 block text-sm leading-relaxed text-steel-400">{lab.summary}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {people.length > 0 && (
            <section aria-labelledby="people-heading" className="min-w-0">
              <h2 id="people-heading" className="mb-1 text-base font-semibold text-paper">
                Pioneers
              </h2>
              <ul className="divide-y divide-line/[0.06]">
                {people.slice(0, 4).map((p) => (
                  <li key={p.id}>
                    <Link
                      to={`/pioneers?focus=${p.id}`}
                      className="group -mx-2 grid min-h-11 grid-cols-[3rem_minmax(0,1fr)] items-baseline gap-x-2 rounded-md px-2 py-2 transition-colors hover:bg-tint/[0.05]"
                    >
                      <span className="text-xs tabular-nums text-steel-400">{p.year}</span>
                      <span className="min-w-0">
                        <span className="block text-sm font-medium text-paper group-hover:text-cyan">{p.name}</span>
                        <span className="mt-0.5 block text-xs leading-snug text-steel-400">{p.headline}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
              {people.length > 4 && (
                <Link to={`/pioneers?system=${category.id}`} className="relative hit-area mt-1 inline-flex min-h-10 items-center text-sm text-cyan underline-offset-4 hover:underline">
                  All {people.length} for this system
                </Link>
              )}
            </section>
          )}

          {reading.length > 0 && (
            <section aria-labelledby="reading-heading" className="min-w-0 sm:col-span-2 lg:col-span-1">
              <h2 id="reading-heading" className="text-base font-semibold text-paper">
                Further reading
              </h2>
              <p className="mt-1 text-xs text-steel-400">Articles on other websites.</p>
              <FurtherReading key={category.id} articles={reading} />
            </section>
          )}
        </aside>
      </div>

      <nav aria-label="Other systems" className="mt-10 flex flex-col gap-2 border-t border-line/[0.06] pt-4 sm:flex-row sm:justify-between">
        {prev ? (
          <Link to={`/learn/${prev.slug}`} className="group flex min-h-11 pointer-coarse:min-h-12 items-center gap-2 text-sm text-steel-300 hover:text-cyan">
            <ArrowLeft aria-hidden className="size-4" />
            <span>
              <span className="label block">Previous system</span>
              {prev.title}
            </span>
          </Link>
        ) : (
          <span />
        )}
        {nextCategory && (
          <Link to={`/learn/${nextCategory.slug}`} className="group flex min-h-11 pointer-coarse:min-h-12 items-center gap-2 text-sm text-steel-300 hover:text-cyan sm:text-right">
            <span>
              <span className="label block">Next system</span>
              {nextCategory.title}
            </span>
            <ArrowRight aria-hidden className="size-4" />
          </Link>
        )}
      </nav>
    </div>
  )
}

/** Links shown before "Show all" (some systems have dozens of catalogued articles). */
const READING_PREVIEW = 4

/** Metadata-only links to articles on other sites, collapsed to a short preview when the list is long. */
function FurtherReading({ articles }: { articles: readonly SourceArticle[] }) {
  const [expanded, setExpanded] = useState(false)
  const listId = useId()
  const collapsible = articles.length > READING_PREVIEW + 2
  const shown = collapsible && !expanded ? articles.slice(0, READING_PREVIEW) : articles
  return (
    <>
      <ul id={listId} className="mt-2 flex flex-col">
        {shown.map((a) => (
          <li key={a.url} className="border-b border-line/[0.05] last:border-0">
            <a
              href={a.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex min-h-11 pointer-coarse:min-h-12 items-start gap-2 py-2.5 text-sm text-steel-300 hover:text-cyan"
            >
              <span className="min-w-0 flex-1">
                <span className="block leading-snug">{a.title}</span>
                <span className="mt-0.5 block text-xs text-steel-400">{hostOf(a.url)}</span>
              </span>
              <ExternalLink aria-hidden className="mt-0.5 size-3.5 shrink-0" />
              <span className="sr-only">(external site, opens in a new tab)</span>
            </a>
          </li>
        ))}
      </ul>
      {collapsible && (
        <Button
          variant="ghost"
          size="sm"
          className="-ml-2 mt-1 h-9 px-2 text-steel-300"
          aria-expanded={expanded}
          aria-controls={listId}
          onClick={() => setExpanded((v) => !v)}
        >
          <ChevronDown aria-hidden className={expanded ? 'rotate-180 transition-transform' : 'transition-transform'} />
          {expanded ? 'Show fewer' : `Show all ${articles.length} links`}
        </Button>
      )}
    </>
  )
}

function CategoryNotFound({ slug }: { slug: string }) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <Breadcrumbs items={[{ label: 'Learn', to: '/learn' }, { label: 'Not found' }]} />
      <h1 className="text-3xl font-semibold text-paper">No system called “{slug}”</h1>
      <p className="mt-3 text-steel-300">It may have been renamed. These are the systems with lessons:</p>
      <ul className="mt-6 grid gap-2 sm:grid-cols-2">
        {categories.map((c) => (
          <li key={c.id}>
            <Link to={`/learn/${c.slug}`} className="flex min-h-11 pointer-coarse:min-h-12 items-center gap-3 rounded-lg border border-line/[0.06] px-3 text-sm text-paper hover:border-cyan/40">
              <CategoryIcon name={c.icon} className="text-steel-400" />
              {c.title}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
