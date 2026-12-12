import { SourceList } from "@/components/site/PageParts";
import { Section } from "@/components/ui";
import { hope } from "@/content";

/** The anchor of the source list. Citation marks point to its entries, `#source-{id}`. */
export const SOURCES_ID = "sources";

/**
 * Every source cited on /hope, numbered in order of first citation, so the
 * numbers match the marks on this page.
 */
export function SourcesSection() {
  return (
    <Section id={SOURCES_ID} aria-labelledby={`${SOURCES_ID}-title`} rule>
      <div className="grid gap-x-10 gap-y-10 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <h2 id={`${SOURCES_ID}-title`} className="type-h2">
            Sources
          </h2>
          <p className="type-small mt-5 max-w-[20rem] text-fathom">
            The papers, reports, press releases and news articles behind the statements above.
            Numbers match the marks in the text.
          </p>
        </div>
        <div className="lg:col-span-7 lg:col-start-6">
          <SourceList sources={hope.sources} />
        </div>
      </div>
    </Section>
  );
}
