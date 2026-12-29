import { Box, Clock } from 'lucide-react'
import type { ContentStatus, Difficulty } from '@/lib/schemas'
import { cn } from '@/lib/utils'
import { DIFFICULTY_LABEL, DIFFICULTY_RANK, STATUS_LABEL } from './labels'

/** Three-bar difficulty meter with a text label (the bars are decorative). */
export function DifficultyMeter({ difficulty, className }: { difficulty: Difficulty; className?: string }) {
  const rank = DIFFICULTY_RANK[difficulty]
  return (
    <span className={cn('inline-flex items-center gap-1.5 text-xs text-steel-300', className)}>
      <span className="flex items-end gap-[2px]" aria-hidden>
        {[1, 2, 3].map((i) => (
          <span key={i} className={cn('w-[3px] rounded-sm', i <= rank ? 'bg-cyan' : 'bg-graphite-600')} style={{ height: 4 + i * 3 }} />
        ))}
      </span>
      {DIFFICULTY_LABEL[difficulty]}
    </span>
  )
}

export function Duration({ minutes, className }: { minutes: number; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-1.5 text-xs text-steel-300', className)}>
      <Clock aria-hidden className="size-3.5 text-steel-400" />
      {minutes} min<span className="sr-only">ute read</span>
    </span>
  )
}

/** Shown only for a lesson that is not fully written; a complete lesson is the norm and gets no badge. */
export function StatusBadge({ status, className }: { status: ContentStatus; className?: string }) {
  if (status === 'complete') return null
  return (
    <span className={cn('inline-flex items-center rounded-full border border-amber/40 px-2 py-0.5 text-xs text-amber', className)}>
      {STATUS_LABEL[status]}
    </span>
  )
}

/** The lesson includes a working 3D lab. */
export function InteractiveMeta({ className }: { className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-1.5 text-xs text-steel-300', className)}>
      <Box aria-hidden className="size-3.5 text-steel-400" />
      Interactive 3D
    </span>
  )
}
