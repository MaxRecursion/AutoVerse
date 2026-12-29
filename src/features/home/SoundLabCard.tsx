import { AudioLines } from 'lucide-react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

/** Schematic pulse trains: they show why firing order changes the sound, not recorded audio. */
const TRAINS = [
  { label: 'Even firing', pulses: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], color: 'text-cyan' },
  { label: 'Uneven firing', pulses: [0, 0.75, 2, 2.75, 4, 4.75, 6, 6.75, 8, 8.75], color: 'text-amber' },
] as const

function RhythmPreview() {
  return (
    <div className="flex flex-col justify-center gap-4">
      {TRAINS.map(({ label, pulses, color }) => (
        <figure key={label} className="m-0">
          <svg viewBox="0 0 360 50" fill="none" aria-hidden className={cn('w-full', color)}>
            <path d="M0 46h360" stroke="currentColor" strokeOpacity="0.2" />
            {pulses.map((pulse, i) => (
              <path key={i} d={`M${10 + pulse * 36} 46v-34l5 34`} stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
            ))}
          </svg>
          <figcaption className="mt-1 text-xs text-steel-400">{label}</figcaption>
        </figure>
      ))}
    </div>
  )
}

/** The labs page's lead card, without loading the audio engine. */
export function SoundLabCard({ className }: { className?: string }) {
  return (
    <article aria-labelledby="sound-lab-card-heading" className={cn('panel grid gap-6 p-5 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] md:gap-10', className)}>
      <div>
        <h2 id="sound-lab-card-heading" className="text-xl font-semibold leading-tight text-paper">Engine Sound Lab</h2>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-steel-300">
          Hear production engines from three cylinders to ten, compare their firing orders and bank angles, and see which cylinder makes each pulse.
        </p>
        <Button asChild className="mt-4 h-10 pointer-coarse:min-h-11">
          <Link to="/sound-lab">
            <AudioLines aria-hidden />
            Open the Sound Lab
          </Link>
        </Button>
      </div>
      <RhythmPreview />
    </article>
  )
}
