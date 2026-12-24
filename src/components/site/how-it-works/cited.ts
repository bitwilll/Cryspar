import { howItWorks, membership, science } from "@/content";
import type { QA, Source } from "@/content/types";

/** A membership question by its exact words, or undefined if it was reworded there. */
export function question(q: string): (QA & { sourceIds?: string[] }) | undefined {
  return membership.faq.find((entry) => entry.q === q);
}

/** Every source /how-it-works cites, in order of first citation. */
export function citedSources(): Source[] {
  const { atTheTime, longTerm, questions } = howItWorks;
  const ids = [
    atTheTime.sourceIds,
    ...atTheTime.stages.map((stage) => stage.sourceIds),
    longTerm.sourceIds,
    ...questions.ask.map((q) => question(q)?.sourceIds ?? []),
  ].flat();
  return [...new Set(ids)].flatMap(
    (id) => [...science.sources, ...membership.sources].find((source) => source.id === id) ?? [],
  );
}
