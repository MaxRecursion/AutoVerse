import { ArrowUpRight, ExternalLink } from 'lucide-react'
import { PracticeButton } from '@/features/practice/PracticeButton'
import { glossaryEntriesFor } from '@/lib/glossaryData'
import type { Topic } from '@/lib/schemas'
import { TopicCard } from './TopicCard'
import { ORIGINAL_LICENCE_NAME } from './labels'

/* Small presentational sections of the lesson template (all pure props → markup). */

export function KeyConcepts({ concepts }: { concepts: Topic['keyConcepts'] }) {
  const entries = glossaryEntriesFor(concepts.map((k) => k.term))
  return (
    <div className="flex flex-col gap-4">
      <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
        {concepts.map((k) => (
          <div key={k.term} data-anchor className="flex min-w-0 flex-col gap-1.5">
            <dt className="font-medium text-paper">{k.term}</dt>
            <dd className="text-sm leading-relaxed text-steel-300">{k.definition}</dd>
            {k.equation && (
              <dd>
                <code className="block overflow-x-auto whitespace-pre rounded-md bg-graphite-850 px-3 py-2 font-mono text-[13px] text-paper">
                  {k.equation}
                </code>
              </dd>
            )}
          </div>
        ))}
      </dl>
      <PracticeButton entries={entries} label="Practise this lesson’s terms" className="h-10 self-start" />
    </div>
  )
}

export function Misconceptions({ items }: { items: Topic['misconceptions'] }) {
  return (
    <ul className="divide-y divide-line/[0.06]">
      {items.map((m) => (
        <li key={m.myth} data-anchor className="grid gap-x-8 gap-y-2 py-4 text-sm leading-relaxed text-steel-300 first:pt-0 last:pb-0 sm:grid-cols-2">
          <p>
            <span className="block font-medium text-danger">Myth</span>
            {m.myth}
          </p>
          <p>
            <span className="block font-medium text-ok">Reality</span>
            {m.reality}
          </p>
        </li>
      ))}
    </ul>
  )
}

export function PracticalExamples({ items }: { items: readonly string[] }) {
  return (
    <ul className="flex list-disc flex-col gap-2 pl-5 marker:text-steel-500">
      {items.map((ex) => (
        <li key={ex} data-anchor className="text-[15px] leading-relaxed text-steel-300">
          {ex}
        </li>
      ))}
    </ul>
  )
}

export function RelatedTopics({ prerequisites, related }: { prerequisites: readonly Topic[]; related: readonly Topic[] }) {
  return (
    <div className="flex flex-col gap-6">
      {prerequisites.length > 0 && (
        <div>
          <h3 className="mb-3 text-base font-semibold text-paper">Read first</h3>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {prerequisites.map((t) => (
              <li key={t.id}>
                <TopicCard topic={t} headingLevel="h4" />
              </li>
            ))}
          </ul>
        </div>
      )}
      {related.length > 0 && (
        <div>
          <h3 className="mb-3 text-base font-semibold text-paper">Read next</h3>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((t) => (
              <li key={t.id}>
                <TopicCard topic={t} headingLevel="h4" />
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return url
  }
}

/** Sources, licence and attribution — always shown, so the provenance of every lesson is explicit. */
export function SourcesAndAttribution({ topic }: { topic: Topic }) {
  const original = topic.licence.name === ORIGINAL_LICENCE_NAME
  return (
    <div className="flex flex-col gap-5 text-sm">
      {topic.sourceReferences.length > 0 ? (
        <div>
          <h3 className="mb-2 text-base font-semibold text-paper">Further reading</h3>
          <ul className="flex flex-col gap-2">
            {topic.sourceReferences.map((s) => (
              <li key={s.url}>
                <a
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="relative hit-area group inline-flex min-h-9 flex-wrap items-baseline gap-x-2 text-cyan hover:underline"
                >
                  <span>{s.title}</span>
                  <span className="text-xs text-steel-400 group-hover:no-underline">
                    {s.publisher ?? hostOf(s.url)}
                    {s.accessed && `, consulted ${s.accessed}`}
                  </span>
                  <ExternalLink aria-hidden className="size-3.5 self-center" />
                  <span className="sr-only">(external site, opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="text-steel-400">No external sources are listed for this lesson.</p>
      )}

      <dl className="grid gap-x-6 gap-y-2 sm:grid-cols-[auto_1fr]">
        <dt className="text-steel-400">Licence</dt>
        <dd className="text-steel-300">
          {topic.licence.url ? (
            <a href={topic.licence.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-cyan hover:underline">
              {topic.licence.name} <ArrowUpRight aria-hidden className="size-3.5" />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          ) : (
            topic.licence.name
          )}
          {topic.licence.holder && <span className="text-steel-400">, {topic.licence.holder}</span>}
        </dd>
        {topic.attribution && (
          <>
            <dt className="text-steel-400">Attribution</dt>
            <dd className="text-steel-300">{topic.attribution}</dd>
          </>
        )}
        {topic.modelAsset && (
          <>
            <dt className="text-steel-400">3D model</dt>
            <dd className="text-steel-300">Uses the third-party model “{topic.modelAsset}”. Its author and licence are listed under Sources & credits.</dd>
          </>
        )}
      </dl>

      {original && (
        <p className="leading-relaxed text-steel-400">
          This lesson is original AutoVerse writing.
          {topic.sourceReferences.length > 0 && ' The links above are suggestions for further reading, not the source of this text.'}
          {topic.labId && ' Numbers shown in the 3D simulation are illustrative, not measured engineering data.'}
        </p>
      )}
    </div>
  )
}
