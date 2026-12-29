import { useId } from 'react'
import { ChevronRight } from 'lucide-react'
import { useLab, useLabStoreApi } from '@/components/three/LabContext'
import { getComponent, getTopic } from '@/lib/content'
import { DeeperLessons, ExplainHeading, LiveRow, LiveTable } from '@/components/three/ExplainParts'
import { cn } from '@/lib/utils'
import { usePreferences } from '@/stores/preferences'
import { CLUTCH_CUES, PARAM, TRANSMISSION_CUES } from './config'
import { FINAL_DRIVE_RATIO, clutchState, gearKind, type ClutchState } from './gearbox'
import { CLUTCH_STATE_LABEL, CLUTCH_SUMMARY, GEAR_NAME, GEAR_SUMMARY, formatKw, formatMultiplication, formatPercent, formatRatio, formatRoadSpeed, formatRpm, formatTorque, trainExpression } from './gearboxText'
import { powerPathParts } from './powerPath'
import { useDriveState, useTransmissionParams } from './useTransmission'

/** Lessons whose steps are the single source of truth for this panel's text. */
const GEARBOX_TOPIC_ID = 'manual-gearbox'
const CLUTCH_TOPIC_ID = 'clutch'
/** Deeper lessons linked from the lab, in reading order. */
const DEEPER_TOPIC_IDS = ['manual-gearbox', 'clutch', 'gear-ratios', 'torque-and-power', 'automatic-transmission', 'differential'] as const

const CLUTCH_CUE_IDS: readonly string[] = Object.values(CLUTCH_CUES)

/** Pedal shortcuts (the clutch cues' pedal positions), offered without changing the selected gear. */
const PEDAL_SHORTCUTS: { state: ClutchState; label: string; cue: string }[] = [
  { state: 'engaged', label: 'Foot off', cue: CLUTCH_CUES.engaged },
  { state: 'slipping', label: 'Slipping', cue: CLUTCH_CUES.slip },
  { state: 'biting', label: 'Bite point', cue: CLUTCH_CUES.bite },
  { state: 'disengaged', label: 'Pedal down', cue: CLUTCH_CUES.down },
]

const cuePedal = (cueId: string): number => {
  const v = TRANSMISSION_CUES.find((c) => c.id === cueId)?.params?.[PARAM.clutch]
  return typeof v === 'number' ? v : 0
}

/**
 * Cue-synchronised explanation for the gearbox lab: the selected gear (text
 * from the manual-gearbox lesson steps) or, while the pedal is down, the
 * clutch state (text from the clutch lesson), the live power path, the tooth
 * arithmetic, pedal shortcuts, a live numbers table and deeper lessons.
 */
export function TransmissionExplanation() {
  const cue = useLab((s) => s.cue)
  const level = usePreferences((p) => p.level)
  const p = useTransmissionParams()
  const d = useDriveState()
  const titleId = useId()

  const clutchCue = cue !== null && CLUTCH_CUE_IDS.includes(cue)
  const topic = getTopic(clutchCue ? CLUTCH_TOPIC_ID : GEARBOX_TOPIC_ID)
  const step = topic?.steps.find((st) => st.cue === cue)
  const state = clutchState(p.clutch)
  const title = step?.title ?? (clutchCue ? CLUTCH_STATE_LABEL[state] : GEAR_NAME[p.gear])
  const text = step ? (level === 'technical' ? step.technical : step.beginner) : clutchCue ? CLUTCH_SUMMARY[state] : GEAR_SUMMARY[p.gear]

  return (
    <div className="flex flex-col gap-5">
      <section aria-labelledby={titleId} data-testid="transmission-cue-card">
        <h3 id={titleId} className="text-xl font-semibold text-paper" aria-live="polite">
          {title}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-steel-300">{text}</p>
        {clutchCue && (
          <p className="mt-2 text-xs tabular-nums leading-relaxed text-steel-400">
            {formatPercent(d.torqueFraction)} of engine torque passed on. Selected gear: <span className="text-paper">{GEAR_NAME[p.gear]}</span>. {GEAR_SUMMARY[p.gear]}
          </p>
        )}
      </section>

      <PowerPath />
      <ToothArithmetic />
      <PedalShortcuts current={state} />
      <LiveNumbers />
      <DeeperLessons topicIds={DEEPER_TOPIC_IDS} />
    </div>
  )
}

