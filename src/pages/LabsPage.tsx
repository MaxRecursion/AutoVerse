import { useDocumentTitle } from '@/components/learning/useDocumentTitle'
import { LabIndexCard } from '@/features/home/LabCard'
import { getLabOverviews } from '@/features/home/labOverview'
import { SoundLabCard } from '@/features/home/SoundLabCard'

/** /labs — every registered lab with what it covers and where its lesson is. */
export default function LabsPage() {
  useDocumentTitle('Labs')
  const overviews = getLabOverviews()

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6 lg:py-8">
      <header className="max-w-3xl">
        <h1 className="text-2xl font-semibold text-paper sm:text-3xl">Labs</h1>
        <p className="mt-2 text-sm leading-relaxed text-steel-300">
          Working models you can run and take apart. Angles, ratios, pressures and forces are illustrative teaching values.
        </p>
      </header>

      <SoundLabCard className="mt-5" />

      {overviews.length > 0 ? (
        <ul className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-2">
          {overviews.map((o) => (
            <li key={o.lab.id}>
              <LabIndexCard overview={o} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-8 text-steel-400">No 3D labs are available yet.</p>
      )}
    </div>
  )
}
