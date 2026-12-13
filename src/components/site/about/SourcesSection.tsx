import { SourceList } from "@/components/site/PageParts";
import { Section } from "@/components/ui";
import { about } from "@/content";

/** The publications cited on this page, numbered as the marks in the text are. */
export function SourcesSection() {
  return (
    <Section id="sources" aria-labelledby="sources-title" rule>
      <div className="grid gap-x-10 gap-y-10 lg:grid-cols-12">
        <h2 id="sources-title" className="type-h2 lg:col-span-4">
          Sources
        </h2>
        <div className="lg:col-span-7 lg:col-start-6">
          <SourceList sources={about.sources} />
        </div>
      </div>
    </Section>
  );
}
