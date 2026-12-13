import { SourceList } from "@/components/site/PageParts";
import { Section } from "@/components/ui";
import { site } from "@/content";
import { homeSources } from "./sources";

/**
 * The foot of the home page, before the closing: every source cited on the
 * page, numbered in order of first citation. Every mark on the page, from the
 * hero's sea band to the questions, jumps to its entry here (`#source-{id}`),
 * so one number always stands for one source.
 *
 * A quiet section: the heading and one small line, then the list. On wide
 * screens the list runs in columns, two from `lg` and three from `xl`, read
 * down each in turn, so the page reaches its closing without a long column of
 * references. An entry never splits between two columns.
 */
export function SourcesSection() {
  const { sourcesHeading } = site;

  return (
    <Section id="sources" aria-labelledby="sources-title" rule>
      <h2 id="sources-title" className="type-h2">
        {sourcesHeading.title}
      </h2>
      <p className="type-small mt-5 max-w-[26rem] text-fathom">{sourcesHeading.lede}</p>
      <div className="mt-12 lg:mt-14 lg:columns-2 lg:gap-x-10 xl:columns-3 [&_li]:break-inside-avoid">
        <SourceList sources={homeSources} />
      </div>
    </Section>
  );
}
