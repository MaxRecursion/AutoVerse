import { ArrowRight, CircleCheck } from 'lucide-react'
import { Link } from 'react-router'
import { displayPathTitle } from '@/features/home/homeData'
import type { PathProgress } from '@/features/progress/paths'
import type { Category, Topic } from '@/lib/schemas'
import { useProgress } from '@/stores/progress'
import { topicHref } from './labels'

/** Shows where this lesson sits in the learner's route and what follows it. */
export function LessonJourney({
  topic,
  category,
  routeTopics,
  courseTitle,
  path,
  next,
  nextLabel,
  skipped = [],
}: {
  topic: Topic
  category?: Category
  routeTopics: Topic[]
  courseTitle?: string
  path?: PathProgress
  next?: Topic
  nextLabel: string
  /** Earlier, unfinished steps of this route. */
  skipped?: Topic[]
}) {
  const completed = useProgress((s) => s.completed)
  const currentIndex = routeTopics.findIndex((item) => item.id === topic.id)
  const isComplete = !!completed[topic.id]
  const completedCount = routeTopics.filter((item) => !!completed[item.id]).length
  const routeTitle = courseTitle ?? (path ? displayPathTitle(path.path) : category?.title ?? 'Lesson sequence')
  const allComplete = routeTopics.length > 0 && completedCount === routeTopics.length

  return (
    <section
      aria-label="Your place in this course"
      className="flex flex-col gap-x-8 gap-y-2 border-t border-line/[0.08] pt-4 text-sm sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="min-w-0 text-steel-300">
        {/* Announced when the course is switched from the outline, which leaves this page open. */}
        <p className="tabular-nums" aria-live="polite" aria-atomic="true">
          Step {currentIndex + 1} of {routeTopics.length} in <span className="font-medium text-paper">{routeTitle}</span>
        </p>
        {skipped.length > 0 && !isComplete && (
          <p className="mt-0.5 text-steel-400">
            {skipped.length === 1 ? 'An earlier step is still open' : `${skipped.length} earlier steps are still open`}
            {/* The action beside this line may already point at the first one. */}
            {skipped[0]!.id !== next?.id && (
              <>
                {skipped.length === 1 ? ': ' : ', starting with '}
                <Link to={topicHref(skipped[0]!)} className="text-cyan underline-offset-4 hover:underline">
                  {skipped[0]!.title}
                </Link>
              </>
            )}
          </p>
        )}
      </div>
      {next ? (
        <Link to={topicHref(next)} className="group relative hit-area inline-flex min-h-9 min-w-0 items-center gap-1.5 text-steel-300 pointer-coarse:min-h-11">
          <span className="min-w-0">
            {nextLabel}: <span className="font-medium text-cyan underline-offset-4 group-hover:underline">{next.title}</span>
          </span>
          <ArrowRight aria-hidden className="size-4 shrink-0 text-cyan" />
        </Link>
      ) : allComplete ? (
        <span className="inline-flex min-h-9 shrink-0 items-center gap-2 text-ok">
          <CircleCheck aria-hidden className="size-4" /> {path?.missing ? 'All available lessons complete' : path ? 'Course complete' : 'All lessons complete'}
        </span>
      ) : null}
    </section>
  )
}
