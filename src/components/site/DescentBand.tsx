import { Container } from "@/components/ui";
import type { DescentStage, Source } from "@/content/types";
import { formatTemperature } from "@/lib/format";
import { Descent } from "./Descent";
import { SourceMarks } from "./SourceMarks";

/**
 * The one deep place on the site. The page crosses a waterline and the blue
 * darkens with the cold, from surface to trench.
 */
function DeepWater({
  labelledBy,
  children,
}: {
  labelledBy: string;
  children: React.ReactNode;
}) {
  return (
    <section
      aria-labelledby={labelledBy}
      className="on-deep relative bg-linear-to-b from-[#1e6f9b] via-[#0f4a6c] via-40% to-trench text-white"
    >
      <div className="absolute inset-x-0 top-0 h-px bg-white/90" aria-hidden="true" />
      {children}
    </section>
  );
}

function BandHeading({ id, title, lede }: { id: string; title: string; lede: string }) {
  return (
    <div className="grid gap-6 lg:grid-cols-12 lg:gap-10">
      <h2 id={id} className="type-h2 text-white lg:col-span-6">
        {title}
      </h2>
      <p className="type-lede max-w-[36rem] text-white/92 lg:col-span-5 lg:col-start-8 lg:pt-2">
        {lede}
      </p>
    </div>
  );
}

/** Home page: the descent you scroll through. */
export function DescentBand({
  title,
  lede,
  stages,
}: {
  title: string;
  lede: string;
  stages: DescentStage[];
}) {
  return (
    <DeepWater labelledBy="descent-title">
      <Container className="pt-24 pb-16 sm:pt-28 lg:pt-36 lg:pb-24">
        <BandHeading id="descent-title" title={title} lede={lede} />
        <div className="mt-10 lg:mt-20">
          <Descent stages={stages} />
        </div>
      </Container>
    </DeepWater>
  );
}

/** Science page: the same four stages, written out in full. */
export function DescentDetail({
  title,
  lede,
  stages,
  sources,
}: {
  title: string;
  lede: string;
  stages: DescentStage[];
  sources: Source[];
}) {
  return (
    <DeepWater labelledBy="stages-title">
      <Container className="pt-24 pb-24 sm:pt-28 lg:pt-36 lg:pb-32">
        <BandHeading id="stages-title" title={title} lede={lede} />
        <ol className="mt-16 lg:mt-24">
          {stages.map((stage, index) => (
            <li
              key={stage.id}
              className="grid gap-x-10 gap-y-6 border-t border-white/22 py-12 lg:grid-cols-12 lg:py-16"
            >
              <div className="lg:col-span-5">
                <p className="type-figure text-[clamp(3.5rem,2.4rem+4.6vw,6.5rem)] leading-none text-white">
                  {formatTemperature(stage.temperatureC)}
                  <span className="ml-2 align-top text-[0.34em] tracking-normal">°C</span>
                </p>
                <p className="mt-4 font-serif text-[1.375rem] leading-snug text-white">
                  <span className="sr-only">Stage {index + 1}: </span>
                  {stage.phase}
                </p>
                <p className="type-label mt-1.5 text-white/90">{stage.window}</p>
              </div>
              <div className="lg:col-span-6 lg:col-start-7">
                <h3 className="type-h3 text-white">{stage.title}</h3>
                <div className="prose-flow type-body mt-5 max-w-[36rem] text-white/92">
                  {stage.detail.map((paragraph, paragraphIndex) => (
                    <p key={paragraph}>
                      {paragraph}
                      {paragraphIndex === stage.detail.length - 1 ? (
                        <SourceMarks ids={stage.sourceIds} sources={sources} />
                      ) : null}
                    </p>
                  ))}
                </div>
              </div>
            </li>
          ))}
        </ol>
      </Container>
    </DeepWater>
  );
}
