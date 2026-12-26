import { SourceMarks } from "@/components/site/SourceMarks";
import { spudcell } from "@/content";
import type { CitedText } from "@/content/types";

/** Marks for the sources at the foot of the article. */
export function Marks({ ids }: { ids: string[] }) {
  return <SourceMarks ids={ids} sources={spudcell.sources} basePath="" />;
}

/** A paragraph's sentences, each with its marks where the claim ends. */
export function Cited({ text }: { text: CitedText[] }) {
  return text.map((part, index) => (
    <span key={part.text}>
      {index > 0 ? " " : null}
      {part.text}
      {part.sourceIds ? <Marks ids={part.sourceIds} /> : null}
    </span>
  ));
}
