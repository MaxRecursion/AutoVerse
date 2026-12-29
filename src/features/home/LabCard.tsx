import { ViewTransition } from 'react'
import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import { topicHref } from '@/components/learning/labels'
import { Button } from '@/components/ui/button'
import type { LabDefinition } from '@/features/labs/types'
import { cn } from '@/lib/utils'
import { LabGlyph } from './LabGlyph'
import { LAB_STATUS_LABEL, labPath, labTitleTransition, type LabOverview } from './labOverview'

/** Marks a lab that is not finished. A complete lab is the norm, so it gets no badge. */
export function LabStatus({ status, className }: { status: LabDefinition['status']; className?: string }) {
  if (status === 'complete') return null
  return (
    <span className={cn('inline-flex items-center rounded-full border border-amber/40 px-2 py-0.5 text-xs text-amber', className)}>
      <span className="sr-only">Status: </span>
      {LAB_STATUS_LABEL[status]}
    </span>
  )
}

/** Compact lab card (homepage). The whole card is one link to the lab. */
export function LabCard({ overview, headingLevel: Heading = 'h3' }: { overview: LabOverview; headingLevel?: 'h2' | 'h3' }) {
  const { lab } = overview
  return (
    <article className="group panel relative flex h-full flex-col overflow-hidden transition-colors hover:border-cyan/40 hover:bg-graphite-850">
      <div className="relative h-32 border-b border-line/[0.06] bg-graphite-950 bg-blueprint">
        <LabGlyph labId={lab.id} className="absolute inset-0 m-auto h-[70%] w-auto" />
        <LabStatus status={lab.status} className="absolute right-3 top-3" />
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-4">
        <ViewTransition name={labTitleTransition(lab.id)}>
          <Heading className="flex items-start justify-between gap-2 text-base font-semibold leading-snug text-paper transition-colors group-hover:text-cyan">
            <Link
              to={labPath(lab)}
              className="outline-none after:absolute after:inset-0 after:rounded-xl after:content-[''] focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-cyan"
            >
              {lab.title}
            </Link>
            <ArrowRight aria-hidden className="mt-0.5 size-4 shrink-0 text-steel-400 group-hover:text-cyan" />
          </Heading>
        </ViewTransition>
        <p className="text-sm leading-relaxed text-steel-400">{lab.summary}</p>
      </div>
    </article>
  )
}

const PART_PREVIEW = 6

/** Detailed lab card (labs index): what the lab shows, its parts, and the lessons that go with it. */
export function LabIndexCard({ overview }: { overview: LabOverview }) {
  const { lab, lesson, parts, lessons } = overview
  const titleId = `lab-${lab.id}-title`
  const more = parts.length - PART_PREVIEW
  const allLessons = lesson ? [lesson, ...lessons] : lessons
  const partNames = parts.slice(0, PART_PREVIEW).map((p) => p.name)
  return (
    <article aria-labelledby={titleId} className="panel flex h-full flex-col overflow-hidden sm:flex-row">
      <div className="relative h-28 shrink-0 border-b border-line/[0.06] bg-graphite-950 bg-blueprint sm:h-auto sm:w-40 sm:border-b-0 sm:border-r">
        <LabGlyph labId={lab.id} className="absolute inset-0 m-auto h-[72%] w-auto sm:h-auto sm:w-[78%]" />
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-3 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <ViewTransition name={labTitleTransition(lab.id)}>
            <h2 id={titleId} className="text-lg font-semibold leading-snug text-paper">
              {lab.title}
            </h2>
          </ViewTransition>
          <LabStatus status={lab.status} />
        </div>
        <p className="text-sm leading-relaxed text-steel-300">{lab.summary}</p>
        {parts.length > 0 && (
          <p className="text-sm leading-relaxed text-steel-400">
            <span className="text-steel-300">Parts:</span> {partNames.join(', ')}
            {more > 0 && ` and ${more} more`}
          </p>
        )}
        {allLessons.length > 0 && (
          <p className="text-sm leading-relaxed text-steel-400">
            <span className="text-steel-300">Lessons:</span>{' '}
            {allLessons.map((t, i) => (
              <span key={t.id}>
                {i > 0 && ', '}
                <Link to={topicHref(t)} className="text-steel-300 underline decoration-line/20 underline-offset-4 hover:text-cyan hover:decoration-current">
                  {t.title}
                </Link>
              </span>
            ))}
          </p>
        )}
        <Button asChild variant="outline" className="mt-auto h-10 self-start">
          <Link to={labPath(lab)}>
            Open {lab.shortTitle.toLowerCase()} lab
            <ArrowRight aria-hidden />
          </Link>
        </Button>
      </div>
    </article>
  )
}
