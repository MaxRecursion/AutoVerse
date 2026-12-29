# Interface simplification audit, December 2026

A review of every screen for text, decoration and structure that did not help the learner, and the changes made. No lesson content, progress rules, simulation maths, stored data or routes were changed.

"Before" is commit `db6b3aa`. Both versions were built for production and captured in Chrome with the same saved progress, at 1440, 1280, 1024, 768 and 390px.

## 1. Page-by-page audit

Totals over 20 pages and states at 1440px: words 19,978 → 16,361, bordered boxes 1,287 → 532, uppercase labels 296 → 0, text below 12px 771 → 72 (what is left is lettering inside diagrams and gauges).

| Page | Main problems | Result |
|---|---|---|
| Home | Two filled Sound Lab buttons, a slogan above a slogan, three stat tiles, a second search box, a "Choose your depth" block repeating Learn and Labs | One filled action, the model, then course, labs and systems. 40% shorter |
| Labs | Kicker and heading said the same thing; every lab numbered and badged "Complete"; lessons listed in two places | One description, one lesson line, one button per lab. Only unfinished labs get a badge |
| All lessons | Bordered tags inside every card, with a lesson's facts split above and below its title | Title, summary, then one line of difficulty, time and "Interactive 3D". 41% shorter on phones |
| System page (e.g. Engine) | Boxed ladder rungs inside boxes, a progress ring beside the same count in words | Three headed lists and one count |
| Lesson | A boxed progress card explained what the stages were, then listed every skipped lesson; "optional" printed twice; each source repeated the same note | Two-line position, one next step. The 3D scene stays in view while the explanation is read |
| Engine, gearbox, brake and suspension labs | The current stroke or gear was named four or five times; the play controls sat below the fold at 1440 × 900; a six-line disclaimer took the explanation's space | Named once in the scene and once as the heading. Controls fit the first screen. One disclaimer line that opens in full |
| Sound Lab | "Signature lab" kicker, long introduction, boxed controls inside boxes, cute section names | Engine, controls, model and data first. Plain section names |
| Explore the car | Pulsing dot, boxed rows, repeated instructions | Flat rows with an arrow. Model credit is always reachable |
| System map | The selected part was named twice; blueprint grid behind the diagram | Named once, plain background |
| My progress | Four stat tiles (three showing 0 or a dash), boxed streaks, ring beside a percentage beside a count, "Clear all progress" at the top | Current course first, totals in one line, "Clear all progress" at the end. 35% shorter, 47% on phones |
| Glossary | A box around each of 147 terms | Three plain columns. 37% shorter |
| Pioneers | Amber boxes, uppercase lines joined by dots | Year, person, contribution, one action |
| Sources & credits | Titled "How AutoVerse is made"; tiles counting "external articles catalogued", implementation detail | Only what a reader needs: originality, further reading, model credits, limits |
| Certificate | A kicker, a heading and a box for one message | One heading and what is still needed |
| Page not found | Told the visitor "Nothing is mounted at …" | Says the page was not found, offers a search and popular pages |
| Header, footer, course outline | A coloured dot beside every coloured link, "Your learning space" title, footer links repeating the header in two places | Label colour alone, one course control, short footer |
| Tour, search, flashcards, messages | Pulse, segments and a counter together; coloured left borders | One counter, plain surfaces |

| Page | Height at 1440 | Height at 390 | Words | Boxes | Uppercase labels | Text under 12px |
|---|---|---|---|---|---|---|
| Home | 3,667 → 2,198 | 8,465 → 4,658 | 1,095 → 488 | 112 → 30 | 37 → 0 | 91 → 0 |
| Labs | 1,841 → 1,240 | 4,352 → 2,634 | 440 → 260 | 46 → 9 | 35 → 0 | 37 → 0 |
| All lessons | 4,327 → 3,799 | 11,228 → 6,584 | 1,974 → 1,714 | 97 → 38 | 1 → 0 | 12 → 0 |
| Engine system | 1,786 → 1,245 | 3,631 → 2,529 | 483 → 372 | 18 → 4 | 12 → 0 | 13 → 0 |
| Lesson with a lab | 9,955 → 8,826 | 14,500 → 12,827 | 2,375 → 2,144 | 132 → 112 | 28 → 0 | 71 → 7 |
| Lesson without a lab | 6,469 → 5,503 | 8,920 → 7,489 | 1,505 → 1,304 | 56 → 42 | 18 → 0 | 34 → 2 |
| Engine lab | 1,078 → 986 | 2,555 → 2,357 | 291 → 245 | 27 → 22 | 6 → 0 | 26 → 0 |
| Sound Lab | 2,314 → 2,138 | 4,803 → 4,202 | 808 → 692 | 67 → 61 | 18 → 0 | 72 → 37 |
| Explore the car | 2,496 → 2,022 | 4,263 → 3,727 | 998 → 918 | 34 → 16 | 13 → 0 | 42 → 0 |
| My progress (new) | 2,747 → 1,772 | 5,632 → 3,007 | 634 → 373 | 67 → 12 | 12 → 0 | 43 → 0 |
| My progress (in use) | 3,032 → 2,129 | 5,906 → 3,617 | 628 → 409 | 64 → 14 | 12 → 0 | 46 → 0 |
| Glossary | 17,574 → 11,119 | 31,606 → 28,551 | 4,321 → 4,254 | 248 → 2 | 1 → 0 | 1 → 0 |
| Pioneers | 3,699 → 2,779 | 6,779 → 6,113 | 794 → 711 | 67 → 41 | 27 → 0 | 27 → 0 |
| Sources & credits | 3,803 → 2,320 | 5,673 → 3,314 | 686 → 392 | 32 → 4 | 5 → 0 | 17 → 0 |

