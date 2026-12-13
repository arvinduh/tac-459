/**
 * Build-time access to the site config, terms, curriculum, people and products.
 *
 * Pages call these instead of reading collections directly, so a missing
 * singleton fails with one clear message and the current term is resolved
 * in one place.
 */
import { getCollection, getEntry } from 'astro:content';
import {
  buildingName,
  currentTermProblems,
  type EventText,
  formatRuns,
  type MeetingSeries,
  moduleSpans,
  placeInLanes,
  termLabel,
  termRank,
  stepSpans,
  toRuns,
} from '@tac/content';

/** Returns the validated contents of site.json. */
export async function getSite() {
  const site = await getEntry('site', 'site');
  if (!site) throw new Error('src/content/site.json is missing');
  return site.data;
}

/**
 * Returns the term that site.json names as current, with its id and name.
 *
 * Throws, failing the build, when that term file is not filled in yet.
 */
export async function getCurrentTerm() {
  const { currentTerm } = await getSite();
  const term = await getEntry(currentTerm);
  if (!term) throw new Error(`Term '${currentTerm.id}' is missing`);
  const problems = currentTermProblems(term.id, term.data);
  const { classes } = term.data;
  if (problems.length > 0 || !classes) {
    const file = `src/content/terms/${term.id}/term.json`;
    throw new Error(
      `${file} is not ready to be current: ${problems.join('; ')}`,
    );
  }
  return { ...term.data, classes, id: term.id, label: termLabel(term.id) };
}

/**
 * Returns the current term's class meetings as calendar series, with what
 * the calendar entry says about itself. `siteUrl` is the home page's URL.
 */
export async function getClassCalendar(siteUrl: string) {
  const [site, term] = await Promise.all([getSite(), getCurrentTerm()]);
  const text: EventText = {
    title: `${site.courseCode}: ${site.title}`,
    description: `${site.courseCode} class, ${term.label}.`,
    url: siteUrl,
  };
  const series: MeetingSeries[] = term.meetings.map((meeting) => {
    const building = buildingName(meeting.location, site.buildings);
    return {
      days: meeting.days,
      start: meeting.start,
      end: meeting.end,
      location: building
        ? `${meeting.location}, ${building}`
        : meeting.location,
      from: term.classes.start,
      until: term.classes.end,
    };
  });
  return { text, series };
}

/** Returns the curriculum's modules in teaching order. */
export async function getModules() {
  const curriculum = await getEntry('curriculum', 'curriculum');
  if (!curriculum) {
    throw new Error('src/content/course/curriculum.json is missing');
  }
  return curriculum.data.modules;
}

/** Returns this term's staff in term-file order. */
export async function getCurrentStaff() {
  const term = await getCurrentTerm();
  return Promise.all(
    term.staff.map(async ({ person, ...duties }) => {
      const entry = await getEntry(person);
      if (!entry) throw new Error(`Person '${person.id}' is missing`);
      return { ...duties, person: entry };
    }),
  );
}

/** Returns the course pitch from overview.json. */
export async function getOverview() {
  const overview = await getEntry('overview', 'overview');
  if (!overview) {
    throw new Error('src/content/course/overview.json is missing');
  }
  return overview.data;
}

/** Returns one course part by its id, e.g. 'capstone'. */
export async function getPart(id: string) {
  const { parts } = await getOverview();
  const part = parts.find((entry) => entry.id === id);
  if (!part) throw new Error(`Course part '${id}' is missing`);
  return part;
}

/**
 * Returns where each milestone leads on the Course page: the id of the week
 * (or step) in its part that holds the milestone's week, with that step's
 * title and text for a preview. Fails the build when a milestone names a
 * part that does not exist.
 */
export async function getMilestoneTargets() {
  const [{ parts, milestones }, modules] = await Promise.all([
    getOverview(),
    getModules(),
  ]);
  return milestones.map((milestone) => {
    const part = parts.find(({ id }) => id === milestone.part);
    if (!part) {
      throw new Error(
        `overview.json: milestone '${milestone.title}' names part '${milestone.part}', which does not exist`,
      );
    }
    if (part.id === 'curriculum') {
      const spans = moduleSpans(modules, part.weeks);
      const index = spans.findIndex(
        ({ from, to }) => milestone.week >= from && milestone.week <= to,
      );
      const week =
        modules[index]?.weeks[milestone.week - (spans[index]?.from ?? 0)];
      return {
        ...milestone,
        anchor: `${part.id}-week-${milestone.week}`,
        step: week?.title,
        text: undefined,
      };
    }
    const spans = stepSpans(part);
    const index = spans.reduce(
      (best, { from, to }, at) =>
        milestone.week >= from &&
        milestone.week <= to &&
        (best < 0 || from > spans[best]!.from)
          ? at
          : best,
      -1,
    );
    const step = part.steps[index];
    return {
      ...milestone,
      anchor: step ? `${part.id}-week-${spans[index]!.from}` : part.id,
      step: step?.title,
      text: step?.text,
    };
  });
}

