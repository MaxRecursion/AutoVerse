import { useId, useMemo, useRef } from 'react'
import { useLab, useLabStoreApi } from '@/components/three/LabContext'
import { selectActiveStepId } from '@/components/learning/labSync'
import { getTopic } from '@/lib/content'
import { DeeperLessons, ExplainHeading, LiveRow, LiveTable } from '@/components/three/ExplainParts'
import { cn } from '@/lib/utils'
import { usePreferences } from '@/stores/preferences'
import { planFor, summarizeStop, type BrakingPhase } from './braking'
import { paramsMatch, runScenario } from './brakingActions'
import { PHASE_LABEL, PHASE_SUMMARY, VALVE_LABEL, formatDecel, formatEnergy, formatMetres, formatPressure, formatSeconds, formatSlip, modeText } from './brakingText'
import { SCENARIOS, type ScenarioId } from './config'
import { StopChart } from './StopChart'
import { useBrakingFrame } from './useBrakingFrame'

/** Lessons whose steps are the single source of truth for this panel's text (disc brake first, then ABS). */
const STEP_TOPIC_IDS = ['disc-brakes', 'anti-lock-braking'] as const
/** Deeper lessons linked from the lab, in reading order. */
const DEEPER_TOPIC_IDS = ['brake-hydraulics', 'disc-brakes', 'anti-lock-braking', 'tyres-and-grip'] as const
/** Event cues offered as jump buttons (ids defined in config.ts). */
const EVENT_CUES = ['clamp', 'heat', 'grip-limit', 'abs-release', 'abs-reapply'] as const

const SCENARIO_BUTTONS: { id: ScenarioId; label: string; detail: string }[] = [
  { id: 'firmStop', label: 'Firm stop', detail: 'Dry, within grip' },
  { id: 'wetLock', label: 'Hard stop, no ABS', detail: 'Wet, wheel locks' },
  { id: 'wetAbs', label: 'Hard stop, ABS', detail: 'Wet, ABS cycles' },
]

const ALL_STEPS = () => STEP_TOPIC_IDS.flatMap((id) => getTopic(id)?.steps ?? [])

/**
 * Cue-synchronised explanation for the braking lab: the current phase (text
 * from the disc-brake and ABS lesson steps at the reader's level), scenario
 * and event buttons that drive the animation, the stop chart and summary, a
 * live state table and links to the deeper lessons.
 */
export function BrakingExplanation() {
  const steps = useMemo(() => ALL_STEPS(), [])
  const stepId = useLab((s) => selectActiveStepId(steps, s))
  const phase = (useLab((s) => s.cue) ?? 'rolling') as BrakingPhase
  const level = usePreferences((p) => p.level)
  const step = steps.find((st) => st.id === stepId)
  const titleId = useId()

  return (
    <div className="flex flex-col gap-5">
      <section aria-labelledby={titleId} data-testid="braking-phase-card">
        <h3 id={titleId} className="text-xl font-semibold text-paper" aria-live="polite">
          {step?.title ?? PHASE_LABEL[phase]}
        </h3>
        <StopProgress />
        <p className="mt-3 text-sm leading-relaxed text-steel-300">{step ? (level === 'technical' ? step.technical : step.beginner) : PHASE_SUMMARY[phase]}</p>
      </section>

      <ScenarioButtons />
      <StopSummaryCard />
      <LiveStateTable />
      <EventButtons />
      <DeeperLessons topicIds={DEEPER_TOPIC_IDS} />
    </div>
  )
}

/** Thin bar: how far through the braking event the timeline is (written per frame, no re-render). */
function StopProgress() {
  const bar = useRef<HTMLDivElement>(null)
  useBrakingFrame((st, plan) => {
    if (bar.current) bar.current.style.transform = `scaleX(${(st.t / plan.duration).toFixed(4)})`
  })
  return (
    <div className="mt-2 h-0.5 overflow-hidden rounded bg-tint/[0.07]" aria-hidden>
      <div ref={bar} className="h-full origin-left scale-x-0 bg-amber" />
    </div>
  )
}

