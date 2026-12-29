import { ArrowRight, CircleCheck } from 'lucide-react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { displayPathTitle } from '@/features/home/homeData'
import type { PathProgress } from './paths'
import { topicHref } from '@/components/learning/labels'
import { usePreferences } from '@/stores/preferences'

interface PathActionProps {
  progress: PathProgress
  nextPath?: PathProgress
  started?: boolean
  /** Filled only where this is the page's main action; a list of courses would otherwise shout one per row. */
  primary?: boolean
}

/** Shared start, continue, and completion states for home and progress course cards. */
export function PathAction({ progress, nextPath, started = false, primary = false }: PathActionProps) {
  const { next } = progress
  const setCourseId = usePreferences((state) => state.setCourseId)

  if (next) {
    return (
      <Button asChild variant={primary ? 'default' : 'outline'} className="h-auto min-h-11 justify-between whitespace-normal py-2.5 text-left">
        <Link to={topicHref(next)} onClick={() => setCourseId(progress.path.id)}>
          <span>{started || progress.completed ? 'Continue with' : 'Start with'} {next.title}</span>
          <ArrowRight aria-hidden />
        </Link>
      </Button>
    )
  }

  return (
    <div role="status" className="flex flex-col items-start gap-2">
      <p className="inline-flex items-center gap-2 text-sm font-medium text-ok">
        <CircleCheck aria-hidden className="size-4" />
        {progress.missing ? 'All available lessons complete' : 'Course complete'}
      </p>
      {progress.missing > 0 && (
        <p className="text-xs text-steel-400">
          {progress.missing} more {progress.missing === 1 ? 'lesson is' : 'lessons are'} planned.
        </p>
      )}
      {nextPath?.next ? (
        <Button asChild variant="outline" className="h-auto min-h-10 justify-start whitespace-normal text-left">
          <Link to={topicHref(nextPath.next)} onClick={() => setCourseId(nextPath.path.id)}>
            <span>Start next course: {displayPathTitle(nextPath.path)}</span>
            <ArrowRight aria-hidden />
          </Link>
        </Button>
      ) : (
        <Link to="/learn" className="relative hit-area inline-flex min-h-10 items-center gap-1.5 text-sm text-cyan hover:underline">
          Browse all lessons <ArrowRight aria-hidden className="size-4" />
        </Link>
      )}
    </div>
  )
}
