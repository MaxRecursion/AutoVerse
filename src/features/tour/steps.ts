/**
 * The product tour: what it says and where it points. Pure data — the host
 * (TourHost.tsx) turns it into a spotlight and a card. Targets are
 * `data-tour="…"` anchors in the app; steps.test.ts fails if one disappears.
 */

export interface TourStep {
  id: string
  /** Shown beside the step count so a learner knows which part of the app they are in. */
  chapter: string
  /** Router pathname this step lives on. The tour navigates there first; omit for steps that work on any page. */
  route?: string
  /** `data-tour` anchor to spotlight. Omit for a centred card. */
  target?: string
  /** Tried first on narrow screens, e.g. the menu button standing in for the hidden nav. */
  narrowTarget?: string
  title: string
  body: string
  /** One short, concrete thing to try. */
  tip?: string
}

const anchor = (name: string) => `[data-tour="${name}"]`

export const TOUR_STEPS: readonly TourStep[] = [
  {
    id: 'welcome',
    chapter: 'Welcome',
    route: '/',
    title: 'Welcome to AutoVerse',
    body: 'This 60-second tour shows where to go, what the 3D labs do and how your progress is kept.',
    tip: 'Press Esc at any time to leave. You can replay the tour from the ? button.',
  },
  {
    id: 'nav',
    chapter: 'Find your way',
    target: anchor('nav'),
    narrowTarget: anchor('menu-button'),
    title: 'Find your way around',
    body: 'Sound Lab plays real engine layouts. Explore the Car shows the whole vehicle. Learn lists every lesson. Labs are working 3D models. Pioneers covers who developed each part.',
  },
  {
    id: 'progress-pill',
    chapter: 'Find your way',
    target: anchor('progress-pill'),
    title: 'Your next lesson',
    body: 'The ring shows how much you have completed. Select it on any page to go to your next lesson.',
    tip: 'Progress is saved only in this browser. There is no account.',
  },
  {
    id: 'search',
    chapter: 'Find your way',
    target: anchor('search'),
    title: 'Search',
    body: 'Find lessons, labs, parts and engineers.',
    tip: 'Press ⌘K or Ctrl+K from anywhere, or just /.',
  },
  {
    id: 'stages',
    chapter: 'Learn a lesson',
    route: '/topics/four-stroke-cycle',
    target: anchor('stage-rail'),
    title: 'Lesson stages',
    body: 'A stage ticks when you read, try or answer it. Select the ring to see what is left and jump around the page. When the core stages are done, a Finish button appears.',
    tip: 'Optional stages never block you from finishing.',
  },
  {
    id: 'lesson-lab',
    chapter: 'Learn a lesson',
    route: '/topics/four-stroke-cycle',
    target: anchor('lesson-lab'),
    title: 'Text and 3D together',
    body: 'Select “Show in 3D” on any step and the engine jumps to that moment. Select a part to highlight it.',
    tip: 'Drag to orbit. Pinch or scroll to zoom.',
  },
  {
    id: 'lab-toolbar',
    chapter: 'Run a lab',
    route: '/labs/engine',
    target: anchor('lab-toolbar'),
    title: 'Take it apart',
    body: 'Show part names, explode the assembly, bring every part back or reset the camera.',
  },
  {
    id: 'lab-transport',
    chapter: 'Run a lab',
    route: '/labs/engine',
    target: anchor('lab-transport'),
    title: 'Control the animation',
    body: 'Play, pause, step, drag the timeline or slow it to a tenth of the speed. The explanation follows.',
  },
  {
    id: 'lab-missions',
    chapter: 'Run a lab',
    route: '/labs/engine',
    target: anchor('lab-missions'),
    title: 'Things to try',
    body: 'Each lab has a short checklist. Items tick when you do them, such as selecting a part or changing gear.',
  },
  {
    id: 'lab-parts',
    chapter: 'Run a lab',
    route: '/labs/engine',
    target: anchor('lab-parts'),
    title: 'Every part, listed',
    body: 'The Parts tab lists, hides and isolates each part. Select one to read what it does and who developed it.',
  },
  {
    id: 'finish',
    chapter: 'You are set',
    route: '/',
    title: 'Start with the big picture',
    body: 'The first lesson shows how the whole car fits together. Finish a course to earn its certificate.',
    tip: 'Replay this tour any time from the ? button in the header.',
  },
]

export const TOUR_LENGTH = TOUR_STEPS.length
