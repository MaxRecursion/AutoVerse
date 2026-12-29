import type { ReactNode } from 'react'
import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import { cn } from '@/lib/utils'
import { Reveal } from './Reveal'

interface HomeSectionProps {
  /** Used for the section anchor and its heading id. */
  id: string
  title: string
  description?: ReactNode
  /** Optional "see all" link on the right of the heading. */
  action?: { to: string; label: string }
  children: ReactNode
  className?: string
}

/** A homepage band: a heading row over its content, revealed once on scroll. */
export function HomeSection({ id, title, description, action, children, className }: HomeSectionProps) {
  const headingId = `${id}-heading`
  return (
    <section id={id} aria-labelledby={headingId} className={cn('min-w-0 scroll-mt-20', className)}>
      <Reveal>
        <div className="mb-3 flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
          <div className="max-w-2xl">
            <h2 id={headingId} className="text-xl font-semibold text-paper">
              {title}
            </h2>
            {description && <p className="mt-1 text-sm leading-relaxed text-steel-300">{description}</p>}
          </div>
          {action && (
            <Link to={action.to} className="relative hit-area inline-flex min-h-9 items-center gap-1.5 rounded-md text-sm text-cyan underline-offset-4 hover:underline">
              {action.label}
              <ArrowRight aria-hidden className="size-4" />
            </Link>
          )}
        </div>
        {children}
      </Reveal>
    </section>
  )
}
