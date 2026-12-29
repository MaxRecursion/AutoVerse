import { CategoryIcon } from '@/components/learning/CategoryIcon'
import { categories, topics } from '@/lib/content'
import { Link } from 'react-router'
import { HomeSection } from './HomeSection'
import { categoryTiles } from './homeData'

const tiles = categoryTiles(categories, topics)

/** Homepage band: every system with its lesson count. */
export function CategoryGrid() {
  return (
    <HomeSection id="systems" title="Lessons by system" action={{ to: '/learn', label: 'All lessons' }}>
      <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {tiles.map(({ category, count }) => (
          <li key={category.id}>
            <Link
              to={`/learn/${category.slug}`}
              className="group panel flex min-h-12 items-center gap-3 px-3 py-2.5 transition-colors hover:border-cyan/40 hover:bg-graphite-850"
            >
              <CategoryIcon name={category.icon} className="size-[18px] shrink-0 text-steel-400 transition-colors group-hover:text-cyan" />
              <span className="min-w-0 flex-1 text-sm font-medium leading-snug text-paper">{category.title}</span>
              <span className="shrink-0 text-xs tabular-nums text-steel-400">{count === 0 ? 'Coming soon' : `${count} ${count === 1 ? 'lesson' : 'lessons'}`}</span>
            </Link>
          </li>
        ))}
      </ul>
    </HomeSection>
  )
}
