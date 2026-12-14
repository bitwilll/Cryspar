import { BodyStage } from "@/components/art/body/BodyStage";
import { Reveal } from "@/components/art/Reveal";
import { CoolingProfile } from "@/components/art/science/CoolingProfile";
import { ColdVapour, SurfaceLight } from "@/components/art/science/DeepDrift";
import { Container, TextLink } from "@/components/ui";
import type { DescentStage, Source } from "@/content/types";
import { cn } from "@/lib/cn";
import { formatTemperature } from "@/lib/format";
import { Descent } from "./Descent";
import { SourceMarks } from "./SourceMarks";

/**
 * The one deep place on the site. The page crosses a waterline and the blue
 * darkens with the cold, from surface to trench.
 */
function DeepWater({
  id,
  labelledBy,
  children,
}: {
  /** An anchor other pages can link to. */
  id?: string;
  labelledBy: string;
  children: React.ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      className="on-deep relative bg-linear-to-b from-[#1e6f9b] via-[#0f4a6c] via-40% to-trench text-white"
    >
      <div className="absolute inset-x-0 top-0 h-px bg-white/90" aria-hidden="true" />
      {/* The last of the surface light above the heading, cold vapour under the last stage. */}
      <Reveal className="pointer-events-none absolute top-0 right-[4%] w-[25rem] max-w-[72%] lg:right-[9%]">
        <SurfaceLight className="text-white!" />
      </Reveal>
      <Reveal className="pointer-events-none absolute right-[4%] bottom-2 w-[25rem] max-w-[78%] lg:right-[9%] lg:bottom-4">
        <ColdVapour className="text-white!" />
      </Reveal>
      <div className="relative">{children}</div>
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

/**
 * Home page: the descent you scroll through. Each stage carries its small
 * drawing on the body (the same figure as on /how-it-works and /science),
 * inside the room the stage already takes, so the band grows no longer.
 */
export function DescentBand({
  title,
  lede,
  stages,
  action,
  body,
}: {
  title: string;
  lede: string;
  stages: DescentStage[];
  /** A text link after the stages, to the page that tells them in full. */
  action?: { href: string; label: string };
  /** A second link after the stages, to the stages drawn on the body in plain words. */
  body?: { href: string; label: string };
}) {
  const signs = stages.map((stage) => (
    <Reveal key={stage.id} className="w-[6.5rem] sm:w-[7.5rem]">
      <BodyStage stage={stage.id} size="sign" deep label={stage.plain.label} className="text-white!" />
    </Reveal>
  ));

  return (
    <DeepWater labelledBy="descent-title">
      {/*
        The cold vapour lies in the bottom 112px of the band (120px on wide
        screens). With a link under the stages, the padding keeps it clear.
      */}
      <Container
        className={cn("pt-24 sm:pt-28 lg:pt-36", action ? "pb-32 lg:pb-36" : "pb-16 lg:pb-24")}
      >
        <BandHeading id="descent-title" title={title} lede={lede} />
        <div className="mt-10 lg:mt-20">
          <Descent stages={stages} signs={signs} />
        </div>
        {action || body ? (
          // Under the stage column on wide screens, so it follows the last stage.
          <div className="mt-10 lg:mt-12 lg:grid lg:grid-cols-12 lg:gap-x-10">
            <div className="flex flex-col gap-3 pl-6 sm:pl-8 lg:col-span-6 lg:col-start-7">
              {[action, body].map((link) =>
                link ? (
                  <p key={link.href} className="type-body">
                    <TextLink href={link.href} className="font-medium text-white">
                      {link.label}
                    </TextLink>
                  </p>
                ) : null,
              )}
            </div>
          </div>
        ) : null}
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
  action,
}: {
  title: string;
  lede: string;
  stages: DescentStage[];
  sources: Source[];
  /** A text link after the last stage, to the page that shows the whole path. */
  action?: { href: string; label: string };
}) {
  return (
    // /science#stages: /how-it-works links here for the detail of each stage.
    <DeepWater id="stages" labelledBy="stages-title">
      {/* As on the home page, a link under the stages takes more padding, clear of the cold vapour. */}
      <Container
        className={cn("pt-24 sm:pt-28 lg:pt-36", action ? "pb-32 lg:pb-36" : "pb-24 lg:pb-32")}
      >
        <BandHeading id="stages-title" title={title} lede={lede} />
        {/*
          The caption sits under the diagram on small screens. On wide ones it
          takes the empty upper right of the plot, in the same column as the lede.
        */}
        <Reveal as="figure" className="relative mt-14 lg:mt-20">
          <CoolingProfile stages={stages} />
          <figcaption className="type-small mt-8 max-w-[26rem] text-white/90 lg:absolute lg:top-0 lg:left-[calc(58.333%+1.458rem)] lg:mt-0">
            The temperature each stage ends at. Cooling is quick through the range where ice can
            form, then slow below the glass transition, to limit cracking.
          </figcaption>
        </Reveal>
        <ol className="mt-16 lg:mt-24">
          {stages.map((stage, index) => (
            <li
              key={stage.id}
              className="grid gap-x-10 gap-y-6 border-t border-white/22 py-12 lg:grid-cols-12 lg:py-16"
            >
              <div className="grid grid-cols-[1fr_auto] items-start gap-x-6 lg:col-span-5 lg:block">
                <div>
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
                {/* The stage drawn on the body: the same figure as on /how-it-works. */}
                <Reveal className="w-[7.5rem] sm:w-[9rem] lg:mt-10 lg:w-[15rem]">
                  <BodyStage stage={stage.id} deep label={stage.plain.label} className="text-white!" />
                </Reveal>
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
        {action ? (
          // Closes the list with its rule, in the column the stages are told in.
          <div className="border-t border-white/22 pt-10 lg:grid lg:grid-cols-12 lg:gap-x-10 lg:pt-12">
            <p className="type-body lg:col-span-6 lg:col-start-7">
              <TextLink href={action.href} className="font-medium text-white">
                {action.label}
              </TextLink>
            </p>
          </div>
        ) : null}
      </Container>
    </DeepWater>
  );
}
