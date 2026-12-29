import { useEffect, useState, type ReactNode } from 'react'
import { AlertTriangle, ChevronDown, ExternalLink, Loader2 } from 'lucide-react'
import { useDocumentTitle } from '@/components/learning/useDocumentTitle'
import { Button } from '@/components/ui/button'
import { categories, sourceArticles } from '@/lib/content'
import { ModelManifestSchema, type ModelManifest, type SourceArticle } from '@/lib/schemas'
import { cn } from '@/lib/utils'

/* ------------------------------------------------------------------------ */
/* Data helpers                                                              */
/* ------------------------------------------------------------------------ */

type ImportStatus = SourceArticle['importStatus']

/** Said only where an article is more, or less, than a plain link. */
const STATUS_NOTE: Partial<Record<ImportStatus, string>> = {
  imported: 'Reused under licence',
  failed: 'Page was unavailable',
}

const hostOf = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return url
  }
}

/** Only http(s) URLs are rendered as links; anything else is shown as text. */
const safeHttpUrl = (value: string | null | undefined): string | null => {
  if (!value) return null
  try {
    const u = new URL(value)
    return u.protocol === 'http:' || u.protocol === 'https:' ? u.href : null
  } catch {
    return null
  }
}

function summariseSources(list: readonly SourceArticle[]) {
  const counts = new Map<ImportStatus, number>()
  for (const a of list) counts.set(a.importStatus, (counts.get(a.importStatus) ?? 0) + 1)
  const hosts = [...new Set(list.map((a) => hostOf(a.url)))].sort()
  const groups = categories
    .map((c) => ({
      id: c.id,
      title: c.title,
      articles: list.filter((a) => a.mappedCategoryId === c.id).sort((a, b) => a.title.localeCompare(b.title)),
    }))
    .filter((g) => g.articles.length > 0)
  const unmapped = list.filter((a) => !a.mappedCategoryId || !categories.some((c) => c.id === a.mappedCategoryId))
  if (unmapped.length) groups.push({ id: 'other', title: 'Other', articles: unmapped })
  return { counts, hosts, groups }
}

type ManifestAsset = ModelManifest['assets'][number]
type ManifestState =
  | { status: 'loading' }
  | { status: 'ready'; assets: ManifestAsset[] }
  | { status: 'error'; message: string }

/** Load /models/manifest.json at runtime and keep only assets cleared for use. */
function useModelCredits(attempt: number): ManifestState {
  const [state, setState] = useState<ManifestState>({ status: 'loading' })

  useEffect(() => {
    const controller = new AbortController()
    const url = `${import.meta.env.BASE_URL}models/manifest.json`
    fetch(url, { signal: controller.signal, headers: { Accept: 'application/json' } })
      .then(async (res) => {
        if (res.status === 404) return { version: 0, generatedAt: '', assets: [] }
        if (!res.ok) throw new Error(`The server returned HTTP ${res.status}.`)
        return res.json() as Promise<unknown>
      })
      .then((json) => {
        const parsed = ModelManifestSchema.safeParse(json)
        if (!parsed.success) throw new Error('The credits file is not in the expected format.')
        setState({ status: 'ready', assets: parsed.data.assets.filter((a) => a.status === 'ready') })
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        setState({ status: 'error', message: error instanceof Error ? error.message : 'The credits file could not be loaded.' })
      })
    return () => controller.abort()
  }, [attempt])

  return state
}

/* ------------------------------------------------------------------------ */
/* Small presentational pieces                                               */
/* ------------------------------------------------------------------------ */

