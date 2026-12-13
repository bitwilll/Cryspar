import { SourceList } from "@/components/site/PageParts";
import { Section } from "@/components/ui";
import type { Source } from "@/content/types";

/**
 * The numbered source list at the foot of /questions. Entry n is source n,
 * in order of first citation, so the numbers match the marks under the
 * answers; each entry is `#source-{id}`, the target of those marks.
 */
export function QuestionSources({
  title,
  lede,
  sources,
}: {
  title: string;
  lede: string;
  sources: Source[];
}) {
  if (sources.length === 0) return null;

  return (
    <Section id="sources" aria-labelledby="sources-title" rule>
      <div className="grid gap-x-10 gap-y-10 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <h2 id="sources-title" className="type-h2">
            {title}
          </h2>
          <p className="type-small mt-5 max-w-[20rem] text-fathom">{lede}</p>
        </div>
        <div className="lg:col-span-7 lg:col-start-6">
          <SourceList sources={sources} />
        </div>
      </div>
    </Section>
  );
}
