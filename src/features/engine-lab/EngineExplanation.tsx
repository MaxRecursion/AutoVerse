import { useId, useRef } from 'react'
import { useLab, useLabStoreApi } from '@/components/three/LabContext'
import { getTopic } from '@/lib/content'
import { DeeperLessons, LiveRow, LiveTable } from '@/components/three/ExplainParts'
import { cn } from '@/lib/utils'
import { usePreferences } from '@/stores/preferences'
import { STROKES, crankAngleFromProgress, strokeIndex, type StrokeId } from './kinematics'
import { EVENT_LABEL, STROKE_SUMMARY, engineEventAt, formatCamDegrees, formatDegrees, gasStateLabel, pistonMotionLabel, strokeRange, valveStateLabel } from './engineText'
import { useEngineFrame } from './useEngineFrame'

/** The lesson whose steps are the single source of truth for this panel's text. */
const CYCLE_TOPIC_ID = 'four-stroke-cycle'
/** Deeper lessons linked from the lab, in reading order. */
const DEEPER_TOPIC_IDS = ['four-stroke-cycle', 'pistons-and-crankshaft', 'valves-and-camshaft', 'spark-ignition'] as const
/** Event cues offered as jump buttons (ids defined in config.ts). */
const EVENT_CUES = ['overlap', 'bdc', 'spark', 'tdc'] as const

/**
 * Cue-synchronised explanation for the engine lab: the current stroke (text
 * from the four-stroke-cycle lesson steps at the reader's level), callouts for
 * the spark and valve overlap, stroke / event jump buttons that drive the
 * animation, a live state table and links to the deeper lessons.
 */
export function EngineExplanation() {
  const cue = useLab((s) => s.cue) as StrokeId | null
  const event = useLab((s) => engineEventAt(crankAngleFromProgress(s.progress)))
  const level = usePreferences((p) => p.level)
  const steps = getTopic(CYCLE_TOPIC_ID)?.steps ?? []
  const stroke: StrokeId = cue ?? 'intake'
  const step = steps.find((st) => st.cue === stroke)
  const eventStep = event ? steps.find((st) => st.cue === event) : undefined
  const textFor = (st: { beginner: string; technical: string }) => (level === 'technical' ? st.technical : st.beginner)
  const titleId = useId()

  return (
    <div className="flex flex-col gap-5">
      <section aria-labelledby={titleId} data-testid="engine-stroke-card">
        <h3 id={titleId} className="text-xl font-semibold text-paper" aria-live="polite">
          {step?.title ?? `${STROKES[strokeIndex(stroke)].label} stroke`}
        </h3>
        <StrokeProgress />
        <p className="mt-3 text-sm leading-relaxed text-steel-300">{step ? textFor(step) : STROKE_SUMMARY[stroke]}</p>

        {event && (
          <div className="mt-3 rounded-lg bg-amber/[0.08] p-3" data-testid="engine-event">
            <p className="text-sm font-medium text-paper">{eventStep?.title ?? EVENT_LABEL[event]}</p>
            {eventStep && <p className="mt-1 text-sm leading-relaxed text-steel-300">{textFor(eventStep)}</p>}
          </div>
        )}
      </section>

      <StrokeButtons current={stroke} />
      <LiveStateTable />
      <DeeperLessons topicIds={DEEPER_TOPIC_IDS} />
    </div>
  )
}

/** Thin bar showing how far through the current stroke the piston is (written per frame, no re-render). */
function StrokeProgress() {
  const bar = useRef<HTMLDivElement>(null)
  useEngineFrame((s) => {
    if (bar.current) bar.current.style.transform = `scaleX(${(s.crankDeg % 180) / 180})`
  })
  return (
    <div className="mt-2 h-0.5 overflow-hidden rounded bg-tint/[0.07]" aria-hidden>
      <div ref={bar} className="h-full origin-left bg-amber" />
    </div>
  )
}

