import { AnimatePresence, motion } from 'motion/react'
import { ArrowRight, Award, Check, Circle, CircleCheck } from 'lucide-react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { getCourses } from '@/features/certificate/award'
import { useProgress } from '@/stores/progress'
import type { NextUp } from '@/features/progress/curriculum'
import type { Stage, StageSummary } from '@/features/progress/stages'
import type { Topic } from '@/lib/schemas'
import { cn } from '@/lib/utils'
import { CompletedButton } from './LessonHeader'
import { topicHref } from './labels'

/** End-of-lesson card: what was covered, finish, and exactly where to go next. */
export function LessonFinish({
  topic,
  stages,
  summary,
  complete,
  next,
  onFinish,
}: {
  topic: Topic
  stages: readonly Stage[]
  summary: StageSummary
  complete: boolean
  next: NextUp
  onFinish: () => void
}) {
  const target = next.topic && next.topic.id !== topic.id ? next.topic : undefined
  const held = useProgress((s) => s.certificates)
  const certificates = getCourses().filter((c) => held[c.id] && c.topics.some((t) => t.id === topic.id))
  const heading = complete ? 'Lesson complete' : summary.ready ? 'Ready to finish' : 'Finish this lesson'
  return (
    <section id="finish" aria-labelledby="finish-heading" className="panel scroll-mt-28 p-5 sm:p-6">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]">
        <div className="min-w-0">
          <h2 id="finish-heading" className="flex items-center gap-2 text-xl font-semibold">
            {heading}
            <AnimatePresence initial={false}>
              {complete && (
                <motion.span aria-hidden initial={{ scale: 0, rotate: -40 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 420, damping: 18 }} className="inline-flex">
                  <CircleCheck className="size-5 text-ok" />
                </motion.span>
              )}
            </AnimatePresence>
          </h2>
          <ul className="mt-3 flex flex-col gap-1.5">
            {stages.map((s) => (
              <li key={s.id} className="flex items-start gap-2.5 text-sm">
                {s.done ? <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-ok" /> : <Circle aria-hidden className="mt-0.5 size-4 shrink-0 text-steel-500" />}
                <span className={cn(s.done ? 'text-steel-300' : 'text-paper')}>
                  <span className="font-medium">{s.label}</span>
                  {s.optional && <span className="text-steel-400"> (optional)</span>}
                  <span className="text-steel-400">: {s.detail}</span>
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex flex-wrap gap-2">
            {!complete && (
              <Button className="h-10" variant={summary.ready ? 'default' : 'outline'} onClick={onFinish}>
                {summary.ready ? 'Finish lesson' : 'Mark complete anyway'}
              </Button>
            )}
            <CompletedButton topicId={topic.id} className="h-10" />
          </div>
        </div>

        <div className="flex min-w-0 flex-col gap-3">
          {target ? (
            <Link
              to={topicHref(target)}
              className="group flex min-h-16 items-center gap-3 rounded-lg border border-line/[0.1] px-4 py-3 transition-colors hover:border-cyan/40"
            >
              <span className="min-w-0">
                <span className="label block">{next.label}</span>
                <span className="block font-medium leading-snug text-paper group-hover:text-cyan">{target.title}</span>
                {next.route && (
                  <span className="mt-0.5 block text-xs tabular-nums text-steel-400">
                    {next.route.completed} of {next.route.topics.length} lessons complete in {next.route.title}
                  </span>
                )}
              </span>
              <ArrowRight aria-hidden className="ml-auto size-4 shrink-0 text-steel-400 group-hover:text-cyan" />
            </Link>
          ) : (
            <p className="text-sm text-ok">Every lesson in this course is complete.</p>
          )}
          {certificates.map((c) => (
            <Link
              key={c.id}
              to={`/certificate/${c.id}`}
              className="flex min-h-11 pointer-coarse:min-h-12 items-center gap-2.5 rounded-lg border border-line/[0.1] px-4 py-2.5 text-sm text-paper transition-colors hover:border-cyan/40"
            >
              <Award aria-hidden className="size-4 shrink-0 text-amber" />
              <span>
                Certificate earned: <span className="font-medium">{c.title}</span>
              </span>
            </Link>
          ))}
          {next.skipped.length > 0 && (
            <p className="text-xs leading-relaxed text-steel-400">
              Still open earlier in this course:{' '}
              {next.skipped.map((t, i) => (
                <span key={t.id}>
                  {i > 0 && ', '}
                  <Link to={topicHref(t)} className="text-cyan underline-offset-4 hover:underline">
                    {t.title}
                  </Link>
                </span>
              ))}
            </p>
          )}
        </div>
      </div>
    </section>
  )
}
