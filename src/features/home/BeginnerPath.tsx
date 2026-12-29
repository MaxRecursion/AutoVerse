import { useMemo } from 'react'
import { ArrowRight, CircleCheck } from 'lucide-react'
import { Link } from 'react-router'
import { topicHref } from '@/components/learning/labels'
import { Progress } from '@/components/ui/progress'
import { Button } from '@/components/ui/button'
import { useCourseNextUp } from '@/features/course-navigation/useCourseNextUp'
import { PathAction } from '@/features/progress/PathAction'
import { resolveCurrentPathProgress, resolveNextPathProgress } from '@/features/progress/paths'
import { getTopic, learningPaths } from '@/lib/content'
import { cn } from '@/lib/utils'
import { useProgress } from '@/stores/progress'
import { HomeSection } from './HomeSection'
import { displayPathTitle } from './homeData'

/** Homepage band: the learner's course (or the suggested first one) as a numbered list, with local progress. */
export function BeginnerPath() {
  const completed = useProgress((s) => s.completed)
  const recent = useProgress((s) => s.recent)
  const nextUp = useCourseNextUp()
  // The highlighted step follows the same global answer as the header pill and the hero, when it lies on this course.
  const progress = useMemo(() => {
    const base = nextUp.route?.path ?? resolveCurrentPathProgress(learningPaths, recent.map((item) => item.topicId), getTopic, completed)
    const focus = nextUp.topic
    return base && focus && base.topics.some((t) => t.id === focus.id) ? { ...base, next: focus } : base
  }, [nextUp, recent, completed])

  if (nextUp.route?.kind === 'curriculum') {
    const route = nextUp.route
    return (
      <HomeSection id="path" title="All lessons">
        <CourseStatus title="All lessons" done={route.completed} total={route.topics.length}>
          <Button asChild variant="outline" className="h-auto min-h-11 whitespace-normal py-2.5 text-left">
            <Link to={nextUp.topic ? topicHref(nextUp.topic) : '/progress'}>
              {nextUp.topic ? `${nextUp.label}: ${nextUp.topic.title}` : 'Review your progress'} <ArrowRight aria-hidden />
            </Link>
          </Button>
        </CourseStatus>
      </HomeSection>
    )
  }
  if (!progress || progress.total === 0) return null

  const { path, topics: stops, next } = progress
  const started = progress.completed > 0 || recent.some((item) => path.topicIds.includes(item.topicId))
  const nextPath = !next ? resolveNextPathProgress(learningPaths, path.id, getTopic, completed) : undefined
  const title = displayPathTitle(path)

  return (
    <HomeSection id="path" title={title} description={path.summary}>
      <CourseStatus title={title} done={progress.completed} total={progress.total}>
        <PathAction progress={progress} nextPath={nextPath} started={started} />
      </CourseStatus>
      <ol className="mt-4 grid grid-cols-1 gap-x-6 sm:grid-cols-2 xl:grid-cols-3">
        {stops.map((t, i) => {
          const done = !!completed[t.id]
          const isNext = next?.id === t.id
          return (
            <li key={t.id} className="border-t border-line/[0.06]">
              <Link
                to={topicHref(t)}
                aria-current={isNext ? 'step' : undefined}
                className="group flex h-full min-h-12 items-center gap-3 rounded-md px-2 py-2 text-sm transition-colors hover:bg-tint/[0.04]"
              >
                <span aria-hidden className={cn('grid size-5 shrink-0 place-items-center text-xs tabular-nums', done ? 'text-ok' : isNext ? 'text-cyan' : 'text-steel-400')}>
                  {done ? <CircleCheck className="size-4" /> : i + 1}
                </span>
                <span className="min-w-0 flex-1 font-medium leading-snug text-paper group-hover:text-cyan">
                  <span className="sr-only">Lesson {i + 1}: </span>
                  {t.title}
                  {done && <span className="sr-only"> (completed)</span>}
                </span>
                <span className="shrink-0 text-xs tabular-nums text-steel-400">{t.estimatedDuration} min</span>
              </Link>
            </li>
          )
        })}
      </ol>
    </HomeSection>
  )
}

/** How far through the course, with its one action beside it. */
function CourseStatus({ title, done, total, children }: { title: string; done: number; total: number; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
      <div className="min-w-0 flex-1">
        <p className="text-sm tabular-nums text-steel-300">
          {done} of {total} lessons complete
        </p>
        <Progress value={total ? Math.round((done / total) * 100) : 0} aria-label={`${title} progress`} className="mt-2 h-1.5 bg-graphite-700" />
      </div>
      {children}
    </div>
  )
}
