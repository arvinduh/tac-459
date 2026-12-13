# Editing the site

Everything on the site comes from files in `src/content/`. You never need to
touch code to update the course. Every file is checked when the site builds, so
a typo or a missing photo stops the build with the file and field name instead
of breaking the live site.

## Two ways to edit

**In the browser (no setup).** Open the repository on GitHub, find the file
under `src/content/`, and click the pencil to edit it, or use **Add file →
Upload files** inside the right folder to add a photo. Commit to `main`. The
**Actions** tab shows the build; a red cross means something needs fixing, and
its log names the file. Large or oddly named images still deploy, but the build
leaves a warning asking someone to run `npm run images` later.

**On your computer.** Install Node 22.22 or later, then:

```sh
npm install        # once, and again after pulling dependency changes
npm run dev        # preview at http://localhost:4321/tac-459/
npm run images     # shrink any oversized images you added
npm run check      # the same checks the build runs
```

## Common tasks

### Start a new term

```sh
npm run new -- term spring-2027
```

This copies the current term to `src/content/terms/spring-2027/term.json`. The
folder name is the term: the site names it "Spring 2027" and links its USC
Schedule of Classes page from it. In the new file, update:

| Field      | What                                                      |
| ---------- | --------------------------------------------------------- |
| `classes`  | First and last day of classes, `"start": "2027-01-11"`    |
| `meetings` | Days, times and room; a room code such as `KAP 160` links |
| `staff`    | Who teaches, with any office hours                        |

Then set `"currentTerm": "spring-2027"` in `src/content/site.json`. The build
refuses a current term whose class dates are missing or still last term's, or
that has no meetings or no instructor, and says which. A new room's building
goes under `buildings` in `site.json` once. Old term folders stay: they feed the
team timeline and the projects page.

Every Monday a CI run checks the date; three weeks after the last class it fails
with these steps, so a forgotten rollover cannot sit unnoticed. Everything else
on the site (the calendar link, week numbers, the term name and links) is
generated from these fields.

### Add a person

```sh
npm run new -- person "Jane Doe"
```

This creates `src/content/people/jane-doe/person.json`. Fill in the template.
Their initials stand in for a portrait until you drop a square photo, under any
name, into the same folder. A longer bio with headings or lists goes in a
`bio.md` beside it. Then add them to the term file's `staff` list:

```json
{ "person": "jane-doe", "role": "teachingAssistant" }
```

`role` is `instructor` or `teachingAssistant`. A person's folder stays forever,
so past staff keep their pages and their place on the timeline.

### Post office hours

Add `officeHours` to that person's line in the term file, either as a weekly
slot or as a short note such as `"officeHours": "Announced on Piazza"`.

```json
{
  "person": "jane-doe",
  "role": "teachingAssistant",
  "officeHours": {
    "days": ["Thu"],
    "start": "15:00",
    "end": "16:00",
    "location": "SAL 125"
  }
}
```

Times are 24-hour (`"15:00"`). Days are `Mon` to `Fri`.

### Add last term's products

For each team:

```sh
npm run new -- project fall-2026 "Study Buddy AI"
```

This creates `src/content/projects/fall-2026/study-buddy-ai/project.json`. Fill
in the template and drop the screenshots into that folder. They show in name
order, so name them `1`, `2`, `3`; the first is the cover. In `title`, the words
before a colon are the short name that lists show
(`"BriefTube: AI-Powered YouTube Video Summarizer"` lists as BriefTube). Drop
the class photo, under any name, into the term's folder
(`src/content/terms/fall-2026/`); the Projects page shows it when someone points
at or taps that term.

If the product is still online, add its address as `link`. To show it on the
home page, set `"featured": true` and put a drawing named `art.svg` in the
folder; the home page holds at most three, and the build stops if a featured
product has no drawing. The classes a drawing can use are listed at the top of
`src/components/ProjectArt.astro`.

### Change the course description or curriculum

| What                                                                                                   | File                     |
| ------------------------------------------------------------------------------------------------------ | ------------------------ |
| Course title, home tab title, search description, home facts (units, prerequisite)                     | `site.json`              |
| Home headline and blurb; each part's promise, summary, weeks and steps; step tags; semester milestones | `course/overview.json`   |
| Modules, weekly topics, deeper topics, exam tags                                                       | `course/curriculum.json` |

In the headline, wrap words in `*asterisks*` to set them in italic, or in
`[brackets]` to set them in Cardinal; use the color for one short phrase at
most. A milestone's `week` places its dot on the semester line. A step's `weeks`
say when it runs; leave them out when the part has one step per week.

## Which format, and why

- **JSON** (`.json`) holds records: fields with fixed meanings that the site
  lays out the same way every time (terms, products, people, the curriculum).
  Open the repository in VS Code and every field autocompletes, explains itself
  on hover and is underlined when wrong.
- **Markdown** (`bio.md`) holds only prose that needs formatting, such as a bio
  with `## headings`, `- lists` and `**bold**`. It never holds fields.
- **Images** are found by folder: drop them in, no file lists to update.

## Images

The build accepts JPEG, PNG and WebP and serves every size each page needs, so
any photo works. `npm run images` keeps the repository small by shrinking any
image wider than 2400px in place.

## Where to look next

- `docs/design.md` explains the colors, type and layout rules.
- `README.md` lists every command.
