# Learning Experience Plan

This is the shared product and implementation guide for improving AutoVerse’s learning flow. Keep it current as work ships so future contributors, including Claude, can resume from the same priorities.

## Display themes

The header has a keyboard- and touch-accessible light/dark toggle on every page. Dark remains the default; an explicit choice is saved locally and shared with other open tabs. The head bootstrap applies that choice before paint, and the render-safe theme store in `features/theme/theme.ts` owns live updates. Storage restrictions must not disable switching. Theme changes preserve the open lesson, progress, selected parts, camera and running lab/audio state.

Use the shared CSS palette for surfaces, type, status colours and charts. Graphite/steel names are semantic surface/type roles across both palettes; `line` and `tint` replace literal white borders and overlays, and `control-thumb` stays visible on either track. Canvas charts reread the palette on a theme change, while SVG diagrams use CSS variables. Physical materials and combustion colours keep their meaning in both modes. Certificates retain their separate print palette.

Theme release checks: all 1,204 unit tests and ESLint pass. The full production browser suite passes 124 checks on desktop and phone, with 10 intentional device-specific/duplicate checks skipped. Theme checks cover rendered contrast, saved first paint, navigation/reload persistence, cross-tab updates, blocked storage, keyboard and 320px controls, and uninterrupted engine playback.

## What Is Already Here

AutoVerse has 34 complete lessons, three curated learning paths, four interactive labs, a vehicle system map, local lesson history, completion markers, bookmarks, and quiz scores. The main friction is orientation: the home page has a beginner route, but lesson pages primarily suggest a category neighbor, so learners can lose their place in a curated path. Completion is a button state rather than a clear “you finished / here is what comes next” moment. Progress is saved only in the current browser and device. Several categories have only one lesson, so breadth and depth remain uneven.

## Priorities

### 1. Make the next action obvious

On home, lesson, and progress screens, use the same path order and completion state. Show the learner’s current step, completed/total count, a compact progress bar, and one clear next action. After marking a lesson complete, immediately confirm the change and point to the next unfinished lesson. Keep a category fallback for lessons outside a path. State plainly that progress is local to this browser.

### 2. Teach through engineering history

Add optional, structured “Engineering history” notes to lesson content: a named person or team, the part or advance they contributed to, an approximate year when known, a short human anecdote, and a credible source link. Distinguish pioneers, patents, and practical popularization; avoid claiming a sole inventor when the history is shared or contested. Place notes near the relevant explanation and keep them concise.

### 3. Connect concepts to systems

Once the basic path is coherent, connect lessons to system-map nodes and labs with explicit “why this matters next” cues. Add small feedback after quizzes and labs, then expand thin categories (including tyres, HVAC, body/chassis, and driving) with prerequisite-aware lessons.

### 4. Validate the learning loop

Check a first-time learner can start, identify their place, complete a lesson, continue, refresh, and find the same state on the progress page. Verify keyboard and screen-reader feedback, narrow screens, direct links, and GitHub Pages subpaths.

## Shipped in the First Slice

Lesson pages now show their selected learning path (beginner path preferred when lessons overlap), current step, completed count, progress bar, and next unfinished lesson. Completing a lesson immediately updates that summary and the bottom-of-page continuation link. Lessons outside a curated path use their category order. Four core lessons now carry structured, sourced history notes: Bertha Benz and the early motor car, Otto and Langen's engine work, Duesenberg's production four-wheel hydraulic brakes, and Dunlop's practical tyre alongside Thomson's earlier pneumatic-tyre work. Progress remains local to this browser.

## Shipped in the Second Slice

Home, lesson, and progress pages now resolve the same current path from the most recently visited path lesson (the beginner route wins when paths overlap). Their primary action targets the same first unfinished lesson. The hero action changes from “Start learning” to “Continue learning” when there is history; “Recently viewed” is clearly secondary. Completing every available lesson produces a path-complete message and points to the next unfinished path.

## Shipped in the Third Slice: orientation, depth and people

**Diagnosis (from walking the running app as a first-time learner).** The nav was five peer links and the home page offered ~8 starting points; progress showed only on the lesson strip and `/progress`; lessons were a flat 14-section scroll with the live model at section 4 and the history note *before* anything had been learned; the route strip said "Next path step: …" while pointing at step 1 when the learner was on step 2; labs, the explorer and the map dead-ended; and only 4 of 34 lessons had a history note.

**Principles.** (1) One spine, three depths: every system is taught **Surface → Mechanism → Engineering**, with stories alongside. (2) Feedback comes from real actions — nothing is ticked on the learner's behalf. (3) One obvious next action everywhere, from a single resolver. (4) History is sourced or absent.

