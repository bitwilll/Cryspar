import { Section } from "@/components/ui";
import type { Source } from "@/content/types";
import { SourceList } from "./PageParts";
import { OpenOnTarget } from "./questions/OpenOnTarget";

/**
 * Every source a page cites, numbered in order of first citation and folded
 * away until someone wants it. Following a citation mark opens it at the
 * right entry. Without scripts the browser opens it by itself, or it is one
 * press away.
 */
export function SourcesFold({
  sources,
  title = "Sources",
  lede,
}: {
  sources: Source[];
  title?: string;
  lede?: string;
}) {
  return (
    <Section id="sources" aria-labelledby="sources-title" className="py-10 sm:py-12 lg:py-16">
      <details className="group border-y border-abyss/14">
        <summary className="flex list-none items-start justify-between gap-6 py-6 text-abyss">
          <span>
            <h2 id="sources-title" className="type-h4 inline">
              {title}
            </h2>
            <span className="type-small tabular ml-3 text-fathom">{sources.length}</span>
            {lede ? <span className="type-small mt-1 block max-w-[38rem] text-fathom">{lede}</span> : null}
          </span>
          <span className="disclosure-mark mt-2.5 text-tide" aria-hidden="true" />
        </summary>
        <div className="pt-4 pb-10 lg:columns-2 lg:gap-x-12 [&_li]:break-inside-avoid">
          <SourceList sources={sources} />
        </div>
      </details>
      <OpenOnTarget />
    </Section>
  );
}