function StrokeButtons({ current }: { current: StrokeId }) {
  const store = useLabStoreApi()
  const cues = useLab((s) => s.config.cues)
  const seek = (id: string) => store.getState().seekCue(id)
  return (
    <div className="flex flex-col gap-2">
      <div role="group" aria-label="Jump to a stroke" className="grid grid-cols-2 gap-1.5">
        {STROKES.map((s, i) => {
          const active = s.id === current
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => seek(s.id)}
              aria-pressed={active}
              className={cn(
                'flex min-h-12 flex-col items-start justify-center rounded-lg border px-2.5 py-1.5 text-left transition-colors',
                active ? 'border-amber/60 bg-amber/10 text-paper' : 'border-line/[0.08] text-steel-300 hover:border-cyan/40 hover:text-paper',
              )}
            >
              <span className="text-sm font-medium">
                {i + 1}. {s.label}
              </span>
              <span className="text-xs tabular-nums text-steel-400">{strokeRange(s.id)}</span>
            </button>
          )
        })}
      </div>
      <div role="group" aria-label="Jump to an event" className="flex flex-wrap gap-1.5 pointer-coarse:gap-y-3">
        {EVENT_CUES.map((id) => {
          const c = cues.find((x) => x.id === id)
          return c ? (
            <button
              key={id}
              type="button"
              onClick={() => seek(id)}
              className="relative hit-area min-h-9 rounded-md border border-line/[0.08] px-2.5 text-xs text-steel-300 transition-colors hover:border-cyan/40 hover:text-paper"
            >
              {c.label}
            </button>
          ) : null
        })}
      </div>
    </div>
  )
}

type Cell = 'crank' | 'cam' | 'piston' | 'intake' | 'exhaust' | 'spark' | 'gas' | 'pressure'

/** Live numbers, written straight to the DOM on every progress change (no React re-render per frame). */
function LiveStateTable() {
  const root = useRef<HTMLTableElement>(null)
  useEngineFrame((s) => {
    const table = root.current
    if (!table) return
    const set = (k: Cell, text: string) => {
      const el = table.querySelector<HTMLElement>(`[data-cell="${k}"]`)
      if (el && el.textContent !== text) el.textContent = text
    }
    const bar = (k: 'intake' | 'exhaust', fraction: number) => {
      const el = table.querySelector<HTMLElement>(`[data-bar="${k}"]`)
      if (el) el.style.transform = `scaleX(${fraction})`
    }
    set('crank', formatDegrees(s.crankDeg))
    set('cam', formatCamDegrees(s.camDeg))
    set('piston', pistonMotionLabel(s.motion))
    set('intake', valveStateLabel(s.intakeOpen))
    set('exhaust', valveStateLabel(s.exhaustOpen))
    set('spark', s.spark > 0 ? 'Firing' : 'Off')
    set('gas', gasStateLabel(s))
    set('pressure', `${s.pressureBar.toFixed(s.pressureBar < 10 ? 1 : 0)} bar`)
    bar('intake', s.intakeOpen)
    bar('exhaust', s.exhaustOpen)
  })

  return (
    <LiveTable ref={root} testId="engine-live-state">
      <LiveRow label="Crank angle">
        <span data-cell="crank" className="tabular-nums text-paper" />
      </LiveRow>
      <LiveRow label="Camshaft angle" hint="half crank speed">
        <span data-cell="cam" className="tabular-nums text-paper" />
      </LiveRow>
      <LiveRow label="Piston">
        <span data-cell="piston" />
      </LiveRow>
      <LiveRow label="Intake valve">
        <ValueWithBar cell="intake" colour="bg-cyan" />
      </LiveRow>
      <LiveRow label="Exhaust valve">
        <ValueWithBar cell="exhaust" colour="bg-amber" />
      </LiveRow>
      <LiveRow label="Spark">
        <span data-cell="spark" />
      </LiveRow>
      <LiveRow label="Cylinder">
        <span data-cell="gas" />
      </LiveRow>
      <LiveRow label="Pressure" hint="illustrative model">
        <span data-cell="pressure" className="tabular-nums" />
      </LiveRow>
    </LiveTable>
  )
}

function ValueWithBar({ cell, colour }: { cell: 'intake' | 'exhaust'; colour: string }) {
  return (
    <span className="inline-flex items-center justify-end gap-2">
      <span className="h-1 w-14 overflow-hidden rounded bg-tint/[0.07]" aria-hidden>
        <span data-bar={cell} className={cn('block h-full w-full origin-left', colour)} style={{ transform: 'scaleX(0)' }} />
      </span>
      <span data-cell={cell} className="min-w-[5.5rem] tabular-nums" />
    </span>
  )
}