**What shipped**

- **Layers.** Every lesson has `layer` (`surface | mechanism | engineering`). `features/progress/curriculum.ts` owns the ladder order, per-layer progress and `resolveNextUp` — the *single* answer to "what next?" used by the header pill, hero, path card, lesson route strip and completion toast. It never mislabels an earlier unfinished step as "next": it names it as skipped.
- **System hubs.** `/learn/:category` is a descent ladder (rungs with progress, per-lesson status, "Up next"), one primary action (Start here / Continue) beside the count of lessons complete, the system's lab and its engineers.
- **Lesson stages.** `Overview → See it work → Go deeper (optional) → Check → Story (optional)`, as a sticky rail and as the order of the page. Stage state is derived (`features/progress/stages.ts`) from evidence in `progress.lessons[topicId]`: the introduction's last paragraph dwelled on, every step read or played, any lab activity, quiz taken, a deeper panel opened or the Technical level chosen, a story opened. When the core stages are done a Finish button appears; "Mark complete anyway" remains for learners who want to skip ahead.
- **Feedback.** Header progress pill (ring + next lesson), toasts for newly completed stages, "core stages complete", lab missions and lesson completion (with the next lesson as a link), status on every ladder row, and a finish card that lists what was and was not covered.
- **Lab missions.** 3–4 per lab (`features/labs/missions.ts`), ticked from the lab store's `activity` record (user actions only — never the playback clock) plus the cues and parameter values that were actually shown. Persisted per lab.
- **Pioneers.** `src/content/pioneers.json` (26 engineers, 1782–1959) replaces per-lesson `historyNote`. Each entry has role, year, headline, an original-wording story, an optional `caution` (disputed credit, doubtful legends), linked lessons and parts, and ≥1 source with the date it was read. Shown as "The story behind it" in lessons, on the `/pioneers` timeline (era groups, system filter, search, deep links), as a "History" chip on the part inspector, in the hub's "Meet the engineers", in search, and in the no-JS prerender.
- **Navigation.** Primary nav: Sound Lab, Explore the Car, Learn, Labs, Pioneers, My Progress. The system map stays reachable from Explore, the home page, the mobile menu and the footer.

**Content rule for history (see AGENTS.md).** Every claim must be on a page that was actually read; where the page does not say it, leave it out. The first pass of research caught several plausible-but-unsupported details (e.g. a 1902 Honold spark-plug claim, a bubble-car origin for the Mini, a fixed 1891 Panhard layout date). Distinguish invention, patent and production milestones; say so when credit is shared or contested; retell in your own words.

**How to add a pioneer.** Add an entry in `scripts/content/build-pioneers.py` (it generates `pioneers.json`; re-run it), citing a source you fetched; link `topicIds` (required) and `componentIds` (optional, shown on the part); run `npm run validate:content -- --strict` and `npx vitest run src/lib/pioneers.test.ts`.

## Shipped in the Fourth Slice: guided tour, certificates and browser tests

**Product tour** (`features/tour/`). An 11-step spotlight tour across the header, a lesson and a lab: a dimmed page with a cut-out around the real element and a card beside it. Start it from the `?` button in the header, the mobile menu, the footer or the search palette (`Take the tour`); first-time visitors on the home page get a dismissible invitation that never starts anything by itself and is never shown again once answered.

- Steps are data in `steps.ts`; targets are `data-tour="…"` anchors. `steps.test.ts` fails if an anchor or a visited route disappears, so a refactor cannot silently break the tour. Add a step by adding an anchor and a step.
- It navigates to the page a step is about (a lesson, then a lab), waits for lazy content and 3D, and falls back to a centred card if a target never appears. It puts the learner back where they started when it ends, and stops quietly if they leave by themselves.
- Accessible: modal dialog with a labelled heading that receives focus on each step, Esc / arrow keys, Tab kept inside the card, and the page behind made `inert`. Respects reduced motion (no transitions). On phones the card fills the width and the menu button stands in for the hidden nav.
- **It leaves no trace in progress.** While the tour is open, passive recording is suspended (`lib/tourState.ts`; `visit`, `signal`, `seeStep`, `completeMission` and lab-mission ticks are ignored). Without this, showing a demo lesson and lab counted as the learner's own reading.