function ScenarioButtons() {
  const store = useLabStoreApi()
  const params = useLab((s) => s.params)
  return (
    <div role="group" aria-label="Try a scenario" className="grid grid-cols-3 gap-1.5">
      {SCENARIO_BUTTONS.map((b) => {
        const active = paramsMatch(params, SCENARIOS[b.id])
        return (
          <button
            key={b.id}
            type="button"
            onClick={() => runScenario(store, SCENARIOS[b.id])}
            aria-pressed={active}
            className={cn(
              'flex min-h-12 flex-col items-start justify-center rounded-lg border px-2.5 py-1.5 text-left transition-colors',
              active ? 'border-amber/60 bg-amber/10 text-paper' : 'border-line/[0.08] text-steel-300 hover:border-cyan/40 hover:text-paper',
            )}
          >
            <span className="text-[13px] leading-tight font-medium">{b.label}</span>
            <span className="mt-0.5 text-xs leading-tight text-steel-400">{b.detail}</span>
          </button>
        )
      })}
    </div>
  )
}

function StopSummaryCard() {
  const params = useLab((s) => s.params)
  const plan = planFor(params)
  const summary = useMemo(() => summarizeStop(plan), [plan])
  const stats: [string, string][] = [
    ['Stop time', formatSeconds(summary.stopTime)],
    ['Distance', formatMetres(summary.stopDistance)],
    ['Peak braking', formatDecel(summary.peakDecel)],
    ['Disc heat', `+${Math.round(summary.discRiseK)} K`],
  ]
  return (
    <section aria-label="This stop" className="flex flex-col gap-3" data-testid="stop-summary">
      <ExplainHeading>This stop</ExplainHeading>
      <dl className="grid grid-cols-4 gap-2">
        {stats.map(([k, v]) => (
          <div key={k}>
            <dt className="text-xs text-steel-400">{k}</dt>
            <dd className="text-sm tabular-nums text-paper">{v}</dd>
          </div>
        ))}
      </dl>
      <p className="text-xs leading-snug text-steel-300">{modeText(plan)}</p>
      <StopChart />
    </section>
  )
}

type Cell = 'wheel' | 'valves' | 'master' | 'caliper' | 'brake' | 'tyre'

/** Live numbers, written straight to the DOM on every progress change (no React re-render per frame). */
function LiveStateTable() {
  const root = useRef<HTMLTableElement>(null)
  useBrakingFrame((st) => {
    const table = root.current
    if (!table) return
    const set = (k: Cell, text: string) => {
      const el = table.querySelector<HTMLElement>(`[data-cell="${k}"]`)
      if (el && el.textContent !== text) el.textContent = text
    }
    set('wheel', st.vehicleSpeed <= 1e-3 ? 'At rest' : st.wheelLocked ? 'Locked, sliding' : `Rolling, ${formatSlip(st.slip)} slip`)
    set('valves', VALVE_LABEL[st.absValve])
    set('master', formatPressure(st.masterPressurePa))
    set('caliper', formatPressure(st.caliperPressurePa))
    set('brake', formatEnergy(st.energyBrake))
    set('tyre', formatEnergy(st.energyTyre))
  })
  return (
    <LiveTable ref={root} testId="braking-live-state">
      <LiveRow label="Wheel">
        <span data-cell="wheel" />
      </LiveRow>
      <LiveRow label="ABS valves">
        <span data-cell="valves" />
      </LiveRow>
      <LiveRow label="Master cylinder">
        <span data-cell="master" className="tabular-nums" />
      </LiveRow>
      <LiveRow label="Caliper">
        <span data-cell="caliper" className="tabular-nums" />
      </LiveRow>
      <LiveRow label="Heat in brake" hint="disc and pads">
        <span data-cell="brake" className="tabular-nums" />
      </LiveRow>
      <LiveRow label="Heat in tyre" hint="sliding on the road">
        <span data-cell="tyre" className="tabular-nums" />
      </LiveRow>
    </LiveTable>
  )
}

function EventButtons() {
  const store = useLabStoreApi()
  const cues = useLab((s) => s.config.cues)
  return (
    <div role="group" aria-label="Jump to a moment" className="flex flex-wrap gap-1.5 pointer-coarse:gap-y-3">
      {EVENT_CUES.map((id) => {
        const c = cues.find((x) => x.id === id)
        return c ? (
          <button
            key={id}
            type="button"
            onClick={() => store.getState().seekCue(id)}
            className="relative hit-area min-h-9 rounded-md border border-line/[0.08] px-2.5 text-xs text-steel-300 transition-colors hover:border-cyan/40 hover:text-paper"
          >
            {c.label}
          </button>
        ) : null
      })}
    </div>
  )
}
