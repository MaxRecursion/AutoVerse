import { Bookmark, BookmarkCheck, CircleCheck, Info } from 'lucide-react'
import { reopenLesson } from '@/features/progress/actions'
import { Breadcrumbs } from '@/components/layout/Breadcrumbs'
import { Button } from '@/components/ui/button'
import { IconSwap } from '@/components/ui/icon-swap'
import type { Category, ContentStatus, Topic } from '@/lib/schemas'
import { cn } from '@/lib/utils'
import { useProgress } from '@/stores/progress'
import { DifficultyMeter, Duration, InteractiveMeta, StatusBadge } from './TopicMeta'

interface LessonHeaderProps {
  topic: Topic
  category?: Category
  /** The lesson embeds a working lab. */
  interactive: boolean
}

/** Breadcrumbs, title, meta and the bookmark. */
export function LessonHeader({ topic, category, interactive }: LessonHeaderProps) {
  return (
    <header className="flex flex-col gap-4">
      <Breadcrumbs
        items={[
          { label: 'Learn', to: '/learn' },
          ...(category ? [{ label: category.title, to: `/learn/${category.slug}` }] : []),
          { label: topic.title },
        ]}
      />
      <h1 className="max-w-4xl text-3xl font-semibold leading-[1.1] text-paper sm:text-4xl">{topic.title}</h1>
      <p className="max-w-3xl text-base leading-relaxed text-steel-300">{topic.summary}</p>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <DifficultyMeter difficulty={topic.difficulty} />
        <Duration minutes={topic.estimatedDuration} />
        {interactive && <InteractiveMeta />}
        <StatusBadge status={topic.contentStatus} />
        <BookmarkButton topicId={topic.id} />
        <CompletedButton topicId={topic.id} />
      </div>
      <StatusBanner status={topic.contentStatus} />
    </header>
  )
}

function BookmarkButton({ topicId }: { topicId: string }) {
  const bookmarked = useProgress((s) => s.bookmarks.includes(topicId))
  const toggleBookmark = useProgress((s) => s.toggleBookmark)
  return (
    <Button
      variant="outline"
      className={cn('h-9', bookmarked && 'border-cyan/50 text-cyan hover:text-cyan')}
      aria-pressed={bookmarked}
      onClick={() => toggleBookmark(topicId)}
    >
      <IconSwap id={bookmarked ? 'on' : 'off'}>{bookmarked ? <BookmarkCheck /> : <Bookmark />}</IconSwap>
      {bookmarked ? 'Bookmarked' : 'Bookmark'}
    </Button>
  )
}

/** Only for a finished lesson: says so, and reopens it when pressed. Finishing happens at the end of the lesson. */
export function CompletedButton({ topicId, className }: { topicId: string; className?: string }) {
  const completed = useProgress((s) => !!s.completed[topicId])
  if (!completed) return null
  return (
    <Button
      variant="outline"
      className={cn('h-9 border-ok/50 text-ok hover:text-ok', className)}
      aria-pressed
      title="Mark as not completed"
      onClick={() => reopenLesson(topicId)}
    >
      <CircleCheck aria-hidden />
      Completed
    </Button>
  )
}

const STATUS_COPY: Record<Exclude<ContentStatus, 'complete'>, { title: string; body: string }> = {
  draft: {
    title: 'Draft lesson',
    body: 'The core explanation is written, but some sections (such as steps, diagrams or the quiz) are still in progress.',
  },
  outline: {
    title: 'Outline only',
    body: 'This lesson currently has its summary, objectives and a short introduction. The full explanation, steps and quiz have not been written yet.',
  },
}

function StatusBanner({ status }: { status: ContentStatus }) {
  if (status === 'complete') return null
  const copy = STATUS_COPY[status]
  return (
    <div
      role="note"
      className={cn(
        'flex max-w-3xl items-start gap-3 rounded-lg border px-4 py-3 text-sm',
        status === 'draft' ? 'border-amber/35 bg-amber/[0.06]' : 'border-steel-500/50 bg-graphite-850',
      )}
    >
      <Info aria-hidden className={cn('mt-0.5 size-4 shrink-0', status === 'draft' ? 'text-amber' : 'text-steel-300')} />
      <p className="leading-relaxed text-steel-300">
        <span className="font-medium text-paper">{copy.title}. </span>
        {copy.body}
      </p>
    </div>
  )
}