**Certificates** (`features/certificate/`). A "course" is each learning path plus the whole curriculum. A certificate needs **every lesson completed and every quiz taken**, so "Mark complete anyway" cannot skip the knowledge check; the average quiz score is printed on it. It is awarded once (the date is kept even if a lesson is reopened later), announced with a toast, and granted retroactively when the progress or certificate page opens. `/certificate/:courseId` shows the certificate (name entry, print or save as PDF) or exactly what is left. The document is drawn on light paper with container-query units and printed through a dedicated print stylesheet (A4 landscape, only the certificate). It states plainly that it is not independently verifiable: progress is local to the browser, and the certificate number is a reference, not a signature. Clearing progress removes certificates and the stored name.

**Browser tests** (`tests/e2e/`, Playwright, desktop and a Pixel 7 profile, run against the production build): the full start → earn stages → finish → next-lesson → refresh → progress-page loop; the skipped-step regression; the hub; lab missions and the history chip; the whole tour with a check that every spotlight sits on its element; the invitation; certificates (awarding, name, print media, one-lesson-short); and a phone-width check that no page in the sitemap is wider than the screen. That last test exists because the suite caught a real bug: the finish card could widen a lesson page past a phone's width, which pushes fixed elements (toasts, the tour) out of place.

Run them with `npm run test:e2e` (builds first). The first run needs `npx playwright install chromium`.

## Shipped in the Fifth Slice: tactile controls, a lesson island and practice

A UI pass using ideas from Watermelon UI (see `docs/ARCHITECTURE.md`, "Tactile controls and adapted components").

