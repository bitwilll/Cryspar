import { Glass } from "@/components/art/glass/Glass";
import { SeaScene } from "@/components/art/sea/SeaScene";
import { Faq } from "@/components/site/Faq";
import { MemberVoices } from "@/components/site/MemberVoices";
import { ClosingCall, Disclosure } from "@/components/site/PageParts";
import { Deep } from "@/components/site/Sections";
import { SourceMarks } from "@/components/site/SourceMarks";
import { SourcesFold } from "@/components/site/SourcesFold";
import { Tiers } from "@/components/site/Tiers";
import { CompareTable } from "@/components/site/membership/CompareTable";
import shore from "@/components/site/membership/Shore.module.css";
import { Container, Section, TextLink } from "@/components/ui";
import { membership } from "@/content";
import type { MembershipLink, Source } from "@/content/types";
import { getBtcQuote } from "@/lib/btc";
import { cn } from "@/lib/cn";
import { formatDay, formatUsd } from "@/lib/format";
import { pageMetadata } from "@/lib/site";
import { beginLink } from "@/server/begin";

export const metadata = pageMetadata({
  title: "Membership and prices",
  description:
    "Horizon, Meridian and Continuum: one standard of cryopreservation, three ways to arrange it. What each includes, what it costs and how to pay.",
  path: "/membership",
});

/** The questions this page asks, with their answers. */
const asked = membership.questions.ask.flatMap((q) => membership.faq.filter((item) => item.q === q));

/** What this page cites, numbered in the order it cites them. */
const cited: Source[] = [
  ...new Set([...membership.compare.sourceIds, ...asked.flatMap(({ sourceIds }) => sourceIds ?? [])]),
].flatMap((id) => membership.sources.find((source) => source.id === id) ?? []);

function Onward({ link, className }: { link: MembershipLink; className?: string }) {
  return (
    <TextLink
      href={link.href}
      className={cn("inline-flex min-h-11 items-center font-medium", className)}
    >
      {link.label}
    </TextLink>
  );
}

/** The words in the sky, the three memberships on the water, and the terms beside their prices. */
async function Opening() {
  const quote = await getBtcQuote();

  return (
    <div className={shore.shore}>
      <header className={shore.opening}>
        <SeaScene className="absolute inset-0" sunX={0.5} sunLift={-0.1} warmth={0.2} birds={false} />
        <Container className="relative pt-[calc(var(--header-h)+3rem)] pb-8 lg:pt-[calc(var(--header-h)+3.25rem)]">
          <h1 className="type-h1 text-abyss">
            {/* Each sentence on a line of its own. */}
            {membership.intro.title.split(/(?<=\.) /).map((sentence) => (
              <span key={sentence} className="block text-balance">
                {sentence}{" "}
              </span>
            ))}
          </h1>
          <p className="type-lede mt-6 max-w-[40rem] text-abyss/90">{membership.intro.lede}</p>
        </Container>
      </header>
      <Container className={shore.pieces}>
        <h2 className="sr-only">The three memberships</h2>
        <Tiers tiers={membership.tiers} onSea />
        <div className="mt-14 grid gap-x-10 gap-y-7 lg:mt-16 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <Disclosure>{membership.disclosure}</Disclosure>
          </div>
          <p className="type-small max-w-[34rem] text-balance text-fathom lg:col-span-4 lg:col-start-9">
            {quote
              ? `Prices are in US dollars. The bitcoin figures use a rate of ${formatUsd(quote.usd)}, read on ${formatDay(quote.asOf)}, as a guide.`
              : "Prices are in US dollars. You can pay in dollars or in Bitcoin."}
          </p>
        </div>
      </Container>
    </div>
  );
}

