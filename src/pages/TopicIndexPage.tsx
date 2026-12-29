import { useId, useMemo, type ReactNode } from 'react'
import { ArrowRight, ChevronDown, Search, X } from 'lucide-react'
import { Link, useSearchParams } from 'react-router'
import { CategoryIcon } from '@/components/learning/CategoryIcon'
import { DIFFICULTIES, DIFFICULTY_LABEL, isDifficulty, sortForLearning } from '@/components/learning/labels'
import { TopicCard } from '@/components/learning/TopicCard'
import { useDocumentTitle } from '@/components/learning/useDocumentTitle'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { searchSite } from '@/features/search/siteIndex'
import { categories, getCategory, getTopic, topics } from '@/lib/content'
import type { Category, Topic } from '@/lib/schemas'

const PARAM = { query: 'q', category: 'category', difficulty: 'difficulty', interactive: 'interactive' } as const

interface Group {
  category: Category | undefined
  topics: Topic[]
}

/** /learn — searchable, filterable index of every lesson (filters live in the URL so results are shareable). */
export default function TopicIndexPage() {
  useDocumentTitle('Learn')
  const [params, setParams] = useSearchParams()
  const query = params.get(PARAM.query) ?? ''
  const rawCategory = params.get(PARAM.category)
  const categoryId = rawCategory && getCategory(rawCategory) ? rawCategory : undefined
  const rawDifficulty = params.get(PARAM.difficulty)
  const difficulty = isDifficulty(rawDifficulty) ? rawDifficulty : undefined
  const interactiveOnly = params.get(PARAM.interactive) === '1'
  const filtered = !!(query.trim() || categoryId || difficulty || interactiveOnly)

  const update = (patch: Partial<Record<keyof typeof PARAM, string | null>>) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        for (const [key, value] of Object.entries(patch) as [keyof typeof PARAM, string | null][]) {
          if (value) next.set(PARAM[key], value)
          else next.delete(PARAM[key])
        }
        return next
      },
      { replace: true, preventScrollReset: true },
    )

  const results = useMemo<Topic[]>(() => {
    if (query.trim()) {
      return searchSite(query, { kinds: ['topic'], categoryId, difficulty, interactiveOnly, limit: 500 })
        .map((r) => getTopic(r.doc.id))
        .filter((t): t is Topic => !!t)
    }
    return sortForLearning(
      topics.filter(
        (t) => (!categoryId || t.categoryId === categoryId) && (!difficulty || t.difficulty === difficulty) && (!interactiveOnly || !!t.labId),
      ),
    )
  }, [query, categoryId, difficulty, interactiveOnly])

  // Group by category: category order when browsing, best-ranked first when searching.
  const groups = useMemo<Group[]>(() => {
    const byCategory = new Map<string, Topic[]>()
    for (const t of results) byCategory.set(t.categoryId, [...(byCategory.get(t.categoryId) ?? []), t])
    const ids = query.trim() ? [...byCategory.keys()] : [...byCategory.keys()].sort((a, b) => (getCategory(a)?.order ?? 99) - (getCategory(b)?.order ?? 99))
    return ids.map((id) => ({ category: getCategory(id), topics: byCategory.get(id) ?? [] }))
  }, [results, query])

  const counts = useMemo(() => {
    const m = new Map<string, number>()
    for (const t of topics) m.set(t.categoryId, (m.get(t.categoryId) ?? 0) + 1)
    return m
  }, [])

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-5 sm:px-6 lg:py-6">
      <h1 className="text-2xl font-semibold text-paper sm:text-3xl">All lessons</h1>

      <FilterBar
        query={query}
        categoryId={categoryId}
        difficulty={difficulty}
        interactiveOnly={interactiveOnly}
        filtered={filtered}
        counts={counts}
        onChange={update}
      />

      <p className="mt-3 text-sm text-steel-400" role="status" aria-live="polite">
        {results.length === 0
          ? 'No lessons match.'
          : filtered
            ? `${results.length} of ${topics.length} lessons`
            : `${topics.length} lessons in ${categories.length} systems`}
      </p>

      {results.length === 0 ? (
        <EmptyResults query={query} onClear={() => update({ query: null, category: null, difficulty: null, interactive: null })} />
      ) : (
        <div className="mt-4 flex flex-col gap-8" data-testid="lesson-catalog-grid">
          {groups.map(({ category, topics: list }) => (
            <section key={category?.id ?? 'other'} aria-labelledby={`group-${category?.id ?? 'other'}`} className="min-w-0">
              <h2 id={`group-${category?.id ?? 'other'}`} className="mb-3 text-lg font-semibold text-paper">
                {category ? (
                  <Link to={`/learn/${category.slug}`} className="group relative hit-area inline-flex items-center gap-2 hover:text-cyan">
                    <CategoryIcon name={category.icon} className="size-[18px] text-steel-400 group-hover:text-cyan" />
                    {category.title}
                    <ArrowRight aria-hidden className="size-4 text-steel-400 group-hover:text-cyan" />
                  </Link>
                ) : (
                  'Other lessons'
                )}
              </h2>
              <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {list.map((t) => (
                  <li key={t.id}>
                    <TopicCard topic={t} />
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  )
}

interface FilterBarProps {
  query: string
  categoryId?: string
  difficulty?: string
  interactiveOnly: boolean
  filtered: boolean
  counts: Map<string, number>
  onChange: (patch: Partial<Record<keyof typeof PARAM, string | null>>) => void
}

function FilterBar({ query, categoryId, difficulty, interactiveOnly, filtered, counts, onChange }: FilterBarProps) {
  const uid = useId()
  return (
    <form
      role="search"
      aria-label="Filter lessons"
      className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,180px)_minmax(0,150px)_auto] lg:items-end"
      onSubmit={(e) => {
        // Results update as you type; submitting just dismisses the on-screen keyboard.
        e.preventDefault()
        if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
      }}
    >
      <div className="col-span-2 flex min-w-0 flex-col gap-1.5 lg:col-span-1">
        <label htmlFor={`${uid}-q`} className="text-xs font-medium text-steel-300">
          Search lessons
        </label>
        <div className="relative">
          <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-steel-400" />
          <input
            id={`${uid}-q`}
            type="search"
            value={query}
            onChange={(e) => onChange({ query: e.target.value || null })}
            placeholder="e.g. camshaft, torque, brake fluid"
            autoComplete="off"
            enterKeyHint="search"
            className="h-9 pointer-coarse:h-11 w-full rounded-md border border-line/10 bg-graphite-950 pl-9 pr-3 text-base text-paper placeholder:text-steel-400 focus-visible:border-cyan/60 sm:text-sm"
          />
        </div>
      </div>

      <FilterSelect id={`${uid}-cat`} label="System" value={categoryId ?? ''} onChange={(v) => onChange({ category: v || null })}>
        <option value="">All systems</option>
        {categories.map((c) => (
          <option key={c.id} value={c.id}>
            {c.title} ({counts.get(c.id) ?? 0})
          </option>
        ))}
      </FilterSelect>

      <FilterSelect id={`${uid}-diff`} label="Difficulty" value={difficulty ?? ''} onChange={(v) => onChange({ difficulty: v || null })}>
        <option value="">Any difficulty</option>
        {DIFFICULTIES.map((d) => (
          <option key={d} value={d}>
            {DIFFICULTY_LABEL[d]}
          </option>
        ))}
      </FilterSelect>

      <div className="col-span-2 flex flex-wrap items-center justify-between gap-2 lg:col-span-1 lg:min-h-9 lg:justify-start">
        <label htmlFor={`${uid}-int`} className="flex min-h-9 pointer-coarse:min-h-11 cursor-pointer items-center gap-2 text-sm text-steel-300">
          <Switch id={`${uid}-int`} checked={interactiveOnly} onCheckedChange={(v) => onChange({ interactive: v ? '1' : null })} />
          With a 3D lab
        </label>
        {filtered && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-9 text-steel-300"
            onClick={() => onChange({ query: null, category: null, difficulty: null, interactive: null })}
          >
            <X aria-hidden /> Clear filters
          </Button>
        )}
      </div>
    </form>
  )
}

function FilterSelect({ id, label, value, onChange, children }: { id: string; label: string; value: string; onChange: (v: string) => void; children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={id} className="text-xs font-medium text-steel-300">
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-9 pointer-coarse:h-11 w-full min-w-0 appearance-none truncate rounded-md border border-line/10 bg-graphite-950 pl-2.5 pr-8 text-base text-paper focus-visible:border-cyan/60 sm:text-sm"
        >
          {children}
        </select>
        <ChevronDown aria-hidden className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-steel-400" />
      </div>
    </div>
  )
}

function EmptyResults({ query, onClear }: { query: string; onClear: () => void }) {
  return (
    <div className="panel mt-4 flex flex-col items-start gap-3 p-6">
      <p className="text-paper">{query.trim() ? `Nothing found for “${query.trim()}”.` : 'No lessons fit these filters.'}</p>
      <p className="text-sm text-steel-400">Try a broader term or another system.</p>
      <Button variant="outline" className="h-10" onClick={onClear}>
        Clear search and filters
      </Button>
    </div>
  )
}
