import { SourceList } from "@/components/site/PageParts";
import { Container } from "@/components/ui";
import type { Source } from "@/content/types";

/**
 * The sources behind the page's citation marks, numbered to match them. The
 * page cites little, so this is set smaller than a full section, under a
 * hairline, as end matter before the closing.
 */
export function SourcesSection({ sources }: { sources: Source[] }) {
  if (sources.length === 0) return null;

  return (
    <section id="sources" aria-labelledby="sources-title" className="py-16 sm:py-20">
      <Container>
        <div className="h-px bg-abyss/12" aria-hidden="true" />
        <div className="mt-12 grid gap-x-10 gap-y-6 lg:mt-16 lg:grid-cols-12">
          <h2 id="sources-title" className="type-h3 text-abyss lg:col-span-4">
            Sources
          </h2>
          <div className="lg:col-span-7 lg:col-start-6">
            <SourceList sources={sources} />
          </div>
        </div>
      </Container>
    </section>
  );
}
