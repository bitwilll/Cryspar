import { Faq } from "@/components/site/Faq";
import { MemberVoices } from "@/components/site/MemberVoices";
import { ClosingCall, Disclosure } from "@/components/site/PageParts";
import { PageOpening } from "@/components/site/Sections";
import { Examples } from "@/components/site/the-choice/Examples";
import { FindYourFit } from "@/components/site/the-choice/FindYourFit";
import { InProportion } from "@/components/site/the-choice/InProportion";
import { TwoFutures } from "@/components/site/the-choice/TwoFutures";
import { ButtonLink, Section, TextLink } from "@/components/ui";
import { membership, site, theChoice } from "@/content";
import type { ChoiceLink } from "@/content/types";
import { cn } from "@/lib/cn";
import { pageMetadata } from "@/lib/site";
import { beginLink } from "@/server/begin";

export const metadata = pageMetadata({
  title: theChoice.metaTitle,
  description: theChoice.description,
  path: "/the-choice",
});

function Onward({ link, className }: { link: ChoiceLink; className?: string }) {
  return (
    <TextLink
      href={link.href}
      className={cn("inline-flex min-h-11 items-center font-medium", className)}
    >
      {link.label}
    </TextLink>
  );
}

function ExamplePlans() {
  const { title, lede, link } = theChoice.examples;

  return (
    <Section id="examples" aria-labelledby="examples-title" className="lg:py-24">
      <h2 id="examples-title" className="type-h2">
        {title}
      </h2>
      <p className="type-lede mt-4 text-fathom">{lede}</p>
      <div className="mt-10 lg:mt-12">
        <Examples />
      </div>
      <Onward link={link} className="mt-5" />
    </Section>
  );
}

/** Prices appear here, so the terms stand beside them. */
function Cost() {
  const { cost } = theChoice;

  return (
    <Section id="cost" aria-labelledby="cost-title" className="lg:py-24">
      <div className="grid gap-x-10 gap-y-5 lg:grid-cols-12 lg:items-end">
        <h2 id="cost-title" className="type-h2 lg:col-span-7">
          {cost.title}
        </h2>
        <p className="type-lede max-w-[28rem] text-fathom lg:col-span-5">{cost.lede}</p>
      </div>
      {/* On paper the prices and the disclosure share a sheet. */}
      <div className="mt-10 lg:mt-12 print:mt-6">
        <InProportion copy={cost} tiers={membership.tiers} />
      </div>
      <div className="mt-12 grid items-start gap-x-10 gap-y-5 lg:grid-cols-12 print:mt-6">
        <div className="lg:col-span-7">
          <Disclosure>{membership.disclosure}</Disclosure>
        </div>
        <Onward link={cost.link} className="lg:col-span-5 lg:col-start-8" />
      </div>
    </Section>
  );
}

function Doubts() {
  const { questions } = theChoice;

  return (
    <Section aria-labelledby="doubts-title" className="lg:pt-28 lg:pb-20">
      <div className="grid gap-x-10 gap-y-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <h2 id="doubts-title" className="type-h2">
            {questions.title}
          </h2>
          <p className="type-lede mt-5 max-w-[24rem] text-fathom">{questions.lede}</p>
          <Onward link={questions.link} className="mt-4" />
        </div>
        <Faq items={questions.items} className="lg:col-span-7" />
      </div>
    </Section>
  );
}

export default function TheChoicePage() {
  const begin = beginLink();

  return (
    <>
      <PageOpening
        title={theChoice.intro.title}
        lede={theChoice.intro.lede}
        light={0.08}
        sunX={0.62}
        object={{ name: "figure-dawn", height: "min(34svh, 19rem)", phone: "10rem" }}
      >
        <ButtonLink href={site.consultation.href}>{site.consultation.label}</ButtonLink>
        <Onward link={begin} />
      </PageOpening>
      <TwoFutures />
      <FindYourFit
        copy={theChoice.fit}
        tiers={membership.tiers.map(({ id, name }) => ({ id, name }))}
        begin={begin}
      />
      <ExamplePlans />
      <Cost />
      <Doubts />
      <MemberVoices title={theChoice.voices.title} lede={theChoice.voices.lede} />
      <ClosingCall
        title={theChoice.closing.title}
        body={theChoice.closing.body}
        secondary={begin}
      />
    </>
  );
}
