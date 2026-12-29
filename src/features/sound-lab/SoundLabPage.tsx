import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, type KeyboardEvent } from 'react'
import { ExternalLink, Gauge, Play, RotateCcw, Square } from 'lucide-react'
import { Link, useSearchParams } from 'react-router'
import { Breadcrumbs } from '@/components/layout/Breadcrumbs'
import { useDocumentTitle } from '@/components/learning/useDocumentTitle'
import { Button } from '@/components/ui/button'
import { Slider } from '@/components/ui/slider'
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery'
import { cn } from '@/lib/utils'
import { bankOf, cylinderGroups, DEFAULT_ENGINE_ID, engines, getEngine, soundLabReference, soundLabSources, type EngineSpec } from './engines'
import { createFrameBus, rotationSense, VISUAL_SLOWDOWN, type EngineFrame } from './animation'
import { bankGaps, describeIntervals, evenFiringSplit, firingEvents, firingFrequency, isEvenFiring, pairedVIntervals } from './firing'
import { FiringRing } from './FiringRing'
import { CylinderLayout } from './CylinderLayout'
import { LiveText } from './LiveText'
import { Oscilloscope } from './Oscilloscope'
import { audioSupported, buildSynthConfig, EngineSound } from './synth'
import { Tachometer } from './Tachometer'
import { useEngineFrames } from './useEngineFrames'

export const SOUND_LAB_TITLE = 'Engine Sound Lab: Inline-3 to V10 Simulator'

/** Range of the bank-angle experiment. */
const BANK_MIN = 45
const BANK_MAX = 120
const EngineCutaway = lazy(() => import('./EngineCutaway'))

/**
 * /sound-lab — hear production engines from three to ten cylinders, built
 * from their real firing gaps, firing orders and bank layouts. Audio is
 * created only after the reader presses play.
 */
export default function SoundLabPage() {
  useDocumentTitle(SOUND_LAB_TITLE)
  const [params, setParams] = useSearchParams()
  const spec = getEngine(params.get('engine') ?? '') ?? getEngine(DEFAULT_ENGINE_ID)!
  // Owned here so switching engines keeps the audio running.
  const sound = useSoundEngine()

  return <SoundLab key={spec.id} spec={spec} sound={sound} onPick={(id) => setParams({ engine: id }, { replace: true, preventScrollReset: true })} />
}

type SoundEngineHandle = ReturnType<typeof useSoundEngine>

