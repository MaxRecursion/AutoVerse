import { useEffect, useState } from 'react'
import { useLocation } from 'react-router'
import { Button } from '@/components/ui/button'
import { usePreferences } from '@/stores/preferences'
import { useProgress } from '@/stores/progress'
import { useTour } from './tourStore'
import { useStartTour } from './useStartTour'

const DELAY_MS = 2500

/**
 * A gentle, dismissible offer to take the tour, shown once to a brand-new
 * visitor on the home page. It never starts the tour by itself, never steals
 * focus, and never returns once answered.
 */
export function TourInvite() {
  const status = usePreferences((s) => s.tourStatus)
  const setStatus = usePreferences((s) => s.setTourStatus)
  const active = useTour((s) => s.active)
  const started = useProgress((s) => s.recent.length > 0 || Object.keys(s.completed).length > 0)
  const { pathname } = useLocation()
  const start = useStartTour()
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setReady(true), DELAY_MS)
    return () => clearTimeout(timer)
  }, [])

  if (!ready || active || status !== 'new' || started || pathname !== '/') return null
  return (
    <section
      aria-label="Product tour invitation"
      className="panel fixed [view-transition-name:tour-invite] bottom-[max(0.75rem,env(safe-area-inset-bottom))] left-[max(0.75rem,env(safe-area-inset-left))] right-[max(0.75rem,env(safe-area-inset-right))] z-50 flex max-w-sm flex-col gap-3 bg-graphite-900 p-4 shadow-2xl sm:bottom-[max(1.25rem,env(safe-area-inset-bottom))] sm:left-[max(1.25rem,env(safe-area-inset-left))] sm:right-auto"
    >
      <p className="font-medium text-paper">New here? Take a 60-second tour.</p>
      <div className="flex justify-end gap-2">
        <Button variant="ghost" className="h-10" onClick={() => setStatus('declined')}>
          No thanks
        </Button>
        <Button className="h-10" onClick={start}>
          Show me around
        </Button>
      </div>
    </section>
  )
}
