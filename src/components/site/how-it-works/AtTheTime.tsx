import { SeaScene } from "@/components/art/sea/SeaScene";
import { SourceMarks } from "@/components/site/SourceMarks";
import { Container } from "@/components/ui";
import { howItWorks } from "@/content";
import type { Source } from "@/content/types";
import { cn } from "@/lib/cn";
import { StagePicture, STOPS } from "./StagePicture";
import { StageStory } from "./StageStory";
import css from "./StageStory.module.css";

/**
 * At the time: the page goes below the surface, and the body stays in view
 * while the four stages are told beside it, from 37 °C down to −196 °C, and
 * then the vessel it is kept in. The water is the same as in <Deep>; it is
 * laid here because a picture can only stay put in a section that does not
 * clip.
 */
export function AtTheTime({ sources }: { sources: Source[] }) {
  const { title, lede, sourceIds, stages } = howItWorks.atTheTime;
  const { longTerm } = howItWorks;

  return (
    <section
      id="at-the-time"
      aria-labelledby="at-the-time-title"
      className="on-deep relative isolate scroll-mt-0 overflow-x-clip bg-linear-to-b from-tide via-abyss via-45% to-trench text-white"
    >
      <SeaScene tone="deep" sunX={0.66} className="absolute inset-x-0 top-0 h-[min(46rem,100%)]" />
      <Container className="relative lg:pt-10">
        <StageStory picture={<StagePicture stops={STOPS} parts={longTerm.parts} />}>
          <div className={cn(css.stage, css.first)} data-stop={37}>
            <div data-words="">
              <h2 id="at-the-time-title" className="type-h1">
                {title}
              </h2>
              <p className="type-lede mt-7 max-w-[34rem] text-haze">
                {lede}
                <SourceMarks ids={sourceIds} sources={sources} basePath="" />
              </p>
            </div>
            <StagePicture stops={[37]} className={css.own} />
          </div>

          <ol>
            {stages.map((stage) => (
              <li key={stage.id} className={css.stage} data-stop={stage.celsius}>
                <div data-words="" className="max-w-[31rem]">
                  <h3 className="type-h2">{stage.title}</h3>
                  <p className="type-body mt-3 text-sky">{stage.when}</p>
                  <p className="type-lede mt-6">{stage.what}</p>
                  <p className="type-body mt-5 text-haze">
                    {stage.why}
                    <SourceMarks ids={stage.sourceIds} sources={sources} basePath="" />
                  </p>
                </div>
                <StagePicture stops={[stage.celsius]} className={css.own} />
              </li>
            ))}
          </ol>

          <div id="long-term" className={cn(css.stage, css.last)} data-stop={-196}>
            <div data-words="" className="max-w-[31rem]">
              <h2 className="type-h1">{longTerm.title}</h2>
              <p className="type-lede mt-7 text-haze">
                {longTerm.text}
                <SourceMarks ids={longTerm.sourceIds} sources={sources} basePath="" />
              </p>
              {/* On wide screens the picture points at them. */}
              <ul className="mt-9 lg:sr-only">
                {longTerm.parts.map((part) => (
                  <li key={part.id} className="border-t border-sky/24 py-4">
                    <h3 className="font-serif text-[1.375rem] leading-[1.25]">{part.title}</h3>
                    <p className="type-body mt-1.5 text-sky">{part.text}</p>
                  </li>
                ))}
              </ul>
            </div>
            <StagePicture stops={[-196]} parts={longTerm.parts} className={css.own} />
          </div>
        </StageStory>
      </Container>
    </section>
  );
}
