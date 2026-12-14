import { howItWorks, legacy, membership, science } from "@/content";
import type { HowItWorksPart, HowItWorksPartId, MembershipFaqItem, Source } from "@/content/types";

/** Where the page's citation marks point: its own numbered list. */
export const SOURCES_PATH = "/how-it-works";

/** One part of the path, by its id (which is also its section's anchor). */
export function partById(id: HowItWorksPartId): HowItWorksPart | undefined {
  return howItWorks.overview.parts.find((part) => part.id === id);
}

/**
 * A membership question, matched by its exact wording, so the answer shown
 * here is always the one membership.ts gives. Undefined if it was reworded.
 */
export function questionByText(q: string): MembershipFaqItem | undefined {
  return membership.faq.find((item) => item.q === q);
}

/** The site's source lists, searched in this order for an id. */
const lists: Source[][] = [science.sources, membership.sources, legacy.sources];

/**
 * Every source the page cites, in order of first citation: the stages at the
 * time, then the long term, with the questions after each part. The objects
 * are the site's own, so every field matches the page they come from.
 */
export function citedSources(): Source[] {
  const ids: string[] = [];
  const cite = (sourceIds: string[] | undefined) => {
    for (const id of sourceIds ?? []) if (!ids.includes(id)) ids.push(id);
  };

  cite(questionByText(howItWorks.inLife.question)?.sourceIds);
  cite(howItWorks.atTheTime.plain.sourceIds);
  for (const stage of science.stages) cite(stage.sourceIds);
  cite(questionByText(howItWorks.atTheTime.question)?.sourceIds);
  for (const item of howItWorks.longTerm.carryOn) {
    for (const paragraph of item.paragraphs) cite(paragraph.sourceIds);
  }
  cite(questionByText(howItWorks.longTerm.question)?.sourceIds);

  return ids
    .map((id) => lists.map((list) => list.find((source) => source.id === id)).find(Boolean))
    .filter((source): source is Source => source !== undefined);
}