function ExternalAnchor({ href, children, className }: { href: string; children: ReactNode; className?: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={cn('inline-flex items-center gap-1.5 text-cyan underline-offset-4 hover:underline focus-visible:underline', className)}
    >
      {children}
      <ExternalLink aria-hidden className="size-3.5 shrink-0" />
      <span className="sr-only">(external site, opens in a new tab)</span>
    </a>
  )
}

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-heading`} className="scroll-mt-24">
      <h2 id={`${id}-heading`} className="text-xl font-semibold text-paper">
        {title}
      </h2>
      <div className="mt-3 flex flex-col gap-4 leading-relaxed text-steel-300">{children}</div>
    </section>
  )
}

/* ------------------------------------------------------------------------ */
/* Page                                                                      */
/* ------------------------------------------------------------------------ */

/** /about — what AutoVerse is, originality, source discovery status, model credits and disclaimers. */
export default function AboutPage() {
  useDocumentTitle('About, sources & credits')
  const [attempt, setAttempt] = useState(0)
  const credits = useModelCredits(attempt)
  const sources = summariseSources(sourceArticles)
  const importedCount = sources.counts.get('imported') ?? 0

  return (
    <div className="mx-auto max-w-4xl px-4 py-5 sm:px-6 lg:py-6">
      <header className="max-w-3xl">
        <h1 className="text-2xl font-semibold text-paper sm:text-3xl">Sources & credits</h1>
      </header>

      <div className="mt-8 flex flex-col gap-12">
        <Section id="originality" title="Original content">
          <p>
            Every AutoVerse lesson, diagram, quiz and simulation is original. No text or images are copied from other websites. Lessons link
            to other sites as further reading.
          </p>
        </Section>

        <Section id="sources" title="Further reading">
          {sourceArticles.length === 0 ? (
            <p>No articles are listed yet.</p>
          ) : (
            <>
              <p>
                {sourceArticles.length} articles on {sources.hosts.join(', ')}, by system.{' '}
                {importedCount === 0
                  ? 'They are links only and open in a new tab.'
                  : `${importedCount} ${importedCount === 1 ? 'is' : 'are'} reused with permission or under an open licence; the rest are links only.`}
              </p>
              <ul className="panel divide-y divide-line/[0.06] overflow-hidden">
                {sources.groups.map((g) => (
                  <li key={g.id}>
                    <details className="group">
                      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-4 text-paper hover:bg-tint/[0.04] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-cyan [&::-webkit-details-marker]:hidden">
                        <span>{g.title}</span>
                        <span className="flex items-center gap-2">
                          <span className="text-xs tabular-nums text-steel-400">{g.articles.length}</span>
                          <ChevronDown aria-hidden className="size-4 text-steel-400 transition-transform group-open:rotate-180" />
                        </span>
                      </summary>
                      <ul className="px-4 pb-3">
                        {g.articles.map((a) => (
                          <li key={a.url} className="flex flex-wrap items-baseline justify-between gap-x-3">
                            <ExternalAnchor href={a.url} className="relative hit-area min-h-9 text-sm">
                              {a.title}
                            </ExternalAnchor>
                            {STATUS_NOTE[a.importStatus] && <span className="text-xs text-steel-400">{STATUS_NOTE[a.importStatus]}</span>}
                          </li>
                        ))}
                      </ul>
                    </details>
                  </li>
                ))}
              </ul>
            </>
          )}
        </Section>

        <Section id="credits" title="3D model credits">
          <p>
            Most 3D models are built by AutoVerse. These come from other authors.
          </p>
          <ModelCredits state={credits} onRetry={() => setAttempt((n) => n + 1)} />
        </Section>

        <Section id="disclaimers" title="Before you rely on this">
          <ul className="flex list-disc flex-col gap-3 pl-5 marker:text-steel-500">
            <li>
              Simulations are <strong className="text-paper">illustrative</strong>. Speeds, pressures, forces and timings are simplified and
              do not describe any particular vehicle.
            </li>
            <li>
              AutoVerse is <strong className="text-paper">not professional repair advice</strong>. Follow your vehicle
              handbook and the manufacturer’s procedures, and use a qualified technician for safety-critical work such as brakes, steering,
              airbags, fuel systems and high-voltage components.
            </li>
            <li>Never work under a vehicle supported only by a jack, and never open a hot, pressurised cooling system.</li>
            <li>AutoVerse is not affiliated with the websites it links to, and is not responsible for their content.</li>
          </ul>
        </Section>
      </div>
    </div>
  )
}

function ModelCredits({ state, onRetry }: { state: ManifestState; onRetry: () => void }) {
  if (state.status === 'loading') {
    return (
      <p role="status" className="flex items-center gap-2 text-sm text-steel-400">
        <Loader2 aria-hidden className="size-4 animate-spin motion-reduce:animate-none" />
        Loading model credits…
      </p>
    )
  }
  if (state.status === 'error') {
    return (
      <div role="alert" className="panel flex flex-col items-start gap-3 p-4">
        <p className="flex items-start gap-2 text-sm text-steel-300">
          <AlertTriangle aria-hidden className="mt-0.5 size-4 shrink-0 text-amber" />
          Model credits could not be loaded. {state.message}
        </p>
        <Button variant="outline" className="h-10" onClick={onRetry}>
          Try again
        </Button>
      </div>
    )
  }
  if (state.assets.length === 0) {
    return <p className="text-sm text-steel-400">No third-party 3D models are in use.</p>
  }
  return (
    <ul className="flex flex-col gap-3">
      {state.assets.map((asset) => {
        const licenceUrl = safeHttpUrl(asset.license.url)
        const sourceUrl = safeHttpUrl(asset.source.modelPageUrl)
        return (
          <li key={asset.id} className="panel p-4">
            <h3 className="font-medium text-paper">{asset.name}</h3>
            <dl className="mt-3 grid gap-x-4 gap-y-2 text-sm sm:grid-cols-[8rem_minmax(0,1fr)]">
              <dt className="text-steel-400">Author</dt>
              <dd className="text-steel-300">{asset.author ?? 'Not stated'}</dd>
              <dt className="text-steel-400">Licence</dt>
              <dd className="text-steel-300">
                {licenceUrl ? <ExternalAnchor href={licenceUrl}>{asset.license.name}</ExternalAnchor> : asset.license.name}
              </dd>
              {asset.license.attributionText && (
                <>
                  <dt className="text-steel-400">Attribution</dt>
                  <dd className="break-words text-steel-300">{asset.license.attributionText}</dd>
                </>
              )}
              <dt className="text-steel-400">Source</dt>
              <dd className="min-w-0 text-steel-300">
                {sourceUrl ? (
                  <ExternalAnchor href={sourceUrl} className="break-all">
                    {asset.source.site}
                  </ExternalAnchor>
                ) : (
                  asset.source.site
                )}
              </dd>
            </dl>
          </li>
        )
      })}
    </ul>
  )
}
