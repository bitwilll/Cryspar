import { Facts } from "@/components/site/Sections";
import { Section } from "@/components/ui";
import { spudcell } from "@/content";
import { Cited, Marks } from "./parts";

/**
 * The question the page came for. Someone else's voice says it out loud; then
 * what is known, year by year; then who disagrees, and why that is good news.
 */
export function DiseaseSection() {
  const { title, quote, text, facts, close } = spudcell.disease;

  return (
    <Section aria-labelledby="disease-title" className="pt-0 sm:pt-0 lg:pt-0">
      <div className="grid gap-x-10 gap-y-8 lg:grid-cols-12">
        <h2 id="disease-title" className="type-h1 lg:col-span-5">
          {title}
        </h2>
        <div className="lg:col-span-6 lg:col-start-7">
          <figure>
            <figcaption className="type-lede text-fathom">{quote.before}</figcaption>
            <blockquote className="mt-5 font-serif text-[clamp(1.625rem,1.3rem+1.5vw,2.5rem)] leading-[1.2] font-light tracking-[-0.012em] text-balance text-abyss">
              “{quote.words}”
              <Marks ids={quote.sourceIds} />
            </blockquote>
          </figure>
          <p className="type-lede mt-6 text-fathom">{quote.after}</p>
          <p className="type-body mt-6 max-w-[36rem] text-fathom">{text}</p>
        </div>
      </div>
      <div className="mt-14 lg:mt-20">
        <Facts items={facts} sources={spudcell.sources} />
      </div>
      <p className="type-lede mt-12 max-w-[44rem] text-fathom lg:mt-16 lg:ml-[calc((100%+2.5rem)/3)]">
        <Cited text={close} />
      </p>
    </Section>
  );
}
