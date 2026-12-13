import { Reveal } from "@/components/art/Reveal";
import { FeeMark, type FeeSign } from "@/components/art/membership/FeeMarks";
import { JourneyLine, JourneyRing } from "@/components/art/membership/JourneyRail";
import { NowAndLater } from "@/components/art/membership/NowAndLater";
import { ThreeArcs } from "@/components/art/membership/ThreeArcs";
import { TwoWays } from "@/components/art/membership/TwoWays";
import { Faq } from "@/components/site/Faq";
import { MemberVoices } from "@/components/site/MemberVoices";
import { ClosingCall, Disclosure, PageIntro } from "@/components/site/PageParts";
import { TierLedger } from "@/components/site/TierLedger";
import { Check, Section, SectionHeading, TextLink } from "@/components/ui";
import { membership } from "@/content";
import type {
  FaqTopic,
  MembershipSectionHeading,
  MembershipValueItem,
  Source,
} from "@/content/types";
import { cn } from "@/lib/cn";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Membership",
  description:
    "Three memberships from US$1,000,000, payable in US dollars or Bitcoin: a plan for the people you love now, and preservation at −196 °C, long-term care and research for later.",
  path: "/membership",
});

const topics: Array<{ id: FaqTopic; title: string }> = [
  { id: "science", title: "The science" },
  { id: "membership", title: "Membership" },
  { id: "money", title: "Money" },
  { id: "family", title: "Family" },
];

/** The signs for the four things the fee pays for, in the order the content lists them. */
const feeSigns: FeeSign[] = ["standby", "care", "research", "legacy"];

function ComparisonValue({ value }: { value: string }) {
  if (value === "Included") {
    return (
      <span className="inline-flex items-center gap-2 text-abyss">
        <Check className="text-tide" />
        Included
      </span>
    );
  }
  if (value === "—" || value === "-") {
    return (
      <span className="text-fathom">
        <span aria-hidden="true">—</span>
        <span className="sr-only">Not included</span>
      </span>
    );
  }
  return <span className="text-abyss">{value}</span>;
}

/**
 * The publications behind a group of answers, listed under them. The answers
 * themselves are plain text, so the list names what they rest on.
 */
