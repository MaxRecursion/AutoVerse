import { useEffect, useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { useSearchParams } from 'react-router'
import { PioneerCard } from '@/components/learning/PioneerCard'
import { useDocumentTitle } from '@/components/learning/useDocumentTitle'
import { Button } from '@/components/ui/button'
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery'
import { categories, getCategory, pioneers } from '@/lib/content'
import { normalizeText } from '@/lib/search'
import type { Pioneer } from '@/lib/schemas'
import { cn } from '@/lib/utils'

/** Editorial eras for the timeline spine. */
const ERAS = [
  { id: 'early', label: 'Before the car', range: 'to 1889', from: -Infinity, to: 1889 },
  { id: 'pioneering', label: 'The automobile arrives', range: '1890–1919', from: 1890, to: 1919 },
  { id: 'mass', label: 'Motoring for everyone', range: '1920–1949', from: 1920, to: 1949 },
  { id: 'modern', label: 'Modern engineering', range: '1950 onward', from: 1950, to: Infinity },
] as const

const haystack = (p: Pioneer) => normalizeText([p.name, p.role, p.headline, p.story, p.year].join(' '))

export default function PioneersPage() {
  useDocumentTitle('Pioneers · the engineers behind the parts')
  const [params, setParams] = useSearchParams()
  const reduced = usePrefersReducedMotion()
  const system = params.get('system') ?? 'all'
  const focus = params.get('focus')
  const query = params.get('q') ?? ''
  // Explicit choices only; a deep-linked card is open until the reader says otherwise.
  const [open, setOpen] = useState<Record<string, boolean>>({})
  const isOpen = (id: string) => open[id] ?? id === focus

  const systems = useMemo(() => categories.filter((c) => pioneers.some((p) => p.categoryId === c.id)), [])

  const q = normalizeText(query.trim())
  const visible = useMemo(
    () => pioneers.filter((p) => (system === 'all' || p.categoryId === system) && (!q || haystack(p).includes(q))),
    [system, q],
  )
  const eras = ERAS.map((era) => ({ era, items: visible.filter((p) => p.sortYear >= era.from && p.sortYear <= era.to) })).filter((e) => e.items.length > 0)

  // Deep link from search / a lesson / the part inspector: open the card and bring it into view.
  useEffect(() => {
    if (!focus) return
    // After the router's own scroll restoration (it runs later in the same commit and would reset to the top).
    const timer = setTimeout(() => {
      document.getElementById(`pioneer-${focus}`)?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' })
    }, 80)
    return () => clearTimeout(timer)
  }, [focus, reduced])

  // System and search text live in the URL, so a refresh or a shared link shows the same engineers.
  const setFilter = (key: 'system' | 'q', value: string) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        next.delete('focus')
        if (value) next.set(key, value)
        else next.delete(key)
        return next
      },
      { replace: true, preventScrollReset: true },
    )
  const allOpen = visible.length > 0 && visible.every((p) => isOpen(p.id))
  const years = pioneers.length ? `${pioneers[0]!.sortYear}–${pioneers[pioneers.length - 1]!.sortYear}` : ''

  return (
    <div className="mx-auto max-w-[1400px] px-4 pb-12 pt-5 sm:px-6 lg:pt-6">
      <header>
        <h1 className="text-2xl font-semibold sm:text-3xl">The engineers behind the parts</h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-steel-300">
          {pioneers.length} engineers from {years}. Every story cites its sources and says where credit is disputed.
        </p>
      </header>

      <div className="z-20 -mx-4 mt-4 sm:sticky sm:top-[calc(3.5rem+env(safe-area-inset-top))] border-y border-line/[0.06] bg-graphite-950/90 px-4 py-2 backdrop-blur-lg sm:-mx-6 sm:px-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <label className="relative block flex-1">
            <span className="sr-only">Search engineers</span>
            <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-steel-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setFilter('q', e.target.value)}
              placeholder="Search a name, part or idea…"
              className="h-10 w-full rounded-lg border border-input bg-graphite-900 pl-9 pr-3 text-base placeholder:text-steel-400 pointer-coarse:h-12 sm:text-sm"
            />
          </label>
          <Button
            variant="outline"
            size="sm"
            className="h-10 shrink-0"
            onClick={() => setOpen(Object.fromEntries(visible.map((p) => [p.id, !allOpen])))}
          >
            {allOpen ? 'Collapse all' : 'Open all stories'}
          </Button>
        </div>
        <div className="-mx-1 mt-3 flex gap-1.5 overflow-x-auto px-1 pb-1 pointer-coarse:py-1" role="group" aria-label="Filter by system">
          <Chip active={system === 'all'} onClick={() => setFilter('system', '')}>
            All systems
          </Chip>
          {systems.map((category) => (
            <Chip key={category.id} active={system === category.id} onClick={() => setFilter('system', category.id)}>
              {category.title}
            </Chip>
          ))}
        </div>
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        {visible.length} {visible.length === 1 ? 'engineer' : 'engineers'} shown
      </p>

      {eras.length === 0 ? (
        <div className="mt-12 flex flex-col items-center gap-3 text-center">
          <p className="text-steel-300">
            No engineers match{query ? ` “${query}”` : ''}
            {system !== 'all' ? ` in ${getCategory(system)?.title ?? system}` : ''}.
          </p>
          <Button variant="outline" className="h-10" onClick={() => setParams({}, { replace: true })}>
            Clear search and filters
          </Button>
        </div>
      ) : (
        <div className="mt-6 flex flex-col gap-10">
          {eras.map(({ era, items }) => (
            <section key={era.id} aria-labelledby={`era-${era.id}`}>
              <div className="flex items-baseline gap-3">
                <h2 id={`era-${era.id}`} className="text-xl font-semibold">
                  {era.label}
                </h2>
                <span className="text-sm tabular-nums text-steel-400">{era.range}</span>
              </div>
              <ol className="mt-3 grid grid-cols-1 items-start gap-3 md:grid-cols-2 xl:grid-cols-3">
                {items.map((p) => (
                  <li key={p.id} className="relative">
                    <PioneerCard pioneer={p} showSystem open={isOpen(p.id)} onOpenChange={(v) => setOpen((o) => ({ ...o, [p.id]: v }))} />
                  </li>
                ))}
              </ol>
            </section>
          ))}
        </div>
      )}
    </div>
  )
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        'relative hit-area inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-full border px-3 text-sm transition-colors',
        active ? 'border-cyan/60 bg-cyan/10 text-cyan' : 'border-line/10 text-steel-300 hover:border-line/25 hover:text-paper',
      )}
    >
      {children}
    </button>
  )
}