function SoundLab({ spec, sound, onPick }: { spec: EngineSpec; sound: SoundEngineHandle; onPick: (id: string) => void }) {
  const reduced = usePrefersReducedMotion()
  const [rpm, setRpm] = useState(Math.round(spec.idleRpm * 1.5))
  const [throttle, setThrottle] = useState(0.35)
  const [revving, setRevving] = useState(false)
  const [bankAngle, setBankAngle] = useState(spec.pairedV?.bankAngle ?? spec.bankAngle)
  const [split, setSplit] = useState(spec.pairedV?.split ?? 0)

  const modified = !!spec.pairedV && (bankAngle !== spec.pairedV.bankAngle || split !== spec.pairedV.split)
  const intervals = useMemo(
    () => (spec.pairedV ? pairedVIntervals(spec.cylinders, bankAngle, split, spec.pairedV.startWithPair) : spec.intervals),
    [spec, bankAngle, split],
  )
  const events = useMemo(() => firingEvents(intervals, spec.order, bankOf(spec)), [intervals, spec])
  const config = useMemo(() => buildSynthConfig(spec, intervals), [spec, intervals])
  // The crank turns the same way in every drawing of this engine, set by its production firing order.
  const sense = useMemo(() => rotationSense(spec, firingEvents(spec.intervals, spec.order, bankOf(spec))), [spec])
  const drawnBank = spec.layout === 'inline' ? 0 : spec.layout === 'flat' ? 180 : bankAngle
  // One frame loop moves every diagram, at the engine speed the synthesiser reports.
  const bus = useMemo(() => createFrameBus(), [])
  const animating = sound.running && !reduced
  useEngineFrames(bus, { running: sound.running, reduced, events, bank: drawnBank, telemetry: sound.telemetry })
  const pulsesText = useCallback((frame: EngineFrame) => `${Math.round(firingFrequency(spec.cylinders, frame.rpm))} per second`, [spec.cylinders])
  const targetRpm = revving ? Math.round(spec.redlineRpm * 1.03) : rpm
  const targetThrottle = revving ? 1 : throttle

  // Keep the running synth in step with the controls.
  useEffect(() => {
    sound.configure(config)
  }, [sound, config])
  useEffect(() => {
    sound.setRpm(targetRpm)
  }, [sound, targetRpm])
  useEffect(() => {
    sound.setThrottle(targetThrottle)
  }, [sound, targetThrottle])

  const toggle = () => (sound.running ? sound.stop() : sound.start(config, targetRpm, targetThrottle))
  const revKey = (down: boolean) => (e: KeyboardEvent) => {
    if (e.key !== ' ' && e.key !== 'Enter') return
    e.preventDefault()
    if (!e.repeat) setRevving(down)
  }

  const evenSplit = spec.pairedV ? evenFiringSplit(spec.cylinders, bankAngle) : 0
  // Wide enough that "Make it fire evenly" lands inside the slider at every bank angle it offers.
  const splitMin = Math.min(-45, evenFiringSplit(spec.cylinders, BANK_MAX))
  const splitMax = Math.max(45, evenFiringSplit(spec.cylinders, BANK_MIN))
  const pattern = describeIntervals(intervals)

  return (
    <div className="mx-auto max-w-[1400px] px-4 pb-12 pt-4 sm:px-6">
      <Breadcrumbs items={[{ label: 'Labs', to: '/labs' }, { label: 'Engine Sound Lab' }]} />
      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-paper sm:text-3xl">Engine Sound Lab</h1>
        <details className="mt-1 max-w-4xl text-sm">
          <summary className="relative hit-area w-fit cursor-pointer py-1 text-xs text-steel-400 hover:text-paper">Synthesised sound: how it is made</summary>
          <p className="mt-1 text-sm leading-relaxed text-steel-300">
            Firing times, firing orders and exhaust banks come from the real engines. The tone is tuned by ear, and rpm ranges are representative.
            Use headphones to hear separate exhaust banks on the left and right.
          </p>
        </details>
      </header>

      <div className="mt-4 grid grid-cols-1 items-start gap-3 lg:grid-cols-[200px_minmax(0,1fr)]">
        <EnginePicker current={spec.id} onPick={onPick} />

        <section aria-labelledby="engine-heading" className="sound-engine min-w-0">
          <div className="sound-bento" data-testid="engine-workspace">
            <div className="sound-bento-identity panel space-y-3 p-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 id="engine-heading" className="text-xl font-semibold text-paper sm:text-2xl">
                    {spec.name}
                  </h2>
                  <p className="mt-1 text-sm text-steel-300">{spec.engine}</p>
                  <p className="mt-1 text-xs text-steel-400">{spec.cars.join(', ')}</p>
                </div>
                <div role="group" aria-label="Engine playback controls" className="grid w-full max-w-[240px] shrink-0 grid-cols-[72px_minmax(0,1fr)] items-center gap-2 sm:w-[240px]">
                  <Tachometer bus={bus} redlineRpm={spec.redlineRpm} reduced={reduced} />
                  <div className="flex min-w-0 flex-col gap-2">
                    <Button size="sm" className="h-8 w-full min-w-0 px-2 text-xs pointer-coarse:h-11" onClick={toggle} disabled={!sound.supported || sound.loading} data-testid="sound-lab-start" aria-pressed={sound.running}>
                      {sound.running ? <Square aria-hidden /> : <Play aria-hidden />}
                      {sound.loading ? 'Starting…' : sound.running ? 'Stop engine' : 'Start engine'}
                    </Button>
                    <Button
                      variant="outline"
                      className={cn('h-8 w-full min-w-0 select-none touch-none px-2 text-xs pointer-coarse:h-11', revving && 'border-amber/60 text-amber')}
                      aria-pressed={revving}
                      onPointerDown={() => setRevving(true)}
                      onPointerUp={() => setRevving(false)}
                      onPointerLeave={() => setRevving(false)}
                      onPointerCancel={() => setRevving(false)}
                      onKeyDown={revKey(true)}
                      onKeyUp={revKey(false)}
                      onBlur={() => setRevving(false)}
                    >
                      <Gauge aria-hidden /> Hold to rev
                    </Button>
                  </div>
                </div>
              </div>
              {!sound.supported && <p className="rounded-md border border-amber/30 bg-amber/[0.06] p-3 text-sm text-paper">This browser cannot run the audio synthesiser: it needs Web Audio worklets on a secure (https) page. The diagrams still work.</p>}
              {sound.error && <p className="rounded-md border border-amber/30 bg-amber/[0.06] p-3 text-sm text-paper" role="alert">{sound.error}</p>}

              <div className="grid grid-cols-2 gap-6 border-t border-line/[0.08] pt-3">
                <Control label="Speed" value={`${rpm.toLocaleString('en-GB')} rpm`}>
                  <Slider value={[rpm]} min={spec.idleRpm} max={spec.redlineRpm} step={50} onValueChange={([v]) => setRpm(v!)} aria-label="Engine speed in rpm" data-testid="sound-lab-rpm" />
                </Control>
                <Control label="Throttle" value={`${Math.round(throttle * 100)}%`}>
                  <Slider value={[throttle * 100]} min={0} max={100} step={1} onValueChange={([v]) => setThrottle(v! / 100)} aria-label="Throttle opening in percent" />
                </Control>
              </div>
            </div>
            <div className="sound-bento-model min-w-0">
              <Suspense fallback={<div className="grid min-h-[320px] place-items-center rounded-xl border border-line/[0.08] bg-graphite-950/60 p-5 text-center text-steel-400" role="status">Loading 3D model…</div>}>
                <EngineCutaway spec={spec} events={events} bankAngle={bankAngle} sense={sense} bus={bus} running={sound.running} reduced={reduced} />
              </Suspense>
            </div>
            <section aria-labelledby="engine-data-heading" className="panel flex min-w-0 flex-col gap-3 p-3" data-testid="engine-data-card">
              <h3 id="engine-data-heading" className="text-sm font-semibold text-paper">Engine data</h3>
              <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
                <Fact label="Firing order" value={spec.order ? spec.order.join('-') : 'Not confirmed'} numeric />
                <Fact label="Firing gaps" value={pattern} testId="sound-lab-intervals" />
                {spec.layout !== 'inline' && (
                  <>
                    <Fact label={spec.separateBanks ? 'Left exhaust gaps' : 'Bank A gaps'} value={`${bankGaps(events, 'A').join(', ')}°`} numeric />
                    <Fact label={spec.separateBanks ? 'Right exhaust gaps' : 'Bank B gaps'} value={`${bankGaps(events, 'B').join(', ')}°`} numeric />
                  </>
                )}
                <Fact label="Firing pulses" numeric>
                  <LiveText bus={bus} fallback={`${Math.round(firingFrequency(spec.cylinders, targetRpm))} per second`} format={pulsesText} />
                </Fact>
                <Fact label="Exhaust" value={spec.separateBanks ? 'One per bank' : 'Shared'} />
                <Fact label="Rpm range" value={`${spec.idleRpm.toLocaleString('en-GB')}–${spec.redlineRpm.toLocaleString('en-GB')} rpm`} numeric />
              </dl>
              <figure className="flex flex-col gap-2 border-t border-line/[0.08] pt-3">
                <Oscilloscope bus={bus} events={events} config={config} reduced={reduced} />
                <figcaption className="text-xs leading-relaxed text-steel-400">
                  {sound.running
                    ? 'Exhaust pressure over one 720° cycle. Faint lines mark each firing.'
                    : 'Exhaust pulses over one 720° cycle, one per firing. Start the engine to see the live pressure.'}
                </figcaption>
              </figure>
            </section>
          </div>

          <div className={cn('mt-3 grid items-start gap-3', spec.pairedV ? 'sound-bento-secondary' : 'grid-cols-1')}>
            <section aria-labelledby="engine-rhythm-heading" className="panel min-w-0 space-y-3 p-3">
              <h3 id="engine-rhythm-heading" className="text-sm font-semibold text-paper">Firing rhythm</h3>
              <div className="grid grid-cols-1 items-center gap-3 sm:grid-cols-[144px_minmax(0,1fr)]">
                <div className="mx-auto w-full max-w-[144px]">
                  <FiringRing events={events} bus={bus} reduced={reduced} />
                  <p className="mt-1 text-center text-xs text-steel-400">
                    {animating ? `Slowed ${VISUAL_SLOWDOWN}×` : sound.running ? 'Still view (reduced motion)' : 'Stopped'}
                  </p>
                </div>
                <p className="text-sm leading-relaxed text-steel-300">{spec.character}</p>
              </div>
              <details className="border-t border-line/[0.08] pt-1">
                <summary className="relative hit-area min-h-9 cursor-pointer py-2 text-sm font-medium text-steel-300">Piston timing diagram</summary>
                <div className="mt-3"><CylinderLayout spec={spec} events={events} bankAngle={bankAngle} sense={sense} bus={bus} animating={animating} /></div>
              </details>
            </section>
            {spec.pairedV && (
              <section aria-labelledby="experiment-heading" className="panel min-w-0 p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 id="experiment-heading" className="text-sm font-semibold text-paper">
                    Change the V
                  </h3>
                  {modified && <span className="rounded-full border border-amber/40 px-2 py-0.5 text-xs text-amber">Differs from production</span>}
                </div>
                <p className="mt-2 text-sm leading-relaxed text-steel-400">
                  Even firing needs a {Math.round(720 / spec.cylinders)}° gap. With {bankAngle}° banks that takes a crankpin split of{' '}
                  <span className="tabular-nums text-paper">{evenSplit > 0 ? '+' : ''}{evenSplit}°</span>.
                </p>
                <div className="mt-3 grid grid-cols-2 gap-6">
                  <Control label="Bank angle" value={`${bankAngle}°`}>
                    <Slider value={[bankAngle]} min={BANK_MIN} max={BANK_MAX} step={1} onValueChange={([v]) => setBankAngle(v!)} aria-label="Bank angle in degrees" />
                  </Control>
                  <Control label="Crankpin split" value={`${split > 0 ? '+' : ''}${split}°`}>
                    <Slider value={[split]} min={splitMin} max={splitMax} step={1} onValueChange={([v]) => setSplit(v!)} aria-label="Crankpin split in degrees" />
                  </Control>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button variant="outline" size="sm" className="h-9" onClick={() => setSplit(evenSplit)} disabled={isEvenFiring(intervals)}>
                    Make it fire evenly
                  </Button>
                  <Button variant="ghost" size="sm" className="h-9" onClick={() => { setBankAngle(spec.pairedV!.bankAngle); setSplit(spec.pairedV!.split) }} disabled={!modified}>
                    <RotateCcw aria-hidden /> Back to production
                  </Button>
                </div>
              </section>
            )}
          </div>

          <p className="sr-only" role="status" aria-live="polite">
            {spec.name}: firing {pattern}.{modified ? ' Experimental settings.' : ''}
          </p>
        </section>
      </div>

      <section aria-labelledby="listen-heading" className="mt-4">
        <h2 id="listen-heading" className="text-base font-semibold text-paper">Compare two engines</h2>
        <ul className="mt-3 grid grid-cols-1 gap-3 text-steel-300 lg:grid-cols-3">
          <Compare a="v8-cross" b="v8-flat" onPick={onPick}>
            Same cylinders and 90° banks. Only the crank changes, and with it what each exhaust pipe hears.
          </Compare>
          <Compare a="v10-gallardo-even" b="v10-audi-52" onPick={onPick}>
            The Gallardo’s 5.0 split its crankpins to fire evenly. The later 5.2 went back to shared pins and 54°/90° gaps.
          </Compare>
          <Compare a="v10-lfa" b="v10-viper" onPick={onPick}>
            72° banks fire a V10 evenly. 90° banks with shared pins cannot.
          </Compare>
        </ul>
      </section>

      <div className="mt-8 grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <section aria-labelledby="sources-heading" className="min-w-0">
          <h2 id="sources-heading" className="text-base font-semibold text-paper">Sources</h2>
          <p className="mt-1 text-sm text-steel-400">
            Cylinder numbers follow each maker’s own scheme. Firings are labelled by bank where the firing order is not confirmed. Inspired by{' '}
            <a href={soundLabReference.url} className="text-cyan underline-offset-4 hover:underline" target="_blank" rel="noreferrer">
              {soundLabReference.label}
            </a>
            ; none of its audio or footage is used.
          </p>
          <ul className="mt-3 grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
            {soundLabSources.map((s) => (
              <li key={s.url}>
                <a href={s.url} target="_blank" rel="noreferrer" className="inline-flex items-start gap-1.5 text-steel-300 hover:text-cyan">
                  <ExternalLink aria-hidden className="mt-0.5 size-3.5 shrink-0" />
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="understand-heading" className="min-w-0">
          <h2 id="understand-heading" className="text-base font-semibold text-paper">Learn more</h2>
          <ul className="mt-1 flex flex-col text-sm">
            <li><Link to="/labs/engine" className="relative hit-area inline-flex min-h-9 items-center text-cyan underline-offset-4 hover:underline">Four-Stroke Engine Lab</Link></li>
            <li><Link to="/topics/engine-layouts" className="relative hit-area inline-flex min-h-9 items-center text-cyan underline-offset-4 hover:underline">Lesson: Engine layouts</Link></li>
          </ul>
        </section>
      </div>
    </div>
  )
}

function EnginePicker({ current, onPick }: { current: string; onPick: (id: string) => void }) {
  const strip = useRef<HTMLDivElement>(null)
  // On the swipeable strip, bring the chosen engine into view (scrolls the strip only, never the page).
  useEffect(() => {
    const el = strip.current
    const chosen = el?.querySelector<HTMLElement>('[aria-pressed="true"]')
    if (!el || !chosen) return
    const bounds = el.getBoundingClientRect()
    const row = chosen.getBoundingClientRect()
    if (el.scrollWidth > el.clientWidth) el.scrollLeft += row.left - bounds.left - 8
    else if (row.top < bounds.top || row.bottom > bounds.bottom) el.scrollTop += row.top - bounds.top - 8
  }, [current])
  return (
    <nav aria-label="Engines" className="panel flex min-w-0 flex-col p-2.5 lg:sticky lg:top-20 lg:max-h-[calc(100svh-6rem)]">
      <p className="px-1 text-sm font-semibold text-paper">Engines</p>
      {/* Phones and tablets: one swipeable strip, so the player stays near the top. Wide screens: a list. */}
      <div ref={strip} className="-mx-1 mt-2 flex min-h-0 snap-x gap-3 overflow-x-auto px-1 pb-2 lg:mx-0 lg:flex-col lg:overflow-x-hidden lg:overflow-y-auto lg:overscroll-contain lg:px-0 lg:pb-0 lg:[scrollbar-width:thin]">
        {cylinderGroups.map((n) => (
          <div key={n} className="shrink-0 snap-start">
            <p className="label px-1">{n} cylinders</p>
            <ul className="mt-1.5 flex gap-1 lg:flex-col">
              {engines
                .filter((e) => e.cylinders === n)
                .map((e) => (
                  <li key={e.id}>
                    <button
                      type="button"
                      onClick={() => onPick(e.id)}
                      aria-pressed={e.id === current}
                      data-testid={`sound-lab-engine-${e.id}`}
                      className={cn(
                        'relative hit-area flex min-h-9 w-full flex-col items-start justify-center whitespace-nowrap rounded-md border px-2 py-1.5 text-left transition-colors lg:whitespace-normal pointer-coarse:min-h-11',
                        e.id === current ? 'border-transparent bg-cyan/[0.1]' : 'border-transparent hover:bg-tint/[0.05]',
                      )}
                    >
                      <span className={cn('text-[13px] font-medium', e.id === current ? 'text-cyan' : 'text-paper')}>{e.name}</span>
                      <span className="hidden text-xs leading-snug text-steel-400 lg:block">{e.cars[0]}</span>
                    </button>
                  </li>
                ))}
            </ul>
          </div>
        ))}
      </div>
    </nav>
  )
}

function Compare({ a, b, onPick, children }: { a: string; b: string; onPick: (id: string) => void; children: React.ReactNode }) {
  const ea = getEngine(a)!
  const eb = getEngine(b)!
  return (
    <li className="panel min-w-0 p-3">
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="outline" size="sm" className="h-auto min-h-9 max-w-full whitespace-normal py-1.5 text-left" onClick={() => onPick(a)}>
          {ea.name}, {ea.cars[0]}
        </Button>
        <span className="text-steel-400">vs</span>
        <Button variant="outline" size="sm" className="h-auto min-h-9 max-w-full whitespace-normal py-1.5 text-left" onClick={() => onPick(b)}>
          {eb.name}, {eb.cars[0]}
        </Button>
      </div>
      <p className="mt-2 text-sm leading-relaxed">{children}</p>
    </li>
  )
}

function Fact({ label, value, numeric, testId, children }: { label: string; value?: string; numeric?: boolean; testId?: string; children?: React.ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-0.5">
      <dt className="label">{label}</dt>
      <dd className={cn('break-words text-paper', numeric && 'tabular-nums')} data-testid={testId}>
        {children ?? value}
      </dd>
    </div>
  )
}

function Control({ label, value, children }: { label: string; value: string; children: React.ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <div className="flex items-baseline justify-between gap-2 text-xs sm:text-sm">
        <span className="text-steel-300">{label}</span>
        <span className="tabular-nums text-paper">{value}</span>
      </div>
      {children}
    </div>
  )
}

const noSubscribe = () => () => {}

/** Owns one EngineSound for the page; stops it on unmount. */
function useSoundEngine() {
  const ref = useRef<EngineSound | null>(null)
  const [running, setRunning] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  // Assume support while prerendering; the browser answers on hydration.
  const supported = useSyncExternalStore(noSubscribe, audioSupported, () => true)

  useEffect(() => () => void ref.current?.stop(), [])

  const start = useCallback(async (config: Parameters<EngineSound['start']>[0], rpm: number, throttle: number) => {
    ref.current ??= new EngineSound()
    setLoading(true)
    setError(null)
    try {
      await ref.current.start(config, rpm, throttle)
      if (!ref.current.running) return // stopped while the worklet was loading
      setRunning(true)
    } catch {
      setRunning(false)
      setError('The audio could not start. Check that sound is allowed for this site and try again.')
    } finally {
      setLoading(false)
    }
  }, [])

  const stop = useCallback(async () => {
    setRunning(false)
    await ref.current?.stop()
  }, [])

  // A backgrounded tab should not keep an engine running.
  useEffect(() => {
    const onHide = () => {
      if (document.visibilityState === 'hidden' && ref.current?.running) void stop()
    }
    document.addEventListener('visibilitychange', onHide)
    return () => document.removeEventListener('visibilitychange', onHide)
  }, [stop])

  const configure = useCallback((c: Parameters<EngineSound['configure']>[0]) => ref.current?.configure(c), [])
  const setRpm = useCallback((v: number) => ref.current?.setRpm(v), [])
  const setThrottle = useCallback((v: number) => ref.current?.setThrottle(v), [])
  /** What the worklet last reported (engine speed, limiter, one-cycle waveform), read by the frame loop. */
  const telemetry = useCallback(() => ref.current?.telemetry ?? null, [])

  return useMemo(
    () => ({ running, loading, error, supported, start, stop, configure, setRpm, setThrottle, telemetry }),
    [running, loading, error, supported, start, stop, configure, setRpm, setThrottle, telemetry],
  )
}
