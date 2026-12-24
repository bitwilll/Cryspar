import { Container, TextLink } from "@/components/ui";
import { howItWorks } from "@/content";
import { beginLink } from "@/server/begin";
import css from "./InLife.module.css";

/**
 * In life: the steps in order, each with what it leaves the reader with. The
 * section ends as a sky with the sun on the waterline, because the next one
 * begins below the surface.
 */
export function InLife() {
  const { title, lede, gives, steps, then } = howItWorks.inLife;
  const begin = beginLink();

  return (
    <section id="in-life" aria-labelledby="in-life-title">
      <Container className="pt-16 sm:pt-20 lg:pt-24">
        <div className="grid gap-x-10 gap-y-7 lg:grid-cols-12 lg:items-end">
          <h2 id="in-life-title" className="type-h1 lg:col-span-6">
            {title}
          </h2>
          <p className="type-lede max-w-[36rem] text-fathom lg:col-span-6 lg:col-start-7">{lede}</p>
        </div>

        <p className="type-body mt-14 hidden pb-4 text-fathom lg:grid lg:grid-cols-12 lg:gap-x-10" aria-hidden="true">
          <span className="col-span-4 col-start-9">{gives}</span>
        </p>
        <ol className="mt-14 lg:mt-0">
          {steps.map((step, index) => (
            <li
              key={step.id}
              className="grid grid-cols-[3.25rem_minmax(0,1fr)] gap-y-4 border-t border-abyss/14 py-8 lg:grid-cols-12 lg:gap-x-10 lg:py-9"
            >
              <span
                className="type-figure row-span-2 text-[2.75rem] leading-[0.9] text-tide lg:col-span-1 lg:row-span-1 lg:text-[4.25rem] lg:leading-[0.8]"
                aria-hidden="true"
              >
                {index + 1}
              </span>
              <div className="lg:col-span-6 lg:col-start-2">
                <h3 className="font-serif text-[1.75rem] leading-[1.15] font-light tracking-[-0.015em] text-balance lg:text-[2.25rem]">
                  {step.title}
                </h3>
                <p className="type-body mt-3 max-w-[36rem] text-fathom">{step.body}</p>
              </div>
              <div className="col-start-2 lg:col-span-4 lg:col-start-9 lg:pt-1">
                <p className="font-serif text-[1.25rem] leading-[1.4] text-tide-deep sm:text-[1.375rem] lg:text-[1.5rem] lg:leading-[1.35]">
                  <span className="sr-only">{gives}: </span>
                  {/* A sentence to a line. */}
                  {step.gives.split(/(?<=\.) /).map((sentence) => (
                    <span key={sentence} className="block text-balance">
                      {sentence}{" "}
                    </span>
                  ))}
                </p>
                {step.link ? (
                  <TextLink href={step.link.href} className="type-body mt-2 inline-block">
                    {step.link.label}
                  </TextLink>
                ) : null}
              </div>
            </li>
          ))}
        </ol>
      </Container>

      <div className={css.sky}>
        <div className="sea-scene absolute inset-0 -z-10" aria-hidden="true">
          <span className="sea-light" />
          <span className="sea-sun" />
        </div>
        <Container className="flex flex-col items-start gap-y-7">
          <p className="max-w-[16ch] font-serif text-[clamp(2.5rem,1.3rem+4.4vw,5rem)] leading-[1.06] font-light tracking-[-0.02em] text-balance">
            {then}
          </p>
          <TextLink href={begin.href} className="font-medium">
            {begin.label}
          </TextLink>
        </Container>
      </div>
    </section>
  );
}