## 2. Issues by priority

Each was checked in rendered screens at the five widths and by the tests in section 8.

| Priority | What was wrong | Why it mattered | What changed |
|---|---|---|---|
| High | Text too faint in the dark theme: 247 pieces of text on 12 pages were below the 4.5:1 minimum | Labels, times and counts were hard to read | Lighter greys and no text below 12px. Now none. In the light theme, cyan and inactive tabs were darkened so selected items pass too |
| High | Lab play controls were below the fold on a 1440 × 900 screen | The main control of a lab was hidden on arrival | The workspace is sized to the space under the page title |
| High | Several things competed to be first on Home and My progress | A new learner could not tell where to begin | One filled action; the current course leads My progress |
| High | The same fact was repeated (stroke, course progress, next lesson) | Readers compare copies to see if they differ | One place per screen |
| Medium | A box around almost everything, often inside another | Everything looked equally important, and phones lost width to padding | Spacing and headings first, then dividers; cards only for units of their own |
| Medium | Uppercase monospaced kickers above headings (296) | They cost a line and repeated the heading | Removed; `.eyebrow` is now `.label`, used only to name a control or value |
| Medium | Several words for one thing: path, route, course; category, system; mission, laboratory, lab; "Beginner" for both a lesson's difficulty and an explanation level | Learners had to work out whether they differed | System, course, lesson, lab, complete; the levels are Simple and Technical |
| Medium | Lesson outline panel was cut off at the top when it opened upward | The stage list could not be read | It is limited to the space available and scrolls |
| Medium | In a lesson, the 3D scene scrolled away beside a much taller explanation | Stroke buttons changed a model that was out of view | The scene stays in view beside the text |
| Low | Badges on normal states, glows, gradients, pulsing dots, blueprint grid behind diagrams and text | Attention drawn to nothing | Removed; the grid stays behind 3D scenes and lab drawings |
| Low | Certificate rows had two links, and only the words were clickable | Small targets, unclear choice | The whole row opens what is still needed |

## 3. Unnecessary elements removed

- Home: lesson, lab and part counts; layout chips; "Live model" marker, figure number and drawing-corner marks; second search box; "Choose your depth" block; second Sound Lab promotion (its card is on Labs).
- My progress: four stat tiles, streak boxes, progress segments, "What activity includes", per-section counts.
- Sources & credits: count and status tiles, on-page menu, closing buttons.
- Labs: lab numbers, "Complete" badges, stroke counter in the readout, "Selected" and "Stroke 1 of 4" kickers.
- Everywhere: nav dots, coloured side borders, glow, shimmer and panel sheen, pulse animations, zero-padded numbers, icons that repeated the word beside them.

## 4. Before and after copy

| Where | Before | After |
|---|---|---|
| Home heading | See it move. Hear it fire. | See and hear how cars work |
| Home labs | Interactive laboratories / Run the machinery yourself | 3D labs |
| Home systems | Browse by system / Take the car apart, system by system | Lessons by system |
| Labs | Laboratories / Interactive engineering labs | Labs |
| My progress | My progress / Your learning so far | My progress |
| Glossary | Reference / Car glossary: automotive terms explained | Car glossary |
| Credits | About / How AutoVerse is made | Sources & credits |
| Lab tasks | Lab missions 0/4; "Mission complete: Select the piston" | Things to try, 0 of 4 done; "Done: Select the piston" |
| Lesson position | You're on step 2. Work through the stages below to finish it. | Step 2 of 9 in How a car moves |
| Finish card | in Beginner: how a car moves | in How a car moves |
| Sound Lab note | About the sound · Synthesised, not recorded. | Synthesised sound: how it is made |
| Sound Lab | Bend the V: bank angle and crankpins | Change the V |
| Sound Lab | Experiment · not production | Differs from production |
| Sound Lab | Go inside the sound | Learn more |
| Explanation level | Beginner / Technical (Basic / Tech on phones) | Simple / Technical |
| 3D loading | Five different messages | Loading 3D model… |
| Page not found | Nothing is mounted at … | Page not found, with a search for the words in the address |

