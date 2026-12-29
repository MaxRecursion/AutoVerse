import { useMemo } from 'react'
import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import { ProgressRing } from '@/components/learning/ProgressRing'
import { topicHref } from '@/components/learning/labels'
import { overallProgress } from '@/features/progress/curriculum'
import { useCourseNextUp } from '@/features/course-navigation/useCourseNextUp'
import { topics } from '@/lib/content'
import { useProgress } from '@/stores/progress'

/**
 * The always-visible answer to "where am I and what next?": overall completion
 * plus a one-tap link to the next lesson. Wide screens show the lesson title;
 * phones show just the ring (its accessible name carries the same text).
 */
export function ProgressPill() {
  const completed = useProgress((s) => s.completed)
  const total = useMemo(() => overallProgress(topics, completed), [completed])
  const next = useCourseNextUp()

  const to = next.topic ? topicHref(next.topic) : '/progress'
  const action = total.completed === total.total ? 'All lessons complete' : next.kind === 'done' ? 'Your progress' : next.label
  const title = next.topic?.title ?? 'Review your progress'
  const accessible = `${action}: ${title}. ${total.completed} of ${total.total} lessons complete.`

  return (
    <Link
      to={to}
      aria-label={accessible}
      data-tour="progress-pill"
      title={accessible}
      className="group relative hit-area flex h-9 items-center gap-2 rounded-md border border-nav-progress/20 px-2 transition-colors hover:border-nav-progress/60 pointer-coarse:h-10"
    >
      <ProgressRing percent={total.percent} size={20} barClassName="stroke-nav-progress" />
      <span aria-hidden className="hidden text-xs tabular-nums text-steel-300 sm:inline">
        {total.percent}%
      </span>
      <span className="hidden max-w-64 truncate text-[13px] text-steel-300 group-hover:text-paper 2xl:block">
        {action}: <span className="font-medium text-paper">{title}</span>
      </span>
      <ArrowRight aria-hidden className="hidden size-4 text-steel-400 group-hover:text-nav-progress 2xl:block" />
    </Link>
  )
}
