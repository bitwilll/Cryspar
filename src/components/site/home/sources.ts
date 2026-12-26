import { membership, site } from "@/content";
import { home } from "@/content/site";
import type { MembershipFaqItem, Source } from "@/content/types";

/*
 * The home page's one numbered list of sources, shown at its foot. Every mark
 * on the page is numbered from it, in the order the page cites them, so a
 * number never stands for two things.
 */

/** The questions the home page asks, in its own order, with the answers /membership gives. */
export const homeQuestions: MembershipFaqItem[] = home.questions.asked.flatMap(
  (asked) => membership.faq.find(({ q }) => q === asked) ?? [],
);

const cited = [
  ...site.hero.band.sourceIds,
  ...home.descent.lede.flatMap(({ sourceIds }) => sourceIds ?? []),
  ...home.descent.stops.flatMap(({ sourceIds }) => sourceIds),
  ...home.facts.items.flatMap(({ sourceIds }) => sourceIds),
  ...home.life.sourceIds,
  ...homeQuestions.flatMap(({ sourceIds }) => sourceIds ?? []),
];

const known = [...home.sources, ...membership.sources];

export const homeSources: Source[] = [...new Set(cited)].flatMap(
  (id) => known.find((source) => source.id === id) ?? [],
);