function Same() {
  const { title, lede, feeHeading, items } = membership.same;

  return (
    <Deep labelledBy="same-title" className="lg:pt-32 lg:pb-28">
      <div className="grid gap-x-10 gap-y-14 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <h2 id="same-title" className="type-h1">
            {title}
          </h2>
          <p className="type-lede mt-7 max-w-[34rem] text-white/90">{lede}</p>
          <h3 className="type-h4 mt-12 text-white">{feeHeading}</h3>
          <dl className="mt-5 border-b border-white/20">
            {items.map((item) => (
              <div
                key={item.title}
                className="grid gap-x-8 gap-y-1.5 border-t border-white/20 py-5 sm:grid-cols-[14rem_minmax(0,1fr)]"
              >
                <dt className="font-serif text-[1.3125rem] leading-[1.3] text-balance">{item.title}</dt>
                <dd className="type-body text-white/85">{item.body}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="flex justify-center lg:col-span-4 lg:col-start-9">
          <Glass
            name="stage-196"
            sizes="(min-width: 64rem) 21rem, 12rem"
            className="h-[28rem]! w-auto! max-w-none lg:h-[48rem]!"
          />
        </div>
      </div>
    </Deep>
  );
}

function Compare() {
  const { title, lede, sourceIds, link } = membership.compare;

  return (
    <Section aria-labelledby="compare-title" className="lg:pt-28 lg:pb-24">
      <div className="max-w-[40rem]">
        <h2 id="compare-title" className="type-h2">
          {title}
        </h2>
        <p className="type-lede mt-5 text-fathom">
          {lede}
          <SourceMarks ids={sourceIds} sources={cited} basePath="" />
        </p>
      </div>
      <div className="mt-10 lg:mt-12">
        <CompareTable tiers={membership.tiers} rows={membership.comparison} />
      </div>
      <Onward link={link} className="mt-10" />
    </Section>
  );
}

function Joining() {
  const { title, lede, steps, link } = membership.joining;

  return (
    <Section id="joining" aria-labelledby="joining-title" className="scroll-mt-10 pt-0 sm:pt-0 lg:pt-0 lg:pb-24">
      <div className="grid gap-x-10 gap-y-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-[calc(var(--header-h)+3rem)]">
            <h2 id="joining-title" className="type-h2 max-w-[16ch]">
              {title}
            </h2>
            <p className="type-lede mt-5 max-w-[24rem] text-fathom">{lede}</p>
            <Onward link={link} className="mt-5" />
            {/* The agreement, still sealed. */}
            <Glass
              name="letter"
              sizes="(min-width: 64rem) 25rem, 17rem"
              className="mt-8 max-w-[17rem] lg:mt-10 lg:max-w-[25rem]"
            />
          </div>
        </div>
        <ol className="lg:col-span-7">
          {steps.map((step, index) => (
            <li
              key={step.title}
              className="grid grid-cols-[3.25rem_minmax(0,1fr)] border-t border-abyss/14 py-7 first:border-t-0 first:pt-0 last:pb-0 sm:grid-cols-[5.5rem_minmax(0,1fr)]"
            >
              <span
                aria-hidden="true"
                className="type-figure -mt-2 text-[3rem] leading-none text-tide sm:-mt-2.5 sm:text-[4rem]"
              >
                {index + 1}
              </span>
              <div>
                <div className="gap-x-6 sm:flex sm:items-baseline sm:justify-between">
                  <h3 className="type-h3">{step.title}</h3>
                  <p className="type-small text-tide-deep max-sm:mt-0.5">{step.when}</p>
                </div>
                <p className="type-body mt-2.5 text-fathom">{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </Section>
  );
}

async function Payment() {
  const { title, lede, rate, rulesHeading, rules } = membership.payment;
  const quote = await getBtcQuote();

  return (
    <Section id="payment" aria-labelledby="payment-title" className="lg:py-24">
      <div className="grid gap-x-10 gap-y-10 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-6">
          <h2 id="payment-title" className="type-h2">
            {title}
          </h2>
          <p className="type-lede mt-5 max-w-[30rem] text-fathom">{lede}</p>
        </div>
        <div className="lg:col-span-5 lg:col-start-8">
          {quote ? (
            <dl>
              <dt className="type-small text-fathom">One bitcoin on {formatDay(quote.asOf)}, as a guide</dt>
              <dd className="type-figure mt-2 text-[min(clamp(3.5rem,2.4rem+4.6vw,6rem),27vw)] leading-none">
                {formatUsd(quote.usd)}
              </dd>
            </dl>
          ) : null}
          <p className={cn("text-fathom", quote ? "type-body mt-5" : "type-lede")}>{rate}</p>
        </div>
      </div>
      <h3 className="type-h3 mt-16 lg:mt-20">{rulesHeading}</h3>
      <ul className="mt-6 grid gap-x-10 lg:grid-cols-2">
        {rules.map((rule) => (
          <li key={rule.title} className="border-t border-abyss/14 pt-5 pb-7">
            <p className="font-serif text-[clamp(1.3125rem,1.2rem+0.4vw,1.5rem)] leading-[1.3] text-balance">
              {rule.title}
            </p>
            <p className="type-body mt-1.5 text-fathom">{rule.body}</p>
          </li>
        ))}
      </ul>
    </Section>
  );
}

function Questions() {
  const { title, link } = membership.questions;

  return (
    <Section aria-labelledby="asked-title" className="pb-8 sm:pb-10 lg:pt-28 lg:pb-12">
      <div className="grid gap-x-10 gap-y-10 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <h2 id="asked-title" className="type-h2">
            {title}
          </h2>
          <Onward link={link} className="mt-4" />
        </div>
        <Faq items={asked} sources={cited} basePath="" className="lg:col-span-7 lg:col-start-6" />
      </div>
    </Section>
  );
}

export default function MembershipPage() {
  return (
    <>
      <Opening />
      <div className="mt-20 lg:mt-24">
        <Same />
      </div>
      <Compare />
      <Joining />
      <Payment />
      <Questions />
      <MemberVoices title={membership.voices.title} lede={membership.voices.lede} />
      <SourcesFold sources={cited} />
      <ClosingCall
        title={membership.closing.title}
        body={membership.closing.body}
        secondary={beginLink()}
      />
    </>
  );
}
