import { Disclosure } from "@/components/site/PageParts";
import { TextLink } from "@/components/ui";
import { membership } from "@/content";
import type { QuestionsLink } from "@/content/types";
import { formatUsd } from "@/lib/format";
import type { PageQuestion } from "./resolve";

/**
 * The three prices, read from membership.tiers, each with who it is for, and
 * the terms statement directly under them: the same statement, at the same
 * size, as beside the prices on /membership. The house rules allow the
 * experimental status beside the prices, and this is where it goes here.
 */
function Prices() {
  return (
    <div className="mt-6 max-w-[44rem]">
      <dl className="border-b border-abyss/14">
        {membership.tiers.map((tier) => (
          <div
            key={tier.id}
            className="grid grid-cols-[1fr_auto] items-baseline gap-x-6 gap-y-1 border-t border-abyss/14 py-4"
          >
            <dt className="type-h4 text-abyss">{tier.name}</dt>
            <dd className="flex items-baseline gap-x-2 text-right">
              {tier.priceIsFrom ? <span className="type-small text-fathom">from</span> : null}
              <span className="type-figure text-[1.5rem] leading-none text-abyss">
                {formatUsd(tier.priceUsd)}
              </span>
            </dd>
            <dd className="type-small col-span-2 text-fathom">{tier.audience}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-6">
        <Disclosure>{membership.disclosure}</Disclosure>
      </div>
    </div>
  );
}

/** The link under an answer. A web address outside the site opens in a new tab. */
function Onward({ link }: { link: QuestionsLink }) {
  return (
    <TextLink
      href={link.href}
      external={link.href.startsWith("http")}
      className="font-medium text-abyss"
    >
      {link.label}
    </TextLink>
  );
}

/**
 * The publications an answer rests on, as numbers that jump to the list at
 * the foot of the page. They sit under the answer, never inside it, so an
 * answer taken from another page reads exactly as it does there. Each number
 * is a target large enough to tap.
 */
function Marks({ sources }: { sources: PageQuestion["sources"] }) {
  return (
    <p className="flex flex-wrap items-center gap-1.5 text-fathom">
      <span className="mr-1">{sources.length === 1 ? "Source" : "Sources"}</span>
      {sources.map(({ source, number }) => (
        <a
          key={source.id}
          href={`#source-${source.id}`}
          aria-label={`Source ${number}`}
          title={`${source.authors} (${source.year}). ${source.title}`}
          className="tabular inline-flex h-7 min-w-7 items-center justify-center rounded-full px-2 text-[0.8125rem] font-medium text-abyss ring-1 ring-abyss/15 transition-colors ring-inset hover:bg-white/70 hover:ring-abyss/35"
        >
          {number}
        </a>
      ))}
    </p>
  );
}

/**
 * A topic's questions as native disclosure rows, like the questions on
 * /membership, so they work with the keyboard and a screen reader and need
 * no script. Each row has its own anchor, so a link can point to one
 * question; OpenOnTarget opens the row a link points to.
 */
export function QuestionList({ questions }: { questions: PageQuestion[] }) {
  return (
    <div className="border-b border-abyss/14">
      {questions.map((question) => {
        const after = question.link !== undefined || question.sources.length > 0;
        return (
          <details key={question.id} id={question.id} className="group border-t border-abyss/14">
            <summary className="flex list-none items-start justify-between gap-6 py-6 text-abyss">
              <span className="font-serif text-[1.3125rem] leading-[1.3] sm:text-[1.4375rem]">
                {question.q}
              </span>
              <span className="disclosure-mark mt-2.5 text-tide" aria-hidden="true" />
            </summary>
            <div className="pr-10 pb-8">
              <p className="type-body max-w-[44rem] text-fathom">{question.a}</p>
              {question.prices ? <Prices /> : null}
              {after ? (
                <div className="type-small mt-5 flex flex-wrap items-center gap-x-8 gap-y-3">
                  {question.link ? <Onward link={question.link} /> : null}
                  {question.sources.length > 0 ? <Marks sources={question.sources} /> : null}
                </div>
              ) : null}
            </div>
          </details>
        );
      })}
    </div>
  );
}
