import { useMemo } from 'react'
import { CircleCheck } from 'lucide-react'
import { Link } from 'react-router'
import { topicHref } from '@/components/learning/labels'
import { formatDate, formatRelativeTime } from '@/features/progress/time'
import { getTopic } from '@/lib/content'
import { useProgress } from '@/stores/progress'
import { HomeSection } from './HomeSection'
import { resolveRecent } from './homeData'

/** Recently viewed lessons from local progress. Renders nothing until the reader has opened a lesson. */
export function ContinueLearning() {
  const recent = useProgress((s) => s.recent)
  const completed = useProgress((s) => s.completed)
  const items = useMemo(() => resolveRecent(recent, getTopic, 3), [recent])
  if (items.length === 0) return null

  return (
    <HomeSection id="continue" title="Recently viewed" action={{ to: '/progress', label: 'My progress' }}>
      <ul className="panel divide-y divide-line/[0.06] overflow-hidden">
        {items.map(({ topic, at }) => (
          <li key={topic.id}>
            <Link to={topicHref(topic)} className="group flex min-h-12 items-center gap-3 px-3 py-2.5 transition-colors hover:bg-tint/[0.04]">
              <span className="min-w-0 flex-1 text-sm font-medium leading-snug text-paper group-hover:text-cyan">{topic.title}</span>
              {completed[topic.id] && (
                <span className="inline-flex shrink-0 items-center gap-1 text-xs text-ok">
                  <CircleCheck aria-hidden className="size-3.5" />
                  Completed
                </span>
              )}
              <time dateTime={at} title={formatDate(at)} className="shrink-0 text-xs text-steel-400">
                {formatRelativeTime(at)}
              </time>
            </Link>
          </li>
        ))}
      </ul>
    </HomeSection>
  )
}
