import { ArrowRight, AudioLines } from 'lucide-react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { useCourseNextUp } from '@/features/course-navigation/useCourseNextUp'
import { HeroEngine } from './HeroEngine'
import { startLearningHref } from './homeData'
import { Reveal } from './Reveal'

/** Above the fold: what this is, the two main actions, and the live engine. */
export function HeroSection() {
  // The same answer as the header's progress pill, so the page never gives two different "next" lessons.
  const nextUp = useCourseNextUp()
  const startHref = startLearningHref(nextUp.topic)
  const startLabel =
    nextUp.kind === 'start'
      ? 'Start learning'
      : nextUp.kind === 'continue' || nextUp.kind === 'next' || nextUp.kind === 'revisit'
        ? 'Continue learning'
        : nextUp.kind === 'new-route'
          ? 'Start the next course'
          : 'Browse all lessons'

  return (
    <section aria-labelledby="home-heading" className="border-b border-line/[0.06]">
      <div className="mx-auto grid w-full max-w-[1400px] grid-cols-1 items-center gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-x-10 lg:py-8">
        <div className="max-w-xl">
          <h1 id="home-heading" className="text-3xl font-semibold leading-[1.1] text-paper sm:text-4xl xl:text-5xl">
            See and hear how cars work
          </h1>
          <p className="mt-3 text-base leading-relaxed text-steel-300">
            Short lessons in plain language, 3D machinery you can take apart, and the sound of real engine layouts from three cylinders to ten.
          </p>
          <div className="mt-5 grid grid-cols-1 gap-2 sm:flex sm:flex-wrap">
            <Button asChild className="h-11">
              <Link to="/sound-lab">
                <AudioLines aria-hidden />
                Open the Sound Lab
              </Link>
            </Button>
            <Button asChild variant="outline" className="h-11">
              <Link to={startHref}>
                {startLabel}
                <ArrowRight aria-hidden />
              </Link>
            </Button>
          </div>
        </div>

        <Reveal trigger="mount" delay={0.1} className="min-w-0">
          <HeroEngine />
        </Reveal>
      </div>
    </section>
  )
}
