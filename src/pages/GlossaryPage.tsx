import { Search } from 'lucide-react'
import { Link, useSearchParams } from 'react-router'
import { Breadcrumbs } from '@/components/layout/Breadcrumbs'
import { useDocumentTitle } from '@/components/learning/useDocumentTitle'
import { Button } from '@/components/ui/button'
import { PracticeButton } from '@/features/practice/PracticeButton'
import { groupByLetter } from '@/lib/glossary'
import { glossary } from '@/lib/glossaryData'
import { normalizeText } from '@/lib/search'

/** /glossary — every key concept from every lesson, defined in plain language and linked to where it is explained. */
export default function GlossaryPage() {
  useDocumentTitle('Car glossary')
  const all = glossary
  // The filter lives in the URL, so a refresh or a shared link shows the same terms.
  const [params, setParams] = useSearchParams()
  const query = params.get('q') ?? ''
  const setQuery = (value: string) => setParams(value ? { q: value } : {}, { replace: true, preventScrollReset: true })
  const q = normalizeText(query.trim())
  const shown = q ? all.filter((e) => normalizeText(`${e.term} ${e.definition}`).includes(q)) : all
  const groups = groupByLetter(shown)

  return (
    <div className="mx-auto max-w-[1400px] px-4 pb-12 pt-5 sm:px-6 lg:pt-6">
      <Breadcrumbs items={[{ label: 'Learn', to: '/learn' }, { label: 'Glossary' }]} />
      <h1 className="text-2xl font-semibold text-paper sm:text-3xl">Car glossary</h1>

      <div className="mt-4 grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-[minmax(0,1fr)_auto]">
        <label className="relative block min-w-0">
          <span className="sr-only">Filter terms</span>
          <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-steel-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter terms, e.g. torque, slip, camshaft"
            className="h-10 pointer-coarse:h-11 w-full rounded-md border border-input bg-graphite-950 pl-9 pr-3 text-base placeholder:text-steel-400 sm:text-sm"
          />
        </label>
        <PracticeButton entries={shown} label={q ? 'Practise these terms' : 'Practise all terms'} className="h-10 pointer-coarse:h-11" />
      </div>
      {!q && (
        <nav aria-label="Jump to letter" className="-ml-2 mt-2 flex flex-wrap">
          {groups.map((g) => (
            <a
              key={g.letter}
              href={`#letter-${g.letter === '#' ? 'num' : g.letter}`}
              className="relative hit-area grid size-9 place-items-center rounded-md pointer-coarse:size-11 text-sm text-steel-300 hover:bg-tint/[0.06] hover:text-cyan"
            >
              {g.letter}
            </a>
          ))}
        </nav>
      )}

      <p className={q ? 'mt-3 text-sm text-steel-400' : 'sr-only'} role="status" aria-live="polite">
        {q ? `${shown.length} of ${all.length} terms` : `${all.length} terms`}
      </p>
      {groups.length === 0 ? (
        <div className="mt-12 flex flex-col items-center gap-3 text-center">
          <p className="text-steel-300">No terms match “{query}”.</p>
          <Button variant="outline" className="h-10" onClick={() => setQuery('')}>
            Clear filter
          </Button>
        </div>
      ) : (
        <div className="mt-5 flex flex-col gap-8" data-testid="glossary-catalog">
          {groups.map((g) => (
            <section key={g.letter} id={`letter-${g.letter === '#' ? 'num' : g.letter}`} aria-labelledby={`heading-${g.letter}`} className="scroll-mt-20">
              <h2 id={`heading-${g.letter}`} className="border-b border-line/[0.1] pb-2 text-lg font-semibold text-paper">
                {g.letter}
              </h2>
              <dl className="mt-4 gap-x-10 sm:columns-2 xl:columns-3">
                {g.entries.map((e) => (
                  <div key={e.slug} id={`term-${e.slug}`} className="mb-6 min-w-0 scroll-mt-20 break-inside-avoid">
                    <dt className="text-base font-semibold text-paper">{e.term}</dt>
                    <dd className="mt-1 text-sm leading-relaxed text-steel-300">
                      {e.definition}
                      {e.equation && <code className="mt-2 block w-fit max-w-full break-words rounded-md bg-graphite-850 px-2 py-1.5 font-mono text-[13px] text-paper">{e.equation}</code>}
                    </dd>
                    <dd className="mt-1 flex flex-wrap items-center gap-x-4 text-xs">
                      <span className="sr-only">Explained in</span>
                      {e.topics.map((t) => (
                        <Link key={t.id} to={`/topics/${t.slug}`} className="relative hit-area inline-flex min-h-8 items-center text-cyan underline-offset-4 hover:underline pointer-coarse:min-h-11">
                          {t.title}
                        </Link>
                      ))}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          ))}
        </div>
      )}
    </div>
  )
}
