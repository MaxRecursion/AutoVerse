import type { ReactNode, Ref } from 'react'
import { ArrowRight } from 'lucide-react'
import { Link, useLocation } from 'react-router'
import { getTopic } from '@/lib/content'
import type { Topic } from '@/lib/schemas'
import { cn } from '@/lib/utils'

/** Small heading for a block inside a lab's Explain tab. */
export function ExplainHeading({ className, children }: { className?: string; children: ReactNode }) {
  return <p className={cn('text-sm font-semibold text-paper', className)}>{children}</p>
}

/** The values of the running simulation, one row each. Labs write the cells through `ref` on every frame. */
export function LiveTable({ caption = 'Live values', testId, ref, children }: { caption?: string; testId: string; ref?: Ref<HTMLTableElement>; children: ReactNode }) {
  return (
    <table ref={ref} className="w-full text-sm" data-testid={testId}>
      <caption className="mb-1 text-left text-sm font-semibold text-paper">{caption}</caption>
      <tbody className="divide-y divide-line/[0.05]">{children}</tbody>
    </table>
  )
}

export function LiveRow({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <tr>
      <th scope="row" className="py-1.5 pr-3 text-left align-top font-normal text-steel-400">
        {label}
        {hint && <span className="block text-xs text-steel-400">{hint}</span>}
      </th>
      <td className="py-1.5 text-right align-top tabular-nums text-paper">{children}</td>
    </tr>
  )
}

/** Lessons behind this lab, without the one the reader is already on. */
export function DeeperLessons({ topicIds }: { topicIds: readonly string[] }) {
  const { pathname } = useLocation()
  const topics = topicIds.map((id) => getTopic(id)).filter((t): t is Topic => t !== undefined && pathname !== `/topics/${t.slug}`)
  if (topics.length === 0) return null
  return (
    <nav aria-label="Deeper lessons">
      <ExplainHeading>Lessons</ExplainHeading>
      <ul className="-mx-2 mt-1 flex flex-col">
        {topics.map((t) => (
          <li key={t.id}>
            <Link
              to={`/topics/${t.slug}`}
              className="group flex min-h-10 items-center justify-between gap-2 rounded-md px-2 text-sm text-steel-300 transition-colors hover:bg-tint/[0.05] hover:text-paper pointer-coarse:min-h-12"
            >
              {t.title}
              <ArrowRight className="size-4 shrink-0 text-steel-400 group-hover:text-cyan" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