function AnswerSources({ sources }: { sources: Source[] }) {
  return (
    <div className="mt-8">
      <h4 className="type-label text-abyss">Sources for these answers</h4>
      <ul className="mt-3 space-y-3">
        {sources.map((source) => (
          <li
            key={source.id}
            id={`source-${source.id}`}
            className="type-small scroll-mt-28 text-fathom target:text-abyss"
          >
            {source.authors} ({source.year}).{" "}
            <a
              href={source.url}
              target="_blank"
              rel="noopener noreferrer"
              className="link text-abyss"
            >
              {source.title}
            </a>
            . {source.venue}.
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * A section's heading and lede, laid out as SectionHeading lays them out,
 * with the one link that leads on from the section under the lede.
 */
function HeadingWithLink({ id, heading }: { id: string; heading: MembershipSectionHeading }) {
  return (
    <div className="grid gap-6 lg:grid-cols-12 lg:gap-10">
      <h2 id={id} className="type-h2 lg:col-span-6">
        {heading.title}
      </h2>
      <div className="max-w-[36rem] lg:col-span-5 lg:col-start-8 lg:pt-2">
        <p className="type-lede text-fathom">{heading.lede}</p>
        {heading.link ? (
          // Balanced, so a long label breaks between phrases rather than at a hyphen.
          <p className="type-body mt-5 text-balance">
            <TextLink href={heading.link.href} className="font-medium">
              {heading.link.label}
            </TextLink>
          </p>
        ) : null}
      </div>
    </div>
  );
}

/** One side of the value section: its heading, then each thing it holds. */
function ValueColumn({
  id,
  heading,
  items,
}: {
  id: string;
  heading: string;
  items: MembershipValueItem[];
}) {
  return (
    <div>
      <h3 id={id} className="type-h3">
        {heading}
      </h3>
      <ul aria-labelledby={id} className="mt-6 border-b border-abyss/14">
        {items.map((item) => (
          <li key={item.title} className="border-t border-abyss/14 py-7">
            <h4 className="type-h4">{item.title}</h4>
            <p className="type-body mt-2 max-w-[34rem] text-fathom">{item.body}</p>
            {item.link ? (
              <p className="type-small mt-3">
                <TextLink href={item.link.href} className="font-medium text-abyss">
                  {item.link.label}
                </TextLink>
              </p>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}

/*
 * The order follows the questions a visitor brings: what it costs, what it
 * gives in life and what it keeps for later, how the three differ, where the
 * fee goes, how joining works, then how the money moves, and last every
 * remaining question.
 */
export default function MembershipPage() {
  const { headings, value } = membership;

  return (
    <>
      <PageIntro
        title={membership.intro.title}
        lede={membership.intro.lede}
        art={<ThreeArcs play className="lg:w-[22rem] xl:w-[27rem]" />}
      />

      <Section className="pt-14 sm:pt-16 lg:pt-20" aria-labelledby="tiers-title">
        <h2 id="tiers-title" className="sr-only">
          The three memberships
        </h2>
        <TierLedger tiers={membership.tiers} />
        {/*
         * The terms, beside the prices: the same size as the note above them,
         * at full contrast, and never folded away.
         */}
        <div className="mt-8">
          <Disclosure>{membership.disclosure}</Disclosure>
        </div>
      </Section>

      {/*
       * What membership gives, in the order a member has it: first what is
       * theirs in life, then what is kept for later. The drawing is centred,
       * so its middle falls between the two columns and each half stands over
       * the column it pictures. The two futures close the section.
       */}
      <Section id="value" aria-labelledby="value-title" rule>
        <SectionHeading id="value-title" title={value.title}>
          {value.lede}
        </SectionHeading>
        <Reveal className="mx-auto mt-14 max-w-[34rem] lg:mt-20">
          <NowAndLater />
        </Reveal>
        <div className="mt-10 grid gap-x-10 gap-y-14 md:grid-cols-2 lg:mt-14">
          <ValueColumn id="value-now" heading={value.now.heading} items={value.now.items} />
          <ValueColumn id="value-later" heading={value.later.heading} items={value.later.items} />
        </div>
        <div className="mt-14 max-w-[44rem] lg:mt-20">
          <p className="type-lede text-abyss">{value.close}</p>
          <p className="type-body mt-5">
            <TextLink href={value.link.href} className="font-medium">
              {value.link.label}
            </TextLink>
          </p>
        </div>
      </Section>

      <Section id="compare" aria-labelledby="compare-title" rule>
        <HeadingWithLink id="compare-title" heading={headings.compare} />
        {/* relative: keeps the visually hidden labels inside the scroll area */}
        <p className="type-small mt-10 text-fathom md:hidden">Scroll sideways to see all three.</p>
        <div
          className="relative mt-6 overflow-x-auto md:mt-12 lg:mt-16"
          role="region"
          aria-label="The three memberships, side by side"
          tabIndex={0}
        >
          <table className="w-full min-w-[44rem] border-collapse text-left">
            <thead>
              <tr>
                <th scope="col" className="w-[28%] pb-5">
                  <span className="sr-only">What is covered</span>
                </th>
                {membership.tiers.map((tier) => (
                  <th key={tier.id} scope="col" className="type-h4 w-[24%] pb-5 font-normal">
                    {tier.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {membership.comparison.map((row) => (
                <tr key={row.label} className="border-t border-abyss/14">
                  <th scope="row" className="type-small py-4.5 pr-6 font-medium text-abyss">
                    {row.label}
                  </th>
                  {row.values.map((value, index) => (
                    <td key={membership.tiers[index].id} className="type-small py-4.5 pr-6">
                      <ComparisonValue value={value} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section id="fee" aria-labelledby="fee-title" rule>
        <SectionHeading id="fee-title" title={membership.feeCovers.title}>
          {membership.feeCovers.lede}
        </SectionHeading>
        <Reveal
          as="ul"
          className="mt-14 grid gap-x-10 border-b border-abyss/14 md:grid-cols-2 lg:mt-20"
        >
          {membership.feeCovers.items.map((item, index) => (
            /*
             * On a phone the sign sits beside the title and the text runs the
             * full width under both; from sm up the sign has its own column.
             */
            <li
              key={item.title}
              className="grid grid-cols-[auto_1fr] content-start items-center gap-x-4 gap-y-3 border-t border-abyss/14 py-8 sm:items-start sm:gap-x-6 lg:py-10"
            >
              {feeSigns[index] ? (
                <FeeMark
                  sign={feeSigns[index]}
                  order={index * 2}
                  className="-ml-2 sm:row-span-2 sm:-mt-1 sm:ml-0 sm:size-14"
                />
              ) : null}
              <h3 className="type-h3 col-start-2">{item.title}</h3>
              <p className="type-body col-span-2 max-w-[34rem] text-fathom sm:col-span-1 sm:col-start-2">
                {item.body}
              </p>
            </li>
          ))}
        </Reveal>
      </Section>

      <Section id="joining" aria-labelledby="joining-title" rule>
        <HeadingWithLink id="joining-title" heading={headings.joining} />
        {/*
         * The path: a ring beside each step and a line down to the next. The
         * ring sits level with the step's title; --ring-top is its offset from
         * the top of the row. Hairlines start to the right of the path so the
         * line runs unbroken from the first step to the last.
         */}
        <Reveal
          as="ol"
          className="mt-14 [--ring-top:1.4375rem] lg:mt-20 lg:[--ring-top:1.9375rem]"
        >
          {membership.journey.map((step, index) => {
            const last = index === membership.journey.length - 1;
            const beforeLast = index === membership.journey.length - 2;
            return (
              <li
                key={step.title}
                className="relative grid gap-x-10 gap-y-3 py-8 pl-16 lg:grid-cols-12 lg:py-10 lg:pl-0"
              >
                <div
                  aria-hidden="true"
                  className={cn(
                    "pointer-events-none absolute right-0 left-16 border-t border-abyss/14",
                    last ? "inset-y-0 border-b" : "top-0",
                  )}
                />
                <div className="absolute top-(--ring-top) -left-0.75">
                  <JourneyRing order={index * 2} returning={last} />
                  <span className="type-figure absolute inset-0 grid place-items-center pb-px text-[1.5rem] leading-none text-tide">
                    {index + 1}
                  </span>
                </div>
                {last ? null : (
                  <div
                    aria-hidden="true"
                    className={cn(
                      "absolute top-[calc(var(--ring-top)+3.125rem)] -left-0.75",
                      beforeLast
                        ? "bottom-[calc(0.5rem-var(--ring-top))]"
                        : "bottom-[calc(0.125rem-var(--ring-top))]",
                    )}
                  >
                    <JourneyLine order={index * 2 + 1} />
                  </div>
                )}
                <div className="relative lg:col-span-5 lg:pl-16">
                  <h3 className="type-h3">{step.title}</h3>
                  <p className="type-label mt-1.5 text-fathom">{step.window}</p>
                </div>
                <p className="type-body relative max-w-[38rem] text-abyss/90 lg:col-span-6 lg:col-start-7">
                  {step.body}
                </p>
              </li>
            );
          })}
        </Reveal>
      </Section>

      {/*
       * Members, their families and advisers, in their own words, once real,
       * consented words exist in voices.ts. Until then this renders nothing,
       * and nothing on this page stands in for it.
       */}
      <MemberVoices title={headings.voices.title} lede={headings.voices.lede} />

      <Section id="payment" aria-labelledby="payment-title" rule>
        <div className="grid gap-x-10 gap-y-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 id="payment-title" className="type-h2">
              {membership.payment.title}
            </h2>
            <Reveal className="mt-10 max-w-[18rem] sm:max-w-[23rem] lg:mt-14">
              <TwoWays />
            </Reveal>
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <div className="prose-flow type-body max-w-[38rem] text-abyss/90">
              {membership.payment.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
            <dl className="mt-10 grid gap-x-10 border-b border-abyss/14 sm:grid-cols-2">
              {membership.payment.methods.map((method) => (
                <div key={method.name} className="border-t border-abyss/14 py-6">
                  <dt className="type-h4">{method.name}</dt>
                  <dd className="type-small mt-2 text-fathom">{method.detail}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </Section>

      <Section id="questions" aria-labelledby="questions-title" rule>
        <HeadingWithLink id="questions-title" heading={headings.questions} />
        <div className="mt-14 space-y-14 lg:mt-20">
          {topics.map((topic) => {
            const items = membership.faq.filter((item) => item.topic === topic.id);
            if (items.length === 0) return null;
            const cited = membership.sources.filter((source) =>
              items.some((item) => item.sourceIds?.includes(source.id)),
            );
            return (
              <div key={topic.id} className="grid gap-x-10 gap-y-5 lg:grid-cols-12">
                <h3 className="type-h3 text-fathom lg:col-span-4">{topic.title}</h3>
                <div className="lg:col-span-7 lg:col-start-6">
                  <Faq items={items} />
                  {cited.length > 0 ? <AnswerSources sources={cited} /> : null}
                </div>
              </div>
            );
          })}
        </div>
      </Section>

      <ClosingCall />
    </>
  );
}
