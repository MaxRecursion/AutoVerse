import { CertificatesSection } from '@/features/certificate/CertificatesSection'
import { useMemo, type ReactNode } from 'react'
import { ArrowRight, BookmarkX, ChevronRight, CircleCheck, Trash2 } from 'lucide-react'
import { Link } from 'react-router'
import { topicHref } from '@/components/learning/labels'
import { useDocumentTitle } from '@/components/learning/useDocumentTitle'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { clearAllProgress, removeBookmark } from '@/features/progress/actions'
import { ActivityCalendar } from '@/features/progress/ActivityCalendar'
import { GettingStarted } from '@/features/progress/GettingStarted'
import { PracticeButton } from '@/features/practice/PracticeButton'
import { useCourseNextUp } from '@/features/course-navigation/useCourseNextUp'
import { PathAction } from '@/features/progress/PathAction'
import { displayPathTitle } from '@/features/home/homeData'
import { resolveCurrentPathProgress, resolveNextPathProgress, resolvePathProgress, type PathProgress } from '@/features/progress/paths'
import { formatDate, formatRelativeTime } from '@/features/progress/time'
import { getTopic, learningPaths, topics } from '@/lib/content'
import { glossary } from '@/lib/glossaryData'
import type { Topic } from '@/lib/schemas'
import { cn } from '@/lib/utils'
import { useProgress } from '@/stores/progress'
import { usePreferences } from '@/stores/preferences'

const withTopic = <T extends { topicId: string }>(items: T[]) =>
  items.flatMap((item) => {
    const topic = getTopic(item.topicId)
    return topic ? [{ ...item, topic }] : []
  })

