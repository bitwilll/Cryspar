import { SourceList } from "@/components/site/PageParts";
import { Section } from "@/components/ui";
import { theChoice } from "@/content";
import { SOURCES_ID, titleId } from "./parts";

/** The publications behind the page's sourced statements, numbered to match their marks. */
export function SourcesSection() {
  const id = titleId(SOURCES_ID);

  return (
    <Section id={SOURCES_ID} aria-labelledby={id} rule>
      <div className="grid gap-x-10 gap-y-10 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <h2 id={id} className="type-h2">
            {theChoice.sourcesHeading.title}
          </h2>
          <p className="type-small mt-5 max-w-[20rem] text-fathom">
            {theChoice.sourcesHeading.lede}
          </p>
        </div>
        <div className="lg:col-span-7 lg:col-start-6">
          <SourceList sources={theChoice.sources} />
        </div>
      </div>
    </Section>
  );
}
