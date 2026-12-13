import { hope, membership, science, site } from "@/content";
import type { HopeMoment, MembershipFaqItem, Source } from "@/content/types";

/*
 * The home page's one numbered source list, and the choices it is built from.
 *
 * Every citation mark on the home page (the hero's sea band, the evidence, the
 * case for hope and the questions) is numbered from `homeSources` and jumps
 * to it, at the foot of the page, so one number always stands for one source.
 * The list is built from what the sections show, in the order they show it,
 * so the numbers run in order of first citation. The sections take their
 * moments and questions from here too, so the list and the page never part.
 *
 * A source cited in more than one content module is the same object in each,
 * so the list takes each id once, whichever module holds it.
 */

/**
 * How many items of each evidence column the home page shows. Two: the brain
 * in the cold comes back in the three fields further down, so the home page
 * shows it once there instead of twice. Cells recovering after circulation
 * stops are told on /science and /hope. /science shows every item.
 */
export const LEDGER_LIMIT = 2;

function byYear(moments: HopeMoment[]): HopeMoment[] {
  return [...moments].sort((a, b) => a.year - b.year);
}

/** The moments of "The line keeps moving", chosen by id in hope.ts, oldest first. */
export function lineMoments(): HopeMoment[] {
  const { line } = hope;
  return byYear(
    line.home.momentIds
      .map((id) => line.moments.find((moment) => moment.id === id))
      .filter((moment): moment is HopeMoment => moment !== undefined),
  );
}

/** The lineage, oldest first. Empty if hope.ts leaves it out. */
export function lineageMoments(): HopeMoment[] {
  return byYear(hope.lineage?.moments ?? []);
}

export type HomeQuestion = MembershipFaqItem & { home: number };

/** The questions the home page answers: those with a `home` place in membership.ts, in that order. */
export function homeQuestions(): HomeQuestion[] {
  return membership.faq
    .filter((item): item is HomeQuestion => item.home !== undefined)
    .sort((a, b) => a.home - b.home);
}

/** Every source id the home page cites, section by section, in reading order. */
function citedIds(): string[] {
  const { ledger } = science;
  return [
    ...site.hero.band.sourceIds,
    ...lineMoments().flatMap((moment) => moment.sourceIds),
    ...ledger.established.slice(0, LEDGER_LIMIT).flatMap((item) => item.sourceIds),
    ...ledger.frontier.slice(0, LEDGER_LIMIT).flatMap((item) => item.sourceIds),
    ...hope.tracks.fields.flatMap((field) => field.points.flatMap((point) => point.sourceIds)),
    ...lineageMoments().flatMap((moment) => moment.sourceIds),
    ...homeQuestions().flatMap((item) => item.sourceIds ?? []),
  ];
}

const sourcesById = new Map<string, Source>();
for (const source of [...science.sources, ...hope.sources, ...membership.sources]) {
  if (!sourcesById.has(source.id)) sourcesById.set(source.id, source);
}

/** Every source cited on the home page, once each, in order of first citation. */
export const homeSources: Source[] = [...new Set(citedIds())].flatMap((id) => {
  const source = sourcesById.get(id);
  return source ? [source] : [];
});
