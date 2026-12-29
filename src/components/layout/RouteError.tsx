import { useRouteError } from 'react-router'
import { Button } from '@/components/ui/button'

/** Shown when a page fails to load or render: what happened, and the two ways on. */
export function RouteError() {
  const error = useRouteError()
  if (import.meta.env.DEV) console.error('[route]', error)
  return (
    <main className="mx-auto grid min-h-dvh max-w-xl place-content-center gap-4 px-6 text-center">
      <h1 className="text-3xl font-semibold">This page didn’t load</h1>
      <p className="text-steel-300">Check your connection and reload. Your progress is saved in this browser.</p>
      <div className="flex flex-wrap justify-center gap-2">
        <Button className="h-10" onClick={() => window.location.reload()}>
          Reload the page
        </Button>
        <Button asChild variant="outline" className="h-10">
          <a href={import.meta.env.BASE_URL}>Go to the home page</a>
        </Button>
      </div>
    </main>
  )
}
