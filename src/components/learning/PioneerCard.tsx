import { ChevronDown, ExternalLink } from 'lucide-react'
import { Link } from 'react-router'
import { getCategory, getTopic } from '@/lib/content'
import type { Pioneer, Topic } from '@/lib/schemas'
import { cn } from '@/lib/utils'
import { topicHref } from './labels'

interface PioneerCardProps {
  pioneer: Pioneer
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Lesson being read; omitted from the "Appears in" links. */
  currentTopicId?: string
  /** Name the system beside the year — useful where cards from many systems mix. */
  showSystem?: boolean
}

/**
 * One engineer's story: the year and headline are always visible; the
 * retelling, caveats and sources open on demand. Every card shows where its
 * facts came from and says so when credit is disputed.
 */
export function PioneerCard({ pioneer: p, open, onOpenChange, currentTopicId, showSystem = false }: PioneerCardProps) {
  const system = getCategory(p.categoryId)
  const lessons = p.topicIds.map(getTopic).filter((t): t is Topic => !!t && t.id !== currentTopicId)
  const bodyId = `pioneer-${p.id}-body`
  return (
    <article id={`pioneer-${p.id}`} className="panel scroll-mt-20 p-4 sm:scroll-mt-44 sm:p-5" aria-labelledby={`pioneer-${p.id}-name`}>
      <div className="flex items-baseline justify-between gap-3 text-xs text-steel-400">
        <span className="tabular-nums">{p.year}</span>
        {showSystem && system && <span>{system.title}</span>}
      </div>
      <h3 id={`pioneer-${p.id}-name`} className="mt-1 text-lg font-semibold leading-snug text-paper">
        {p.name}
      </h3>
      <p className="text-xs text-steel-400">{p.role}</p>
      <p className="mt-2 text-[15px] leading-snug text-steel-300">{p.headline}</p>

      <button
        type="button"
        aria-expanded={open}
        aria-controls={bodyId}
        onClick={() => onOpenChange(!open)}
        className="relative hit-area mt-2 inline-flex min-h-10 items-center gap-1.5 rounded-md text-sm font-medium text-cyan hover:underline"
      >
        {open ? 'Hide the story' : 'Read the story'}
        <ChevronDown aria-hidden className={cn('size-4 transition-transform', open && 'rotate-180')} />
      </button>

      {/* Always rendered (hidden until opened) so the story is part of the page for search engines and AI crawlers. */}
      <div id={bodyId} hidden={!open}>
        <div className="mt-2 flex flex-col gap-3">
          <p className="text-[15px] leading-relaxed text-steel-300">{p.story}</p>
          {p.caution && (
            <p className="text-sm leading-relaxed text-steel-300">
              <span className="font-medium text-paper">Worth knowing: </span>
              {p.caution}
            </p>
          )}
          {lessons.length > 0 && (
            <div>
              <p className="label">Lessons</p>
              <ul className="mt-1 flex flex-wrap gap-x-4">
                {lessons.map((t) => (
                  <li key={t.id}>
                    <Link to={topicHref(t)} className="relative hit-area inline-flex min-h-9 items-center text-sm text-cyan underline-offset-4 hover:underline">
                      {t.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div>
            <p className="label">Sources</p>
            <ul className="mt-1 flex flex-col">
              {p.sources.map((s) => (
                <li key={s.url}>
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noreferrer"
                    className="relative hit-area inline-flex min-h-9 items-center gap-1.5 text-sm text-cyan underline-offset-4 hover:underline"
                  >
                    {s.publisher ? `${s.publisher}: ` : ''}
                    {s.title}
                    <ExternalLink aria-hidden className="size-3.5" />
                    <span className="sr-only"> (opens in a new tab{s.accessed ? `; read ${s.accessed}` : ''})</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </article>
  )
}
