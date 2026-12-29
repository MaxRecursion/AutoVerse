import { Component, lazy, Suspense, type ErrorInfo, type ReactNode } from 'react'
import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import { topicHref } from '@/components/learning/labels'
import { getTopic } from '@/lib/content'
import { cn } from '@/lib/utils'
import { HeroAnnotations } from './HeroAnnotations'
import { HeroBlueprint } from './HeroBlueprint'

// three.js lives in this chunk; it starts loading as soon as the homepage renders.
const EngineHero = lazy(() => import('@/features/engine-lab/EngineHero'))

const ENGINE_LAB = '/labs/engine'
const STROKES = ['Intake', 'Compression', 'Power', 'Exhaust'] as const

/**
 * The homepage's live engine: EngineHero (its own store, autoplay unless
 * reduced motion, fixed camera, 2D section without WebGL). If the 3D chunk cannot load, a static drawing and
 * links to the lab take its place.
 */
export function HeroEngine({ className }: { className?: string }) {
  return (
    <figure className={cn('relative m-0', className)}>
      <div className="relative h-[clamp(300px,42svh,440px)] overflow-hidden rounded-xl border border-line/[0.08] bg-graphite-950 bg-blueprint">
        <HeroBoundary fallback={<HeroUnavailable />}>
          <Suspense fallback={<HeroLoading />}>
            <EngineHero />
            {/* Inside the boundary and Suspense: callouts appear with the model and go if it fails. */}
            <HeroAnnotations />
          </Suspense>
        </HeroBoundary>
      </div>

      <figcaption className="mt-2 flex flex-wrap items-center justify-between gap-x-6 gap-y-1 text-xs text-steel-400">
        <ol aria-label="The four strokes, in order" className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
          {STROKES.map((s, i) => (
            <li key={s} className="flex items-center gap-1.5">
              {i > 0 && <span aria-hidden>→</span>}
              {s}
            </li>
          ))}
        </ol>
        <Link to={ENGINE_LAB} className="relative hit-area inline-flex min-h-9 items-center gap-1 text-cyan underline-offset-4 hover:underline">
          Open the engine lab
          <ArrowRight aria-hidden className="size-3.5" />
        </Link>
      </figcaption>
    </figure>
  )
}

function HeroLoading() {
  return (
    <div className="relative grid h-full place-items-center" role="status">
      <HeroBlueprint className="absolute inset-0 m-auto h-[82%] w-auto opacity-35" />
      <span className="skeleton-delay relative">
        <span className="block rounded bg-graphite-950/70 px-2 py-1 text-xs text-steel-300">Loading the engine…</span>
      </span>
    </div>
  )
}

function HeroUnavailable() {
  const lesson = getTopic('four-stroke-cycle')
  return (
    <div className="relative flex h-full flex-col items-center justify-end gap-3 p-4 text-center">
      <HeroBlueprint className="absolute inset-x-0 top-4 mx-auto h-[62%] w-auto opacity-80" />
      <div className="panel relative max-w-sm px-4 py-3">
        <p className="text-sm text-paper">The live engine couldn’t start in this browser.</p>
        <p className="mt-1 text-xs leading-relaxed text-steel-400">
          The drawing shows a single-cylinder section: valves and spark plug at the top, the piston below, and the crank turning underneath.
        </p>
        <div className="mt-2 flex flex-wrap justify-center gap-x-4">
          <Link to={ENGINE_LAB} className="relative hit-area inline-flex min-h-9 items-center gap-1 text-sm text-cyan hover:underline">
            Try the engine lab <ArrowRight aria-hidden className="size-3.5" />
          </Link>
          {lesson && (
            <Link to={topicHref(lesson)} className="relative hit-area inline-flex min-h-9 items-center gap-1 text-sm text-steel-300 hover:text-paper">
              Read the lesson
            </Link>
          )}
        </div>
      </div>
    </div>
  )
}

/** Contains a failed chunk load or render error to the hero frame; the rest of the page is unaffected. */
class HeroBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error: unknown, info: ErrorInfo) {
    if (import.meta.env.DEV) console.warn('[home] engine hero unavailable', error, info.componentStack)
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}
