/*
 * Adapted from Watermelon UI "onboarding-checklist" (MIT), see
 * THIRD_PARTY_NOTICES.md: a collapsible card whose header shows progress,
 * over a list of first steps. Each unfinished step is one link to where it is done. The steps and their evidence are
 * AutoVerse's own (checklist.ts); nothing here ticks anything itself.
 */
import { useId, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowRight, Check, ChevronDown, X } from 'lucide-react'
import { Link } from 'react-router'
import { topicHref } from '@/components/learning/labels'
import { Button } from '@/components/ui/button'
import { useStartTour } from '@/features/tour/useStartTour'
import { useCourseNextUp } from '@/features/course-navigation/useCourseNextUp'
import { topics } from '@/lib/content'
import { cn } from '@/lib/utils'
import { usePreferences } from '@/stores/preferences'
import { useProgress } from '@/stores/progress'
import { gettingStartedDone, gettingStartedSteps, type GettingStartedId } from './checklist'

const ROW = 'flex min-h-12 w-full items-center gap-3 rounded-lg px-3 py-2 text-left'
const ROW_ACTION = 'group outline-none transition-colors hover:bg-tint/[0.05] focus-visible:ring-2 focus-visible:ring-cyan'

function StepBody({ index, label, hint, done = false }: { index: number; label: string; hint?: string; done?: boolean }) {
  return (
    <>
      <span aria-hidden className={cn('grid size-5 shrink-0 place-items-center text-xs tabular-nums', done ? 'text-ok' : 'text-steel-400')}>
        {done ? <Check className="size-4" /> : index + 1}
      </span>
      <span className="min-w-0 flex-1">
        <span className={cn('block text-sm font-medium', done ? 'text-steel-400' : 'text-paper group-hover:text-cyan')}>
          {label}
          {done && <span className="sr-only"> (done)</span>}
        </span>
        {hint && <span className="block text-xs text-steel-400">{hint}</span>}
      </span>
      {!done && <ArrowRight aria-hidden className="size-4 shrink-0 text-steel-400 group-hover:text-cyan" />}
    </>
  )
}

/**
 * The first things worth doing, with where to do each. On the home page it
 * can be hidden (and goes away by itself once everything is done); on the
 * progress page it stays, folded away when complete.
 */
export function GettingStarted({ variant }: { variant: 'home' | 'page' }) {
  const bodyId = useId()
  const startTour = useStartTour()
  const tourStatus = usePreferences((p) => p.tourStatus)
  const dismissed = usePreferences((p) => p.checklistDismissed)
  const setDismissed = usePreferences((p) => p.setChecklistDismissed)
  const recent = useProgress((s) => s.recent)
  const lessons = useProgress((s) => s.lessons)
  const quizScores = useProgress((s) => s.quizScores)
  const completed = useProgress((s) => s.completed)
  const certificates = useProgress((s) => s.certificates)

  const steps = useMemo(
    () => gettingStartedSteps({ tourStatus, recent, lessons, quizScores, completed, certificates }),
    [tourStatus, recent, lessons, quizScores, completed, certificates],
  )
  const count = gettingStartedDone(steps)
  const allDone = count === steps.length
  // Open while there is something to do; the learner can fold it away.
  const [open, setOpen] = useState(!allDone)

  const next = useCourseNextUp()
  const lessonHref = next.topic ? topicHref(next.topic) : '/learn'
  const labLesson = topics.find((t) => t.labId)
  const where: Record<Exclude<GettingStartedId, 'tour'>, string> = {
    lesson: lessonHref,
    lab: labLesson ? topicHref(labLesson) : '/labs',
    quiz: `${lessonHref}${next.topic ? '#quiz' : ''}`,
    finish: lessonHref,
    certificate: '/progress#certificates',
  }

  if (variant === 'home' && (dismissed || allDone)) return null

  return (
    <section aria-labelledby={`${bodyId}-title`} data-testid="getting-started" className="panel @container overflow-hidden">
      <div className="flex items-center gap-2 p-1.5 sm:p-2">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls={bodyId}
          className="relative hit-area flex min-h-11 min-w-0 flex-1 items-center gap-3 rounded-lg px-3 text-left outline-none transition-colors hover:bg-tint/[0.03] focus-visible:ring-2 focus-visible:ring-cyan"
        >
          <ChevronDown aria-hidden className={cn('size-5 shrink-0 text-steel-400 transition-transform duration-300', open && 'rotate-180')} />
          <span id={`${bodyId}-title`} className="min-w-0 flex-1 text-base font-semibold text-paper">
            Getting started
          </span>
          <span className="shrink-0 text-xs tabular-nums text-steel-400">
            {count} of {steps.length} done
          </span>
        </button>
        {variant === 'home' && (
          <Button variant="ghost" size="icon" className="relative hit-area shrink-0 text-steel-400" aria-label="Hide Getting started" onClick={() => setDismissed(true)}>
            <X aria-hidden />
          </Button>
        )}
      </div>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={bodyId}
            key="body"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 34 }}
            className="overflow-hidden"
          >
            <ol className="grid grid-cols-1 border-t border-line/[0.06] p-2 @xl:grid-cols-2">
              {steps.map((s, i) => (
                <li key={s.id}>
                  {s.done ? (
                    <div className={ROW}>
                      <StepBody index={i} label={s.label} done />
                    </div>
                  ) : s.id === 'tour' ? (
                    <button type="button" onClick={startTour} className={cn(ROW, ROW_ACTION)}>
                      <StepBody index={i} label={s.label} hint={s.hint} />
                    </button>
                  ) : (
                    <Link to={where[s.id]} className={cn(ROW, ROW_ACTION)}>
                      <StepBody index={i} label={s.label} hint={s.hint} />
                    </Link>
                  )}
                </li>
              ))}
            </ol>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