/** /progress — everything stored locally about the reader's learning, plus curated paths. */
export default function ProgressPage() {
  useDocumentTitle('My progress')
  const recent = useProgress((s) => s.recent)
  const completed = useProgress((s) => s.completed)
  const bookmarks = useProgress((s) => s.bookmarks)
  const quizScores = useProgress((s) => s.quizScores)
  const practice = useProgress((s) => s.practice)
  const nextUp = useCourseNextUp()
  const curriculum = nextUp.route?.kind === 'curriculum' ? nextUp.route : undefined

  const recentTopics = useMemo(() => withTopic(recent), [recent])
  const completedTopics = useMemo(
    () => withTopic(Object.entries(completed).map(([topicId, at]) => ({ topicId, at }))).sort((a, b) => b.at.localeCompare(a.at)),
    [completed],
  )
  const bookmarkTopics = useMemo(() => bookmarks.map(getTopic).filter((t): t is Topic => !!t), [bookmarks])
  const quizRows = useMemo(
    () => withTopic(Object.entries(quizScores).map(([topicId, r]) => ({ topicId, ...r }))).sort((a, b) => b.at.localeCompare(a.at)),
    [quizScores],
  )
  const currentPath = useMemo(
    () => curriculum ? undefined : nextUp.route?.path ?? resolveCurrentPathProgress(learningPaths, recent.map((item) => item.topicId), getTopic, completed),
    [nextUp, curriculum, recent, completed],
  )
  const paths = useMemo(
    () =>
      learningPaths
        .map((path) => {
          const progress = resolvePathProgress(path, getTopic, completed)
          return path.id === currentPath?.path.id && nextUp.topic && progress.topics.some((topic) => topic.id === nextUp.topic!.id)
            ? { ...progress, next: nextUp.topic }
            : progress
        })
        .filter((progress) => progress.total > 0)
        .sort((a, b) => Number(b.path.id === currentPath?.path.id) - Number(a.path.id === currentPath?.path.id)),
    [completed, currentPath, nextUp],
  )
  const termsKnown = useMemo(() => glossary.filter((e) => practice[e.slug]?.known), [practice])
  const termsToRevisit = useMemo(() => glossary.filter((e) => practice[e.slug] && !practice[e.slug]!.known), [practice])
  const averageBest = quizRows.length ? Math.round((quizRows.reduce((s, r) => s + r.score / r.total, 0) / quizRows.length) * 100) : null
  const hasAny = recentTopics.length + completedTopics.length + bookmarkTopics.length + quizRows.length > 0
  const isStarted = (p: PathProgress) => p.completed > 0 || recent.some((item) => p.path.topicIds.includes(item.topicId))
  const currentCourse = paths.find((p) => p.path.id === currentPath?.path.id)
  const otherCourses = paths.filter((p) => p !== currentCourse)
  const courseCard = (p: PathProgress, current = false) => (
    <CourseCard
      progress={p}
      completed={completed}
      current={current}
      started={isStarted(p)}
      nextPath={!p.next ? resolveNextPathProgress(learningPaths, p.path.id, getTopic, completed) : undefined}
    />
  )

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-5 sm:px-6 lg:py-6">
      <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <h1 className="text-2xl font-semibold text-paper sm:text-3xl">My progress</h1>
        <dl className="flex flex-wrap gap-x-8 gap-y-2">
          <Stat label="Lessons completed" value={`${completedTopics.length} of ${topics.length}`} />
          {averageBest !== null && <Stat label="Quizzes taken" value={quizRows.length} />}
          {averageBest !== null && <Stat label="Average quiz score" value={`${averageBest}%`} />}
        </dl>
      </header>

      <div className="mt-5" data-testid="progress-overview">
        {currentCourse
          ? courseCard(currentCourse, true)
          : curriculum && (
              <section aria-labelledby="all-lessons-heading" className="panel flex min-w-0 flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
                <div className="min-w-0 flex-1">
                  <h2 id="all-lessons-heading" className="text-lg font-semibold text-paper">All lessons</h2>
                  <CourseBar title="All lessons" completed={curriculum.completed} total={curriculum.topics.length} />
                </div>
                {nextUp.topic ? (
                  <Button asChild className="h-auto min-h-11 max-w-full whitespace-normal py-2.5 text-left">
                    <Link to={topicHref(nextUp.topic)}>{nextUp.label}: {nextUp.topic.title} <ArrowRight aria-hidden /></Link>
                  </Button>
                ) : <p className="text-sm text-ok">Every lesson is complete.</p>}
              </section>
            )}
      </div>

      {!hasAny && (
        <div className="panel mt-3 flex flex-wrap items-center justify-between gap-3 p-4">
          <div className="min-w-0 flex-1 basis-64">
            <p className="text-paper">Nothing here yet.</p>
            <p className="mt-1 text-sm text-steel-400">Lessons you view, bookmark, complete or quiz yourself on appear here.</p>
          </div>
          <Button asChild variant="outline" className="h-10">
            <Link to="/learn">
              Browse all lessons <ArrowRight aria-hidden />
            </Link>
          </Button>
        </div>
      )}

      <div className="mt-8 grid grid-cols-1 items-start gap-x-6 gap-y-8 lg:grid-cols-12" data-testid="progress-workspace">
        <section aria-labelledby="activity-heading" className="min-w-0 lg:col-span-5">
          <h2 id="activity-heading" className="mb-3 text-lg font-semibold text-paper">Activity</h2>
          <ActivityCalendar />
        </section>
        <div className="min-w-0 space-y-8 lg:col-span-7">
          <GettingStarted variant="page" />
          <section aria-labelledby="practice-heading" className="flex min-w-0 flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <h2 id="practice-heading" className="text-lg font-semibold text-paper">Practice</h2>
              <p className="mt-1 text-sm tabular-nums text-steel-300">{termsKnown.length} of {glossary.length} terms known</p>
            </div>
            <div className="flex min-w-0 max-w-full flex-wrap gap-2">
              <PracticeButton entries={glossary} label="Practise all terms" className="h-10" />
              {termsToRevisit.length > 0 && <PracticeButton entries={termsToRevisit} label={`Revisit ${termsToRevisit.length} to review`} className="h-10" />}
            </div>
          </section>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-x-6 gap-y-8 empty:hidden lg:grid-cols-2">
        {recentTopics.length > 0 && (
          <Block id="recent" title="Recently viewed">
            <TopicList
              items={recentTopics.map((r) => ({
                topic: r.topic,
                meta: <time dateTime={r.at} title={formatDate(r.at)}>{formatRelativeTime(r.at)}</time>,
              }))}
            />
          </Block>
        )}

        {bookmarkTopics.length > 0 && (
          <Block id="bookmarks" title="Bookmarks">
            <TopicList items={bookmarkTopics.map((t) => ({ topic: t, action: <RemoveBookmark topic={t} /> }))} />
          </Block>
        )}

        {completedTopics.length > 0 && (
          <Block id="completed" title="Completed lessons">
            <TopicList
              items={completedTopics.map((c) => ({
                topic: c.topic,
                meta: <time dateTime={c.at}>{formatDate(c.at)}</time>,
              }))}
            />
          </Block>
        )}

        {quizRows.length > 0 && (
          <Block id="quizzes" title="Quiz scores" description="Your best attempt at each quiz.">
            <div className="panel overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-left">
                  <tr>
                    <th scope="col" className="px-4 py-2.5 font-medium text-steel-300">
                      Lesson
                    </th>
                    <th scope="col" className="px-4 py-2.5 text-right font-medium text-steel-300">
                      Best
                    </th>
                    <th scope="col" className="hidden px-4 py-2.5 text-right font-medium text-steel-300 sm:table-cell">
                      When
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {quizRows.map((r) => {
                    const pct = Math.round((r.score / r.total) * 100)
                    return (
                      <tr key={r.topicId} className="border-t border-line/[0.05]">
                        <td className="px-4 py-2.5">
                          <Link to={`${topicHref(r.topic)}#quiz`} className="relative hit-area inline-flex min-h-9 items-center text-paper hover:text-cyan">
                            {r.topic.title}
                          </Link>
                        </td>
                        <td className="whitespace-nowrap px-4 py-2.5 text-right tabular-nums">
                          <span className={cn(pct === 100 ? 'text-ok' : pct >= 50 ? 'text-paper' : 'text-amber')}>
                            {r.score}/{r.total}
                          </span>
                        </td>
                        <td className="hidden whitespace-nowrap px-4 py-2.5 text-right text-xs text-steel-400 sm:table-cell">
                          <time dateTime={r.at}>{formatDate(r.at)}</time>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </Block>
        )}
      </div>

      {otherCourses.length > 0 && (
        <div className="mt-8">
          <Block id="paths" title="Other courses">
            <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {otherCourses.map((p) => (
                <li key={p.path.id}>{courseCard(p)}</li>
              ))}
            </ul>
          </Block>
        </div>
      )}

      <div className="mt-8">
        <Block id="certificates" title="Certificates" description="Finish every lesson and take every quiz in a course to earn its certificate.">
          <CertificatesSection />
        </Block>
      </div>

      <div className="mt-8 border-t border-line/[0.06] pt-6">
        <Block id="data" title="Your data">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="max-w-2xl text-sm leading-relaxed text-steel-300">
              Progress is stored only in this browser. It does not sync between devices and is lost if you clear site data.
            </p>
            <ClearAllButton disabled={!hasAny} />
          </div>
        </Block>
      </div>
    </div>
  )
}

function Stat({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div>
      <dt className="label">{label}</dt>
      <dd className="text-base font-medium tabular-nums text-paper">{value}</dd>
    </div>
  )
}

function Block({ id, title, description, children }: { id: string; title: string; description?: string; children: ReactNode }) {
  return (
    <section aria-labelledby={`${id}-heading`} className="min-w-0">
      <h2 id={`${id}-heading`} className="text-lg font-semibold text-paper">
        {title}
      </h2>
      {description && <p className="mt-1 text-sm text-steel-400">{description}</p>}
      <div className="mt-3">{children}</div>
    </section>
  )
}

function TopicList({ items }: { items: { topic: Topic; meta?: ReactNode; action?: ReactNode }[] }) {
  return (
    <ul className="panel divide-y divide-line/[0.06] overflow-hidden">
      {items.map(({ topic, meta, action }) => (
        <li key={topic.id} className="flex items-center hover:bg-tint/[0.04]">
          <Link to={topicHref(topic)} className="group flex min-h-11 pointer-coarse:min-h-12 min-w-0 flex-1 items-center gap-3 px-4 py-2">
            <span className="min-w-0 flex-1 truncate text-sm text-paper group-hover:text-cyan">{topic.title}</span>
            {meta && <span className="shrink-0 text-xs text-steel-400">{meta}</span>}
          </Link>
          {action}
        </li>
      ))}
    </ul>
  )
}

function RemoveBookmark({ topic }: { topic: Topic }) {
  return (
    <Button
      variant="ghost"
      size="icon"
      className="size-10 text-steel-400 hover:text-paper"
      // The row goes with the bookmark, so a keyboard press hands focus to the toast's Undo.
      onClick={(e) => removeBookmark(topic.id, { fromKeyboard: e.detail === 0 })}
      aria-label={`Remove bookmark: ${topic.title}`}
    >
      <BookmarkX aria-hidden />
    </Button>
  )
}

function CourseBar({ title, completed, total }: { title: string; completed: number; total: number }) {
  return (
    <>
      <p className="mt-1 text-sm tabular-nums text-steel-300">
        {completed} of {total} lessons complete
      </p>
      <Progress value={total ? Math.round((completed / total) * 100) : 0} aria-label={`${title} progress`} className="mt-2 h-1.5 bg-graphite-700" />
    </>
  )
}

/** A course: how far along it is, its next lesson, and the full list on demand. The current course holds the page's main action. */
function CourseCard({
  progress,
  completed,
  current,
  started,
  nextPath,
}: {
  progress: PathProgress
  completed: Readonly<Record<string, string>>
  current: boolean
  started: boolean
  nextPath?: PathProgress
}) {
  const { path, topics: list, missing } = progress
  const setCourseId = usePreferences((state) => state.setCourseId)
  const Heading = current ? 'h2' : 'h3'
  const title = displayPathTitle(path)
  return (
    <article className="panel flex h-full min-w-0 flex-col gap-3 p-4 sm:p-5" aria-labelledby={`path-${path.id}`}>
      <div className={cn('flex flex-col gap-4', current && 'lg:flex-row lg:items-center lg:gap-10')}>
        <div className="min-w-0 flex-1">
          <Heading id={`path-${path.id}`} className="text-lg font-semibold text-paper">
            {title}
          </Heading>
          {!current && <p className="mt-1 text-sm leading-relaxed text-steel-400">{path.summary}</p>}
          <CourseBar title={title} completed={progress.completed} total={progress.total} />
        </div>
        <PathAction progress={progress} nextPath={nextPath} started={started} primary={current} />
      </div>
      <details className="group">
        <summary className="relative hit-area inline-flex min-h-9 w-fit cursor-pointer list-none items-center gap-1.5 text-sm text-steel-300 hover:text-paper [&::-webkit-details-marker]:hidden">
          <ChevronRight aria-hidden className="size-4 transition-transform group-open:rotate-90" />
          Lessons in this course
        </summary>
        <ol className={cn('mt-1 grid grid-cols-1 gap-x-6', current && 'md:grid-cols-2')}>
          {list.map((t, i) => {
            const done = !!completed[t.id]
            return (
              <li key={t.id}>
                <Link to={topicHref(t)} onClick={() => setCourseId(path.id)} className="flex min-h-9 items-center gap-2 rounded-md px-1 text-sm hover:bg-tint/[0.05] pointer-coarse:min-h-12">
                  <span aria-hidden className={cn('grid size-5 shrink-0 place-items-center text-xs tabular-nums', done ? 'text-ok' : 'text-steel-400')}>
                    {done ? <CircleCheck className="size-4" /> : i + 1}
                  </span>
                  <span className={cn('min-w-0 flex-1', done ? 'text-steel-400' : 'text-paper')}>{t.title}</span>
                  {done && <span className="sr-only">(completed)</span>}
                </Link>
              </li>
            )
          })}
        </ol>
        {missing > 0 && progress.next && (
          <p className="mt-2 text-xs text-steel-400">
            {missing} more {missing === 1 ? 'lesson is' : 'lessons are'} planned for this course.
          </p>
        )}
      </details>
    </article>
  )
}

/** Clears at once; the toast that follows offers Undo instead of a confirm dialog up front. */
function ClearAllButton({ disabled }: { disabled: boolean }) {
  return (
    <Button
      variant="outline"
      className="h-10 border-danger/40 text-danger hover:bg-danger/10 hover:text-danger"
      disabled={disabled}
      // detail is 0 when Enter / Space pressed the button: the button is about to be disabled, so the Undo takes focus.
      onClick={(e) => clearAllProgress({ fromKeyboard: e.detail === 0 })}
    >
      <Trash2 aria-hidden /> Clear all progress
    </Button>
  )
}
