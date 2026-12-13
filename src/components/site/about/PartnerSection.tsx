import { Reveal } from "@/components/art/Reveal";
import { PartnerPlate } from "@/components/art/about/PartnerPlate";
import { SourceMarks } from "@/components/site/SourceMarks";
import { Section, TextLink, buttonStyles } from "@/components/ui";
import { about } from "@/content";

/**
 * BitWill, Cryspar's partner, exactly as legacy.ts describes it: who it is,
 * then the design as BitWill describes it, point by point, with the diagram
 * of that design under the introduction. What each membership includes
 * follows the points, then the way to bitwill.com and to the legacy page.
 */
export function PartnerSection() {
  const { partner, sources } = about;

  return (
    <Section id="partner" aria-labelledby="partner-title" rule>
      <div className="grid gap-x-10 gap-y-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <h2 id="partner-title" className="type-h2">
            {partner.title}
          </h2>
          <p className="type-lede mt-6 max-w-[36rem] text-fathom">
            {partner.lede.text}
            <SourceMarks ids={partner.lede.sourceIds} sources={sources} basePath="/about" />
          </p>
          <Reveal className="mt-10 max-w-[24rem] lg:mt-14">
            <PartnerPlate />
          </Reveal>
        </div>

        <div className="lg:col-span-6 lg:col-start-7 lg:pt-2">
          <ul className="border-b border-abyss/12">
            {partner.points.map((point) => (
              <li key={point.title} className="border-t border-abyss/12 py-6">
                <h3 className="type-h4">{point.title}</h3>
                <p className="type-body mt-2 max-w-[36rem] text-fathom">{point.body}</p>
              </li>
            ))}
          </ul>
          <p className="type-small mt-6 max-w-[36rem] text-fathom">{partner.tiers}</p>
          <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4">
            <a
              href={partner.site.href}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonStyles({ variant: "quiet" })}
            >
              {partner.site.label}
            </a>
            <TextLink href={partner.link.href} className="font-medium">
              {partner.link.label}
            </TextLink>
          </div>
        </div>
      </div>
    </Section>
  );
}
