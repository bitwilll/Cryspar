import { GlassDescent } from "@/components/site/GlassDescent";
import { Hero } from "@/components/site/Hero";
import { BeginYourPlan } from "@/components/site/home/BeginYourPlan";
import { EitherFuture } from "@/components/site/home/EitherFuture";
import { HardQuestions } from "@/components/site/home/HardQuestions";
import { LifeFromParts } from "@/components/site/home/LifeFromParts";
import { LettersToTomorrow } from "@/components/site/home/LettersToTomorrow";
import { OpenQuestion } from "@/components/site/home/OpenQuestion";
import { HomeMarks } from "@/components/site/home/parts";
import { homeSources } from "@/components/site/home/sources";
import { MemberVoices } from "@/components/site/MemberVoices";
import { ClosingCall, Disclosure } from "@/components/site/PageParts";
import { Facts } from "@/components/site/Sections";
import { SourcesFold } from "@/components/site/SourcesFold";
import { Tiers } from "@/components/site/Tiers";
import { Section, SectionHeading, TextLink } from "@/components/ui";
import { membership } from "@/content";
import { home } from "@/content/site";
import { pageMetadata } from "@/lib/site";
import { beginLink } from "@/server/begin";

export const metadata = pageMetadata({
  title: "Cryspar — Cryopreservation after legal death",
  description:
    "Cryspar keeps a person at −196\u00a0°C after legal death, in case medicine can one day do more, and puts a plan in place now for the people you love.",
  path: "/",
  absoluteTitle: true,
});

/** The descent, with each stage's sources numbered from the list at the foot of the page. */
const stops = home.descent.stops.map((stop) => ({
  ...stop,
  marks: stop.sourceIds.map((id) => ({
    id,
    number: homeSources.findIndex((source) => source.id === id) + 1,
  })),
}));

/*
 * One visit to one shore. The page opens on the water; asks its question; lets
 * five letters answer it, afloat; goes below the surface once, where the
 * visitor does it by hand; comes up to what has already happened, to the question that raises, and to a family for whom
 * the plan is good either way; offers the smaller step, then the price;
 * answers the hard questions; and ends in light.
 */
export default function HomePage() {
  const { descent, facts, voices } = home;

  return (
    <>
      <Hero />

      <OpenQuestion />

      <LettersToTomorrow />

      <GlassDescent
        id="descent"
        labelledBy="descent-title"
        control={descent.control}
        stops={stops}
        after={
          <TextLink href={descent.link.href} className="font-medium">
            {descent.link.label}
          </TextLink>
        }
      >
        <h2 id="descent-title" className="type-h1">
          {descent.title}
        </h2>
        <p className="type-lede mt-6 max-w-[30rem] text-white/92">
          {descent.lede.map(({ text, sourceIds }) => (
            <span key={text}>
              {text}
              {sourceIds ? <HomeMarks ids={sourceIds} /> : null}{" "}
            </span>
          ))}
        </p>
        <p className="mt-4 font-serif text-[1.25rem] leading-[1.4] font-light text-balance italic lg:text-[1.375rem]">
          {descent.invite}
        </p>
      </GlassDescent>

      <Section aria-labelledby="facts-title">
        <SectionHeading id="facts-title" title={facts.title}>
          {facts.lede}
        </SectionHeading>
        <div className="mt-14 lg:mt-20">
          <Facts large items={facts.items} sources={homeSources} />
        </div>
        <p className="type-body mt-10 flex flex-wrap gap-x-10 gap-y-3">
          {facts.links.map(({ href, label }) => (
            <TextLink key={href} href={href} className="font-medium">
              {label}
            </TextLink>
          ))}
        </p>
      </Section>

      <LifeFromParts />

      <EitherFuture />

      <BeginYourPlan />

      <Section id="membership" aria-labelledby="membership-title" className="overflow-x-clip">
        <SectionHeading id="membership-title" title={home.membership.title}>
          {home.membership.lede}
        </SectionHeading>
        <div className="mt-14 lg:mt-20">
          <Tiers tiers={membership.tiers} short />
        </div>
        {/* The terms, beside the prices, wherever a price appears. */}
        <div className="mt-14">
          <Disclosure>{membership.disclosure}</Disclosure>
        </div>
        <p className="type-body mt-10">
          <TextLink href={home.membership.link.href} className="font-medium">
            {home.membership.link.label}
          </TextLink>
        </p>
      </Section>

      <MemberVoices limit={3} title={voices.title} lede={voices.lede} />

      <HardQuestions />

      <SourcesFold sources={homeSources} />

      <ClosingCall secondary={beginLink()} />
    </>
  );
}
