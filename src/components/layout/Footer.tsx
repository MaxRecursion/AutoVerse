import { Link } from 'react-router'

/** Pages the header does not list. Everything in the header stays out of here, so each destination appears once. */
const LINKS = [
  { to: '/glossary', label: 'Glossary' },
  { to: '/map', label: 'System map' },
  { to: '/about', label: 'Sources & credits' },
] as const

const ITEM = 'relative hit-area inline-flex min-h-8 items-center hover:text-paper pointer-coarse:min-h-12'

export function Footer() {
  return (
    <footer className="border-t border-line/[0.06] bg-graphite-950 pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto flex max-w-[1600px] flex-col gap-3 px-4 py-6 text-xs text-steel-400 sm:px-6 md:flex-row md:items-center md:justify-between">
        <p>Simulations are simplified for teaching.</p>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-5 gap-y-1 pointer-coarse:gap-y-0">
          {LINKS.map((l) => (
            <Link key={l.to} to={l.to} className={ITEM}>
              {l.label}
            </Link>
          ))}
          <a href="https://maxrecursion.dev" className={ITEM}>
            Made by Akshay Kulkarni
          </a>
        </nav>
      </div>
    </footer>
  )
}
