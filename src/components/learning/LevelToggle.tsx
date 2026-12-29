import { Segmented } from '@/components/ui/segmented'
import type { ExplanationLevel } from '@/lib/schemas'
import { withViewTransition } from '@/lib/viewTransition'
import { usePreferences } from '@/stores/preferences'

/**
 * Simple / Technical switch. A global preference (persisted locally), so it
 * applies across lessons and labs; lesson pages keep the reader's place when it
 * changes (see useLevelScrollAnchor). "Simple" is stored as `beginner`, the key
 * lessons and saved preferences use; on screen, "Beginner" is a lesson's difficulty.
 */
export function LevelToggle({ className }: { className?: string }) {
  const level = usePreferences((p) => p.level)
  const setLevel = usePreferences((p) => p.setLevel)
  return (
    <Segmented<ExplanationLevel>
      value={level}
      // The page's text is rewritten for the new level: cross-fade it rather than swap it abruptly.
      onValueChange={(v) => withViewTransition(() => setLevel(v))}
      aria-label="Explanation level"
      className={className}
      options={[
        { value: 'beginner', label: 'Simple' },
        { value: 'technical', label: 'Technical' },
      ]}
    />
  )
}