The explanation levels were renamed after the screenshots below were taken, so those still show "Beginner" on the switch.

## 5. Components simplified, merged and reused

- `components/three/ExplainParts.tsx` (new) replaces four copies of the live-value table, headings and lesson links in the engine, gearbox, brake and suspension labs.
- `LabWorkbench` and `workbenchLayout` hold the disclaimer line, tab bar and scene sizing for all four labs and for labs inside lessons.
- `CourseCard` serves the current and other courses on My progress. `PathAction` and `resolveNextUp` are still the only source of the next step, and now use the same course name as the rest of the app.
- `SearchEntry` moved from Home to `features/search`, where the not-found page uses it.
- `.panel`, `.label` and `.annotation` in `globals.css` carry the surface and text rules, so sibling pages changed together.

## 6. Before and after screenshots

![Home](ui-audit/home-1440.webp)
![My progress](ui-audit/progress-active-1440.webp)
![Labs](ui-audit/labs-1440.webp)
![Sound Lab](ui-audit/sound-lab-1440.webp)
![Lesson](ui-audit/topic-1440.webp)
![Brake lab](ui-audit/lab-braking-1440.webp)
![Engine system](ui-audit/category-1440.webp)
![Explore the car](ui-audit/explore-1440.webp)
![System map](ui-audit/map-1440.webp)
![Glossary](ui-audit/glossary-1440.webp)
![Pioneers](ui-audit/pioneers-1440.webp)
![Sources and credits](ui-audit/about-1440.webp)
![Home, engine lab and My progress on a phone](ui-audit/phone-390.webp)

## 7. Responsive verification

All 21 pages and states were captured at the five widths (105 screens): none scrolls sideways and none logged a console error. Key pages were then inspected by eye at each width, and the light theme at 1440 and 390px. Twenty interactive states were opened as well: menus, search with and without results, tour, lesson outline, quiz answer, finished lesson, selected part, empty filters, running engine.

![Home and lesson at five widths](ui-audit/responsive-home-lesson.webp)
![Brake lab and My progress at five widths](ui-audit/responsive-lab-progress.webp)
![Light theme](ui-audit/light-theme.webp)

## 8. Functional regression results

| Check | Result |
|---|---|
| Typecheck, lint, production build | Pass, 63 pages prerendered |
| Unit tests | 1,224 pass (1,235 before; the difference is tests of removed code) |
| Browser tests, desktop and phone | 135 pass, 11 skipped by design (each is for one screen size) |
| Strict content validation | 0 errors, 0 warnings |
| Text contrast, 12 pages, both themes | No failures in readable text (dark had 247) |

Two problems introduced during this work were caught and fixed before release: the lesson position had stopped being announced when the course is switched, and selected items in the light theme were slightly too faint.

Tests that check wording were updated to the new copy. One Sound Lab test compared screenshots byte for byte and could catch the page header in the picture; it now centres the engine and compares pixels.

## 9. Obsolete code removed

About 1,500 fewer lines in `src`. Removed: `LearningJourney` and its test, `totalMinutes`, `SEARCH_SUGGESTIONS`, `layerProgress`, `systemCategory`, the scene loading-label option, the `.eyebrow`, glow, shimmer and pulse styles, and four duplicated lab tables. A scan of exports found nothing left unused by these changes.

## 10. Decisions that need a person

1. **"Laboratory" in lab titles.** Everything else says "lab". The titles also feed search results and share images, so renaming them affects search.
2. **First action on Home.** The product guidance makes the Sound Lab the main invitation. If the goal is course completion, "Start learning" should be the filled button.
3. **Six link colours in the header.** They are an established part of the brand and were kept. One colour with an underline for the current page would be calmer.
4. **Two progress figures.** The header counts all 34 lessons, the outline counts the chosen course.
5. **Length of a lesson.** About 8,800px at 1440 even after this pass. Splitting the stages into tabs would be a redesign.
6. **Glossary on phones.** Still 28,500px, because every definition is shown. Collapsing by letter would shorten it but hide definitions.