/**
 * Returns every term that has products or a class photo, newest first, with
 * its products in folder order.
 */
export async function getProjectTerms() {
  const [terms, projects] = await Promise.all([
    getCollection('terms'),
    getCollection('projects'),
  ]);
  return terms
    .map(({ id, data }) => ({
      id,
      label: termLabel(id),
      classPhoto: data.classPhoto,
      projects: projects.filter((project) => project.id.startsWith(`${id}/`)),
    }))
    .filter((term) => term.projects.length > 0 || term.classPhoto)
    .sort((a, b) => termRank(b.id) - termRank(a.id));
}

const ROLES = ['instructor', 'teachingAssistant'] as const;

/** Each staff role's name for one person. */
export const ROLE_NAMES = {
  instructor: 'Instructor',
  teachingAssistant: 'Teaching assistant',
} as const;

/** Returns every term file in calendar order. */
async function getTermsInOrder() {
  return (await getCollection('terms')).sort(
    (a, b) => termRank(a.id) - termRank(b.id),
  );
}

/**
 * Returns the roles a person has held in the course, each with the terms
 * they held it, e.g. { role: 'Instructor', terms: 'Spring 2024–Fall 2026' }.
 */
export async function getTeachingRecord(personId: string) {
  const terms = await getTermsInOrder();
  const labels = terms.map(({ id }) => termLabel(id));
  return ROLES.map((role) => {
    const served = terms.flatMap(({ data }, index) =>
      data.staff.some(
        (member) => member.role === role && member.person.id === personId,
      )
        ? [index]
        : [],
    );
    return {
      role: ROLE_NAMES[role],
      terms: formatRuns(toRuns(served), labels),
    };
  }).filter(({ terms: names }) => names !== '');
}

/**
 * Returns everyone who has taught, for a timeline of terms beside a list of
 * people: the terms that had staff, oldest first, the lane counts, and each
 * person with their lane and, per role, the unbroken runs of terms they held
 * it (term positions count from 0), latest role first.
 *
 * Anyone who has ever been an instructor takes the leftmost lanes, so the
 * instructors read as one column; teaching assistants pack into the lanes
 * after them. People whose terms never overlap share a lane, so each group
 * has only as many lanes as its most people in one term. People come newest
 * first: whoever taught most recently, then instructors, then whoever
 * started earlier.
 */
export async function getStaffHistory() {
  const [all, current] = await Promise.all([
    getTermsInOrder(),
    getCurrentTerm(),
  ]);
  const terms = all.filter(({ data }) => data.staff.length > 0);
  const served = new Map<string, Map<(typeof ROLES)[number], number[]>>();
  terms.forEach(({ data }, index) => {
    for (const { person, role } of data.staff) {
      const roles = served.get(person.id) ?? new Map();
      roles.set(role, [...(roles.get(role) ?? []), index]);
      served.set(person.id, roles);
    }
  });
  const held = [...served].map(([id, roles]) => ({
    id,
    terms: [...roles.values()].flat(),
  }));
  const isInstructor = (id: string) => served.get(id)!.has('instructor');
  const instructors = placeInLanes(held.filter(({ id }) => isInstructor(id)));
  const instructorLanes = Math.max(
    0,
    ...instructors.map(({ lane }) => lane + 1),
  );
  const assistants = placeInLanes(
    held.filter(({ id }) => !isInstructor(id)),
  ).map((placed) => ({ ...placed, lane: placed.lane + instructorLanes }));
  const now = terms.findIndex(({ id }) => id === current.id);
  const people = await Promise.all(
    [...instructors, ...assistants].map(async ({ id, lane, runs }) => {
      const person = await getEntry('people', id);
      if (!person) throw new Error(`Person '${id}' is missing`);
      const roles = [...served.get(id)!]
        .map(([role, positions]) => ({ role, runs: toRuns(positions) }))
        .toSorted((a, b) => b.runs.at(-1)![1] - a.runs.at(-1)![1]);
      const first = runs[0]![0];
      const last = runs.at(-1)![1];
      const instructor = isInstructor(id);
      return {
        person,
        instructor,
        lane,
        roles,
        first,
        last,
        current: last === now,
      };
    }),
  );
  return {
    terms: terms.map(({ id }) => ({ id, label: termLabel(id) })),
    now,
    instructorLanes,
    lanes: Math.max(0, ...people.map(({ lane }) => lane + 1)),
    people: people.toSorted(
      (a, b) =>
        b.last - a.last ||
        Number(b.instructor) - Number(a.instructor) ||
        a.first - b.first,
    ),
  };
}
