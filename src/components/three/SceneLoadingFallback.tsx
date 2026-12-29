import { useProgress } from '@react-three/drei'

interface SceneLoadingFallbackProps {
  /** True until the scene has drawn its first frames (or the caller's own readiness signal). */
  pending?: boolean
}

/**
 * DOM overlay inside the scene while it is not drawn yet: the canvas is
 * blank while three.js compiles shaders and builds geometry, and while drei
 * loaders fetch models (then a progress bar shows). It goes once the first
 * frames are on screen, so a lab never shows an empty canvas.
 */
export function SceneLoadingFallback({ pending = false }: SceneLoadingFallbackProps) {
  const { active, progress } = useProgress()
  const loadingAssets = active && progress < 100
  if (!pending && !loadingAssets) return null
  return (
    <div className="pointer-events-none absolute inset-0 z-10 grid place-items-center" role="status" aria-live="polite" data-testid="scene-loading">
      <div className="skeleton-delay panel flex w-56 flex-col gap-2 px-4 py-3">
        <span className="flex justify-between gap-2 text-xs tabular-nums text-steel-300">
          Loading 3D model…
          {loadingAssets && <span>{Math.round(progress)}%</span>}
        </span>
        <div className="h-1 overflow-hidden rounded bg-graphite-700" aria-hidden>
          {loadingAssets ? (
            <div className="h-full bg-cyan transition-[width]" style={{ width: `${Math.round(progress)}%` }} />
          ) : (
            <div className="h-full w-full bg-cyan/60 motion-safe:animate-pulse" />
          )}
        </div>
      </div>
    </div>
  )
}
