import { Box, Check, Circle, CircleDot } from 'lucide-react'
import { Link } from 'react-router'
import type { LadderRung } from '@/features/progress/curriculum'
import { lessonStatus, type LessonStatus as Status } from '@/features/progress/status'
import type { Topic } from '@/lib/schemas'
import { cn } from '@/lib/utils'
import { useProgress } from '@/stores/progress'
import { topicHref } from './labels'

const STATUS_LABEL: Record<Status, string> = { done: 'Completed', started: 'In progress', todo: 'Not started' }

/**
 * One system taught as a descent: each group is a depth, each row a lesson with
 * its own status. The learner's next lesson is marked.
 */
export function SystemLadder({ rungs, nextId }: { rungs: readonly LadderRung[]; nextId?: string }) {
  const completed = useProgress((s) => s.completed)
  const lessons = useProgress((s) => s.lessons)

  return (
    <ol className="flex flex-col gap-8">
      {rungs.map((rung) => (
        <li key={rung.layer.id}>
          <section aria-labelledby={`rung-${rung.layer.id}`}>
            <header className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
              <h2 id={`rung-${rung.layer.id}`} className="text-lg font-semibold text-paper">
                {rung.layer.label}
              </h2>
              {rung.completed > 0 && (
                <span className="text-xs tabular-nums text-steel-400">
                  {rung.completed} of {rung.topics.length} complete
                </span>
              )}
              <p className="w-full max-w-2xl text-sm text-steel-400">{rung.layer.description}</p>
            </header>
            <ul className="panel mt-3 divide-y divide-line/[0.06] overflow-hidden">
              {rung.topics.map((t) => (
                <li key={t.id}>
                  <LessonRow topic={t} status={lessonStatus(t.id, completed, lessons)} isNext={t.id === nextId} />
                </li>
              ))}
            </ul>
          </section>
        </li>
      ))}
    </ol>
  )
}

function LessonRow({ topic, status, isNext }: { topic: Topic; status: Status; isNext: boolean }) {
  const Icon = status === 'done' ? Check : status === 'started' ? CircleDot : Circle
  return (
    <Link
      to={topicHref(topic)}
      aria-current={isNext ? 'true' : undefined}
      className={cn(
        'group flex min-h-14 items-start gap-3 px-4 py-3 transition-colors hover:bg-tint/[0.05]',
        isNext && 'bg-cyan/[0.06]',
      )}
    >
      <Icon
        aria-hidden
        className={cn('mt-0.5 size-4 shrink-0', status === 'done' ? 'text-ok' : status === 'started' ? 'text-amber' : 'text-steel-500')}
      />
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-x-2">
          <span className="font-medium text-paper group-hover:text-cyan">{topic.title}</span>
          {isNext && <span className="text-xs font-medium text-cyan">Up next</span>}
        </span>
        <span className="mt-0.5 line-clamp-2 block text-sm leading-snug text-steel-400">{topic.summary}</span>
        <span className="sr-only">
          {STATUS_LABEL[status]}. {topic.estimatedDuration} minutes.{topic.labId ? ' Includes an interactive lab.' : ''}
        </span>
      </span>
      <span aria-hidden className="flex shrink-0 flex-col items-end gap-1 text-xs tabular-nums text-steel-400">
        <span>{topic.estimatedDuration} min</span>
        {topic.labId && (
          <span className="inline-flex items-center gap-1">
            <Box className="size-3.5" /> 3D
          </span>
        )}
      </span>
    </Link>
  )
}
