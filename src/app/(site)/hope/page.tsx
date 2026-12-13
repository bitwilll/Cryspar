import { ClosingCall } from "@/components/site/PageParts";
import { ContinuitySection } from "@/components/site/hope/ContinuitySection";
import { FrontierSection } from "@/components/site/hope/FrontierSection";
import { HopeIntro, type HopeContentsEntry } from "@/components/site/hope/HopeIntro";
import { LettersSection } from "@/components/site/hope/LettersSection";
import { LineageSection } from "@/components/site/hope/LineageSection";
import { NextSection } from "@/components/site/hope/NextSection";
import { OnceImpossibleSection } from "@/components/site/hope/OnceImpossibleSection";
import { SOURCES_ID, SourcesSection } from "@/components/site/hope/SourcesSection";
import { TheColdSection } from "@/components/site/hope/TheColdSection";
import { TheLineSection } from "@/components/site/hope/TheLineSection";
import { VisionSection } from "@/components/site/hope/VisionSection";
import { WordsSection } from "@/components/site/hope/WordsSection";
import { hope } from "@/content";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: hope.intro.title,
  description:
    "The evidence for hope, fact by fact: how medicine keeps moving the line, what the cold already keeps and the work at the frontier, every claim with its source.",
  path: "/hope",
});

/**
 * /hope, "Why hope is reasonable": the long-form case for hope, the page a
 * visitor could send to a skeptical spouse or lawyer. Built only from the
 * verified history and science in src/content/hope.ts, every claim marked
 * with its source, in the order of the spine: three figures to hold on to,
 * the line has moved, much of medicine was once impossible, what the cold
 * already keeps, the frontier, the vision, continuity (the two futures a
 * plan provides for), letters, words for others, and the lineage. Then where
 * to go next (/the-choice, /how-it-works, /families), the sources, and the
 * closing invitation, which ends the page in light.
 */
export default function HopePage() {
  const { words, lineage, next, closing } = hope;

  const contents: HopeContentsEntry[] = [
    hope.line,
    hope.onceImpossible,
    hope.cold,
    hope.frontier,
    hope.vision,
    hope.continuity,
    hope.letters,
    words,
    lineage,
    next,
  ]
    .filter((section) => section !== undefined)
    .map((section) => ({ id: section.anchor, title: section.title }));
  contents.push({ id: SOURCES_ID, title: "Sources" });

  return (
    <>
      <HopeIntro contents={contents} />
      <TheLineSection />
      <OnceImpossibleSection />
      <TheColdSection />
      <FrontierSection />
      <VisionSection />
      <ContinuitySection />
      <LettersSection />
      {words ? <WordsSection words={words} /> : null}
      {lineage ? <LineageSection lineage={lineage} /> : null}
      <NextSection />
      <SourcesSection />
      <ClosingCall
        title={closing.title}
        body={closing.body}
        action={closing.action}
        secondary={closing.secondary}
      />
    </>
  );
}