function PowerPath() {
  const store = useLabStoreApi()
  const selectedId = useLab((s) => s.selectedId)
  const p = useTransmissionParams()
  const d = useDriveState()
  const parts = powerPathParts(p.gear)
  // With the clutch released nothing carries torque (as in the 3D glow and the schematic), so every step is greyed.
  const released = d.torqueFraction <= 0

  return (
    <section aria-label="Power path" data-testid="transmission-power-path">
      <ExplainHeading className="mb-1.5">Power path</ExplainHeading>
      {parts.length === 0 ? (
        <p className="text-sm text-steel-400">No power path: every synchro collar is centred, so no gear is locked to the mainshaft and the output is free.</p>
      ) : (
        <>
          <ol className="flex flex-wrap items-center gap-1 pointer-coarse:gap-y-3">
            {parts.map((id, i) => (
              <li key={id} className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => store.getState().select(selectedId === id ? null : id)}
                  aria-pressed={selectedId === id}
                  className={cn(
                    'relative hit-area min-h-9 rounded-md border px-2 text-xs transition-colors',
                    !released ? 'border-amber/40 bg-amber/[0.08] text-paper hover:border-amber' : 'border-line/[0.08] text-steel-500 hover:text-steel-300',
                    selectedId === id && 'border-cyan text-cyan',
                  )}
                >
                  {getComponent(id)?.name ?? id}
                </button>
                {i < parts.length - 1 && <ChevronRight className="size-3.5 text-steel-500" aria-hidden />}
              </li>
            ))}
          </ol>
          {released && (
            <p className="mt-1.5 text-xs text-steel-400">
              The clutch is released: the flywheel and pressure plate still spin with the engine, but no torque reaches the disc, so nothing on this path is loaded.
            </p>
          )}
        </>
      )}
    </section>
  )
}

function ToothArithmetic() {
  const p = useTransmissionParams()
  const d = useDriveState()
  const kind = gearKind(p.gear)
  return (
    <section aria-label="Ratio arithmetic">
      <ExplainHeading>Ratio from tooth counts</ExplainHeading>
      <p className="mt-1 text-sm tabular-nums text-paper" data-testid="transmission-ratio-expression">
        {d.ratio === null ? 'Neutral has no ratio' : `${trainExpression(p.gear)} = ${formatRatio(d.ratio)}`}
      </p>
      {d.overallRatio !== null && (
        <p className="mt-1 text-xs tabular-nums text-steel-400">
          × final drive {FINAL_DRIVE_RATIO.toFixed(2)} = {formatRatio(d.overallRatio)} overall
        </p>
      )}
      <p className="mt-2 text-xs leading-relaxed text-steel-400">
        {kind === 'indirect' && 'Each pair: driven teeth ÷ driver teeth. Two pairs in a row multiply.'}
        {kind === 'direct' && 'No teeth carry the load: the collar locks the input pinion straight to the mainshaft.'}
        {kind === 'reverse' && 'The idler adds a third mesh, which flips the direction. Its own teeth cancel out of the ratio.'}
        {kind === 'neutral' && 'Select a gear to see how its tooth counts set the ratio.'}
      </p>
    </section>
  )
}

function PedalShortcuts({ current }: { current: ClutchState }) {
  const store = useLabStoreApi()
  return (
    <div role="group" aria-label="Clutch pedal positions" className="grid grid-cols-2 gap-1.5 pointer-coarse:gap-2 sm:grid-cols-4 lg:grid-cols-2">
      {PEDAL_SHORTCUTS.map((s) => (
        <button
          key={s.cue}
          type="button"
          aria-pressed={current === s.state}
          onClick={() => store.getState().setParam(PARAM.clutch, cuePedal(s.cue))}
          className={cn(
            'relative hit-area min-h-10 rounded-lg border px-2.5 text-left text-sm transition-colors',
            current === s.state ? 'border-amber/60 bg-amber/10 text-paper' : 'border-line/[0.08] text-steel-300 hover:border-cyan/40 hover:text-paper',
          )}
        >
          {s.label}
          <span className="block text-xs text-steel-400">{CLUTCH_STATE_LABEL[s.state]}</span>
        </button>
      ))}
    </div>
  )
}

function LiveNumbers() {
  const d = useDriveState()
  return (
    <LiveTable testId="transmission-live-state">
      <LiveRow label="Engine speed">{formatRpm(d.engineRpm)}</LiveRow>
      <LiveRow label="Gearbox input" hint="after the clutch">
        {formatRpm(d.inputRpm)}
      </LiveRow>
      <LiveRow label="Output shaft">{formatRpm(d.outputRpm)}</LiveRow>
      <LiveRow label="Torque in → out">
        {formatTorque(d.inputTorqueNm)} → {formatTorque(d.outputTorqueNm)}
      </LiveRow>
      <LiveRow label="Torque multiplication">{formatMultiplication(d.torqueMultiplication)}</LiveRow>
      <LiveRow label="Power in → out" hint={d.efficiency > 0 ? `${formatPercent(d.efficiency)} efficient` : undefined}>
        {formatKw(d.inputPowerKw)} → {formatKw(d.outputPowerKw)}
      </LiveRow>
      <LiveRow label="Clutch heat" hint="slip losses">
        {formatKw(d.clutchHeatKw)}
      </LiveRow>
      <LiveRow label="Road speed" hint={`final drive ${FINAL_DRIVE_RATIO}, 0.31 m tyre`}>
        {formatRoadSpeed(d.roadSpeedKmh)}
      </LiveRow>
    </LiveTable>
  )
}
