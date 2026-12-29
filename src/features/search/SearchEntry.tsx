import { useState } from 'react'
import { Search } from 'lucide-react'
import { cn } from '@/lib/utils'
import { openSearch } from './events'
import { isApplePlatform } from './shortcuts'

interface SearchEntryProps {
  /** Pre-fills the search when the field is activated. */
  query?: string
  /** Visible text of the field-style button. */
  placeholder?: string
  className?: string
}

/** A field-shaped button that opens the site search (the one in the header, via the open-search event). */
export function SearchEntry({ query, placeholder = 'Search lessons, labs and parts…', className }: SearchEntryProps) {
  const [apple] = useState(isApplePlatform)
  return (
    <button
      type="button"
      onClick={() => openSearch(query)}
      aria-haspopup="dialog"
      aria-keyshortcuts={apple ? 'Meta+K /' : 'Control+K /'}
      className={cn(
        'group flex min-h-11 w-full items-center gap-3 rounded-lg border border-input bg-graphite-900 px-3 text-left text-steel-400 transition-colors hover:border-cyan/50 hover:text-steel-300',
        className,
      )}
    >
      <Search aria-hidden className="size-4 shrink-0" />
      <span className="min-w-0 flex-1 truncate text-sm">{placeholder}</span>
      <kbd aria-hidden className="hidden shrink-0 rounded border border-line/10 bg-graphite-800 px-1.5 py-0.5 font-mono text-xs text-steel-400 sm:inline">
        {apple ? '⌘K' : 'Ctrl K'}
      </kbd>
    </button>
  )
}