- **Lesson island** (`components/learning/LessonIsland.tsx`). The sticky lesson bar is now a progress ring that opens a panel (what is left in each stage, and an outline of the page with the section being read marked), the five stages joined by a line that fills as they are done, Finish when the core stages are, and the level switch. On phones the active stage is kept in view and the outline replaces the old "On this page" menu. The stage buttons keep their names and `aria-current`, so tests and the tour still find them.
- **Quiz and finish feedback.** One dot per question (jumps between them), a spark for a correct answer given now and a shake for a wrong one (neither on reduced motion, neither replayed when you return to a question), a counting score and a "New best" mark, a finish heading that checks itself, a route progress bar that moves forward when a lesson is finished, and icon morphs on Bookmark and Mark complete.
- **Getting started** (`features/progress/GettingStarted.tsx`, `checklist.ts`). Six first steps (take the tour, open a lesson, try a lab, answer a quiz, finish a lesson, earn a certificate) on Home (hideable, gone once done) and Progress. A step is done only from the stored record: skipping the tour is not taking it, and opening a lab page is not trying a lab.
- **Flashcards** (`features/practice/`). Glossary terms as cards: flip (button or Space), "Got it" / "Again" (buttons, arrow keys or a swipe), "Again" cards come back a few cards later, unseen terms first. Opened from the glossary (all or filtered terms), a lesson's Key concepts and the Progress page; the last answer per term is stored in `practice`, which never touches lesson stages or completion.
- **Progress page.** One line of totals beside the heading (quiz figures only once a quiz has been taken), an activity calendar (days with a finished lesson, quiz, certificate or practised terms, with current and best streak in the learner's own days) and a Practice block with terms known and terms to revisit.

## Course navigation: keep the learner's place visible

Navigation uses stable destination accents in the header and the mobile menu (footer links are plain): cyan for Sound Lab, teal for Explore, blue for Learn, violet for Labs, amber for Pioneers, rose for Progress and indigo for System Map. Desktop labels carry their destination colour; drawers use coloured icons. Current destinations add an underline or edge, weight, a background tint and `aria-current`. Lesson URLs count as Learn. The course outline uses blue for location while completed and in-progress states retain their checkmarks and status colours. Lesson stages have distinct accent markers, with green checkmarks reserved for completion. Every accent has a contrast-safe light and dark palette; focus and current position must remain clear without relying on colour alone.

Navigation release checks use a clean main snapshot containing only the navigation changes: build, lint and all 1,204 unit tests pass. The selected desktop/phone browser suite covers 51 passing checks with one intentional device-specific skip, including actual accent/text contrast in both palettes, current lesson wording, green completion marks, keyboard links, header widths, theme switching, course navigation and tours.

The app has a course outline beside the page, inspired by a documentation sidebar. It keeps the selected course accessible while moving between lessons, system hubs, labs and other pages. At desktop widths it stays available while the page scrolls and can be collapsed for more reading space; below 1280px, **Open course navigation** opens the same outline in a left drawer. The global app menu and each lesson's stage bar keep their separate purposes.

The outline names the selected course, shows completed versus total lessons, and marks the current lesson with its position in the course. The current location is distinct from completion: opening or switching a course does not finish lessons. Completed states come from `progress.completed`, and an in-progress state requires recorded lesson evidence. **All lessons** provides a system-grouped view of the entire curriculum, including lessons outside the three curated paths.

Course selection is a browser-local preference. It must remain selected when a learner opens a lesson shared by several courses and when they refresh. The sidebar, lesson journey, header and continuation actions use the same selected-course context and `resolveNextUp`; they must not independently calculate conflicting next lessons. An unrelated direct lesson link falls back to a route containing that lesson rather than showing an incorrect position in the previously selected course. Choosing a course never navigates, because on Windows the arrow keys change a closed course list one option at a time. A course that includes the open lesson is selected at once. One that does not is only previewed in the outline: the outline shows the course's lessons and next lesson, says the open lesson is not part of it, and offers a way back. Nothing is saved until the learner opens one of that course's lessons, and any navigation ends the preview, including returning to the same lesson through a link or the browser's Back button. Course progress counts completed lessons; certificate eligibility still requires both every lesson complete and every quiz taken.

Keep the active lesson visible within the outline without scrolling the document. Disclosure controls have explicit expanded states; current links expose `aria-current="page"`. The narrow-screen drawer traps focus, closes after a lesson link, and returns focus to its trigger on Escape. Browser checks cover choosing an overlapping course, refresh, explicit completion, keyboard collapse, the drawer at 320px, and complete coverage of published lesson links.

## Next Work

### Engine Sound Lab: the signature experience

`/sound-lab` is the main home-page invitation and a primary navigation destination. It connects production engine layouts from inline-3 to V10 to an animated firing cycle, RPM/throttle controls and audio generated from cylinder firing events. The existing single-cylinder 3D lab remains the place to inspect the four strokes; its header links directly to the sound lab, and the sound lab points back to the engine-layout lesson and cutaway.

The production simulator now has a detailed mechanical 3D cutaway, reusing the original Engine Lab geometry: piston rings, connecting rod, crank, valves, springs, followers and half-speed cams. The default selected-cylinder view matches the cutaway teaching style; Whole engine shows the selected preset's complete cylinder banks. Cylinder buttons, orbit/zoom/reset buttons and the diagram fallback keep the model usable with a keyboard and without WebGL. Its frame bus follows the synthesiser's actual RPM, with a live rev counter and a cycle-locked pressure trace. The geometry and generic DOHC valvetrain are illustrative. Reduced motion freezes the mechanism and cancels active firing effects. Static 3D views render on demand rather than running a continuous GPU loop.

Exhaust rendering uses one shared continuous-gas renderer across all 19 Sound Lab presets, in both Whole engine and Cylinder cutaway views; there are no moving exhaust-point markers. Each header is a column of gas that is always full: when its exhaust valve opens the blowdown surges it along (a substantial share of the gas leaves by bottom dead centre), the piston pushes out the rest, and while the valve is shut the column stands still and cools towards the pipe walls. Beyond the header the gas moves on through the collectors and tailpipes and leaves each outlet as one plume that widens, slows, rises and fades. Revs and throttle together set how hot and thick the gas is, the pipes cool it by the second (so it reaches the tailpipe hotter at high revs), and only sustained hard running makes the first stretch of a header glow. A diesel's gas is cooler and sootier, and the Subaru boxer's longer bank-B pipes reach its shared pipe later. Headers match the size of the head's exhaust port. On the light theme the haze darkens and the glow covers what is behind it, so the gas still reads. The note under the 3D view describes the current state (running, stopped or still view) and says what is illustrative: heat colours, haze and pipe glow are teaching cues, the pipework is simplified, and the renderer is not a CFD calculation; the sound remains synthesised. Stopped engines and reduced motion show no exhaust flow. Keep the gas on the same piecewise curves as the visible pipes, keep `exhaust.ts` as the single source for the flow model (the shader reads its table), and drive it from the existing shared frame bus.

The latest refinement keeps pipe walls clearer face-on while retaining their outlines, and lets the first stretch of a header warm after sustained high revs. Header heat follows elapsed playback time rather than camera redraws. Each outlet has one plume combining its cylinders with their individual travel delays; a shared outlet must not duplicate overlapping plumes or start before gas reaches it. Keep the dense first stretch visible in whole-engine framing while letting the faint far end disperse.

Production presets keep their real bank angles, crankpin geometry and verified firing sequences. Geometry experiments must be labelled as experiments, rather than implying every slider combination was sold in a vehicle. Audio starts only on a learner's explicit action and is stopped when leaving the page. The firing rhythm is grounded in engine data; exhaust tone and runner transfer settings are illustrative synthesis, not measured recordings. Keep that distinction visible when promoting the feature. The reference is Hagerty's Jason Cammisa V10 episode; it is credited and linked, with no copied audio.

This is an exploration tool, so simply visiting or listening does not complete lessons or award stages. The curriculum resolver and evidence rules above continue to own learning progress.

1. **Cover the remaining lessons with stories.** 9 of 34 lessons have no linked engineer yet: alternator and charging, cooling, diagnosing warning signs, driveshafts and CV joints, gear ratios, lubrication, mechanical sympathy, pistons and crankshaft, routine maintenance. Add only where a source supports it (the Rzeppa CV joint was left out because the page read did not name his employer).
2. **Deepen quiz and lab feedback.** Explain *why* a chosen wrong answer is wrong; show a short result after a lab mission set; link wrong answers back to the step that teaches it.
3. **Build depth.** Expand sparse categories (tyres, HVAC, body/chassis, driving) with prerequisite-aware lessons at each layer.
4. **Validate usability.** Test first-time navigation end to end in Playwright (start → stages → finish → next → refresh → progress page), keyboard and screen-reader feedback, narrow screens, direct links, and GitHub Pages subpaths (`/AutoVerse/`).
5. **Run the browser tests in CI** (a workflow step before deploy) and add a keyboard-only and screen-reader pass on the tour.
6. **Optional certificate polish:** a downloadable image, and a per-system certificate if the curriculum grows.
7. **Carry layers into the system map and explorer** (completion rings on map nodes; "visited" markers on explorer systems).

Consider progress export or cross-device sync after the core learning flow is clear.


## Compact workspaces

Use space for the task: keep a logical control group together within a typical laptop viewport, rather than scaling decorative cards with the screen width. The progress calendar has bounded day heights and a bounded month width; activity and the getting-started checklist sit side by side on desktop and stack on phones. Keep selected-day details below the month, with recording limitations available in an expandable note. Course navigation uses a 256 px outline with compact rows, preserving the current lesson, completion state and continuation action.

The Sound Lab starts with a short instruction and an expandable introduction that always identifies the audio as synthesised. Engine selection is a bounded scrolling list on desktop and a horizontal strip on phones. Keep engine identity, playback, speed/throttle and the 3D cutaway in one workspace; put firing analysis and bank experiments in distinct sections below. Default the cutaway to a compact viewport-relative height, with an explicit Expand view control for close inspection that preserves the canvas, running engine and settings. Group camera and cylinder controls beneath it; longer mechanism/exhaust explanations remain available in the view guide. Preserve readable text, keyboard actions, touch targets, theme contrast, reduced-motion behaviour and all progress evidence rules when making layouts denser.


## Plain information layout

Each screen has one dominant element and one filled action. Group with spacing and headings first, then a divider, and use a card (`.panel`) only for something that is a unit of its own: a lesson, a lab, a control panel. Do not put a card inside a card. Rows of the same thing share one panel with dividers, and the whole row is the link, with an arrow or chevron that shows it before hover.

- **Say it once.** A count, status or next step appears in one place per screen. Do not repeat the page title in a kicker above it, and do not add a sentence that says what the heading or control already says.
- **Words.** The groups are systems, courses, lessons and labs; a finished lesson is complete. Sentence case, no uppercase kickers, no zero-padded numbers, and a separate line or a comma where a dot or pipe would join unrelated facts. Buttons name what they open or do.
- **Badges mark exceptions** (Beta, Up next, Differs from production), never the normal state. A zero total that asks nothing of the learner is left out.
- **Type.** Nothing below 12px outside diagrams. Monospace is for equations, code and keyboard keys; numbers that line up or change use tabular figures.
- **Decoration.** The engineering grid belongs behind 3D scenes and lab drawings. No glows, gradients, coloured side borders or pulsing dots elsewhere.
- **Teaching disclaimers** are one visible line that opens the full note, so they stay honest without taking the explanation's space.

In the Sound Lab, engine identity and playback controls span the workspace, with the 3D model beside firing data and pressure. Its container query responds to the content width left after the course outline and engine picker. Rhythm and bank experiments share a second row; comparisons and reference links use their own grids. Stack tiles in the same DOM order on phones, use zero-minimum grid tracks, and let long content wrap or expand. Do not use automatic dense packing that changes the visual reading order, crop meaningful data to force uniform card heights, or reduce text/touch accessibility to achieve density. Retain the existing resolver, evidence, tour and certificate rules.
