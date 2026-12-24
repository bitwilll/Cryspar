import { Disclosure } from "@/components/site/PageParts";
import { SourceMarks } from "@/components/site/SourceMarks";
import { TextLink } from "@/components/ui";
import { membership } from "@/content";
import type { Source } from "@/content/types";
import { formatUsd } from "@/lib/format";
import { WhenAsked } from "./Ask";
import type { PageQuestion, PageTopic } from "./resolve";

/** The three prices, read from membership.tiers, with the terms directly under them. */
function Prices() {
  return (
    <div className="mt-8 max-w-[42rem]">
      <dl className="border-b border-abyss/14">
        {membership.tiers.map((tier) => (
          <div
            key={tier.id}
            className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-t border-abyss/14 py-4"
          >
            <dt className="type-h3 text-abyss">{tier.name}</dt>
            <dd className="flex items-baseline gap-x-2">
              {tier.priceIsFrom ? <span className="type-small text-fathom">from</span> : null}
              <span className="type-figure text-[1.75rem] leading-none text-abyss">
                {formatUsd(tier.priceUsd)}
              </span>
            </dd>
            <dd className="type-small basis-full text-fathom">{tier.audience}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-6">
        <Disclosure>{membership.disclosure}</Disclosure>
      </div>
    </div>
  );
}

function Onward({ link }: { link: PageQuestion["link"] }) {
  return link ? (
    <p className="mt-5">
      <TextLink href={link.href} className="inline-block py-1.5 font-medium text-abyss">
        {link.label}
      </TextLink>
    </p>
  ) : null;
}

/**
 * The hardest question, standing open at the head of the page. Its first
 * sentence answers, so that sentence is the largest answer on the site.
 */
export function Hardest({ question, sources }: { question: PageQuestion; sources: Source[] }) {
  const { id, q, a, words, sourceIds, link } = question;
  const [answer, ...rest] = a.split(/(?<=[.?!])\s+/);
  return (
    <WhenAsked
      ids={[id]}
      id={id}
      aria-labelledby={`${id}-q`}
      data-question=""
      data-words={words}
      className="pb-16 lg:pb-20"
    >
      <h2 id={`${id}-q`} data-asked="" className="type-h2 text-abyss">
        {q}
      </h2>
      <p className="mt-6 font-serif text-[1.625rem] leading-[1.24] font-light tracking-[-0.01em] text-balance text-abyss sm:text-[2rem] lg:text-[2.25rem] lg:leading-[1.2]">
        {answer}
      </p>
      <p className="type-lede mt-6 max-w-[42rem] text-abyss/90">
        {rest.join(" ")}
        <SourceMarks ids={sourceIds} sources={sources} basePath="" />
      </p>
      <Onward link={link} />
    </WhenAsked>
  );
}

/** A question in which a compound such as “long-term” is never broken at its hyphen: a word joiner follows it. */
const unbroken = (q: string) => q.replace(/(\w-)(?=\w)/g, "$1\u2060");

/**
 * A topic and its questions, as native disclosure rows: they work with the
 * keyboard, a screen reader and no script at all. Each has its own anchor.
 */
export function Topic({ topic, sources }: { topic: PageTopic; sources: Source[] }) {
  const { anchor, title, link, questions } = topic;
  return (
    <WhenAsked
      ids={questions.map(({ id }) => id)}
      id={anchor}
      aria-labelledby={`${anchor}-title`}
      className="pb-16"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-1 pb-5">
        <h2 id={`${anchor}-title`} className="type-h3 lg:text-[1.875rem]">
          {title}
        </h2>
        <TextLink href={link.href} className="inline-block py-1.5 text-fathom">
          {link.label}
        </TextLink>
      </div>
      <div className="border-b border-abyss/14">
        {questions.map(({ id, q, a, words, sourceIds, link: onward, prices }) => (
          <WhenAsked
            key={id}
            as="details"
            ids={[id]}
            id={id}
            data-question=""
            data-words={words}
            className="group border-t border-abyss/14"
          >
            <summary className="flex list-none items-start justify-between gap-6 py-4 text-abyss">
              <span
                data-asked=""
                className="font-serif text-[1.3125rem] leading-[1.3] font-light text-balance sm:text-[1.5rem]"
              >
                {unbroken(q)}
              </span>
              <span className="disclosure-mark mt-2.5 text-tide" aria-hidden="true" />
            </summary>
            <div className="pr-4 pb-8 sm:pr-10">
              <p className="type-body max-w-[42rem] text-abyss/90">
                {a}
                <SourceMarks ids={sourceIds} sources={sources} basePath="" />
              </p>
              {prices ? <Prices /> : null}
              <Onward link={onward} />
            </div>
          </WhenAsked>
        ))}
      </div>
    </WhenAsked>
  );
}
