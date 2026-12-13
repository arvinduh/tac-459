# Design system

The site sells a course to prospective students, so it should read like a calm,
confident page on paper. Every visual choice below has one job; if a new element
does not fit a role here, change this file first, then the code.

All raw values live in `src/styles/tokens.css`. Components use the semantic
tokens (`--color-brand`, `--text-lg`, …), never hex codes or pixel sizes.

## Principles

- **Flat.** No boxes, panels, cards or shadows. Content sits on the paper, and
  spacing separates rows; a hairline sits only under a section head.
- **One picture.** The semester line is the site's only figure, and it is real
  course information. Anything that has weeks lights them on it.
- **Most important first.** Home tells the story, each page goes one level
  deeper, and a week shows only its title until opened.
- **Say what a row does.** An arrow on the right means the row goes to another
  page. A row without one either holds its weeks on the semester line when
  clicked (tap again to let go) or is only text. A soft pill slides behind the
  row the mouse is on and rests on the held one, as on arvinduh.github.io/web.
  Touch screens get every view by tapping, never by holding.
- **Previews add, never replace.** On screens with a mouse and room, a row can
  show a small frosted card in the margin beside it (`data-preview`): a
  miniature of the page it leads to, fading at the bottom, with one line of
  facts underneath. Lists that carry previews keep a reading width (46rem) so
  the card always comes off to the side and never covers the list. A preview is
  never text alone, and nothing lives only in a preview.
- **One way to do each thing.** One control switches tracks, one tap opens a
  week, one click opens a product.

## Color

| Color                 | Role                                                                            |
| --------------------- | ------------------------------------------------------------------------------- |
| Ink `#1f1f1d`         | Text, the lectures lane, focus rings                                            |
| Paper `#f6f5f1`       | Every page background                                                           |
| Muted `#575550`       | Prose under a title                                                             |
| Subtle `#726e67`      | Data and quiet links (4.6:1 on paper, the floor for text)                       |
| Lane grey `#7f7b72`   | The company overview lane                                                       |
| Cardinal `#900`       | The capstone lane, its data, the demo day dot, link hovers, one headline phrase |
| Hairline (ink at 16%) | Section heads, the semester rail                                                |

Cardinal is the one USC color and the one accent. It never fills more than a
thin line or a dot, apart from one short phrase of the home headline.

## Type

| Family         | Means           | Used for                                            |
| -------------- | --------------- | --------------------------------------------------- |
| Crimson Pro    | A title         | Page titles, track promises, sheet and card names   |
| Inter          | The voice       | Everything people read                              |
| JetBrains Mono | Data to look up | Weeks, terms, roles, tags; uppercase, `.data` class |

Crimson is set at 400 and italic marks only the home page's promise (the
asterisked words of `headline` in `overview.json`). Inter uses 400 for reading
and 500 for names and row titles; nothing heavier. Mono never carries a
sentence.

## Layout

One content width, one gutter, one left edge. A section is a head (its name on
the left, an onward link or a data label on the right) over one hairline, then
rows: a data label, a name, a note. On phones the notes drop, so each section is
a list of names that leads to the next page.

The header links Home, Course, Projects and Team, and underlines the current
page; the line slides to the next link as the page changes. Links that leave the
site open in a new tab, and every fact in the home hero that links out previews
where it goes (the course listing, the week's classes, the room).

- **Home:** the promise, the blurb and one line of facts; the semester with its
  milestones; what you learn (modules); what students ship (recent products);
  who teaches it.
- **Course:** the semester line and a three-way control stay pinned under the
  header. The control is a segmented switch that names each track's length
  (`15 weeks`, `3 steps`), so the tracks read as three lists. The control shows
  one track at a time; its weeks are titles that open one at a time. Hidden
  tracks stay in the page as `until-found` text, so find-in-page and search
  engines still reach them.
- **Projects:** rows grouped under their term, one row per product (name over a
  one-line summary), each previewing its first screenshot. The term's name sits
  in the label column; it previews that term's class photo and opens it in a
  sheet, so photos show only when asked for. A search field (name, summary,
  description, build notes and team) and a term menu that marks picked terms
  with a check narrow the list; the menu scales where tabs would overflow. A row
  is a link to the product's page; with script it opens a side sheet (a bottom
  sheet on phones), words first and deck thumbnails last.
- **Team:** the current team as portraits (round on phones, like the person page
  they morph into), then everyone who has taught: those teaching now, a
  hairline, then the past, each sorted by when they left. Under each name every
  role they held shows as term codes with breaks kept (`TA F24, S25–now`), keyed
  by a swatch to its bar color. Beside the list a pinned vertical timeline
  (newest term on top) draws each run as a thin bar in a lane: instructors take
  the leftmost lanes, as many as the most instructors in one term, and teaching
  assistants pack into the lanes after them the same way. Pointing at a person
  lights their bars; on touch screens the row at mid-screen does. Both grow
  downward, the one direction that works on every screen.

Home shows at most three featured products, each with a drawing (`art.svg`
beside its `project.json`) in the language of usched's loading week: faint
rounded tracks that colored blocks slot into, one block in Cardinal, settling
into place once when first seen and again when the card is pointed at, never
looping. Each is one bold motif that reads from across a room.
`ProjectArt.astro` lists the classes a drawing may use.

Portraits and slides are muted (grayscale, or desaturated on a shared mat) until
pointed at, so photos from different sources read as one set. On touch screens a
portrait marked `data-warm` turns to color while it crosses the middle of the
screen instead.

## Pointing, selecting and opening

One module, `packages/interact/src/intent.ts`, decides what the visitor means,
and everything that reacts (previews, pills, the semester line, the team
timeline) listens to its one `interact:point` event:

| Screen   | Point at (light, preview)   | Open       |
| -------- | --------------------------- | ---------- |
| Mouse    | Hover                       | Click      |
| Touch    | First tap (selects the row) | Second tap |
| Keyboard | Focus                       | Enter      |

A mouse never selects, so hovering and clicking never fight. Touch screens show
the preview beside the row when there is a margin, and docked at the foot of the
screen when there is not. An element joins in with `data-preview` or
`data-point`; one marked `data-direct` (a tab, or a row that opens a sheet) acts
on its first tap, since what it opens is the preview.

## Linking to the semester line

`SemesterLine.astro` lights weeks for any pointed element that carries `data-a`
and `data-b` (first and last week), and isolates a lane for one that carries
only `data-k` (a part's id). A page sets what it shows at rest through the
figure's `data-rest-a`, `data-rest-b` and `data-rest-k`, then dispatches
`semester:rest` on it.

## Motion

One curve, `--ease` (`cubic-bezier(.22, 1, .36, 1)`), three durations (180, 320
and 700 ms) and one clock (`--clock`, 0.9 s) on which the semester line draws:
lanes grow and dots appear as one playhead passes their week. Only opacity and
transform animate. Nothing loops. Reduced-motion settings collapse every
duration to an instant.

Disclosures, such as the Course page's weeks, slide open and shut on the same
curve in every browser.
