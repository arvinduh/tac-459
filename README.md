# TAC 459 course site

The website for TAC 459, Applied Natural Language Processing and Generative AI,
the final course of USC's AI Applications minor. Built with
[Astro](https://astro.build) as a static site. Content rules live in the
`@tac/content` workspace package (`packages/content`).

**Updating the course?** Read [docs/editing.md](docs/editing.md). Every update
is a content file under `src/content/`; no code changes needed.

| Folder or file               | Holds                                                |
| ---------------------------- | ---------------------------------------------------- |
| `site.json`                  | Course name, search description and current term     |
| `course/overview.json`       | The pitch and the course's three parts               |
| `course/curriculum.json`     | Modules and weekly topics                            |
| `terms/<term>/`              | One term: meetings, staff, office hours, class photo |
| `people/<id>/`               | One person's record, photo and optional bio          |
| `projects/<term>/<product>/` | One past product: record and screenshots             |

[docs/design.md](docs/design.md) explains the colors, type and layout rules.

## Commands

Requires Node 22.22 or later.

| Command                   | Does                                             |
| ------------------------- | ------------------------------------------------ |
| `npm run dev`             | Serves the site locally with live reload         |
| `npm run new -- <kind> …` | Starts a person, project or term from a template |
| `npm run images`          | Shrinks oversized content images                 |
| `npm run schemas`         | Regenerates the editor hints for content files   |
| `npm run check`           | Checks formatting, types and content             |
| `npm test`                | Runs the unit tests                              |
| `npm run build`           | Builds the static site into `dist/`              |
| `npm run format`          | Formats every file                               |

Every push and pull request runs check, test and build. Pushes to `main` deploy
to GitHub Pages.
