import { Reveal } from "@/components/art/Reveal";
import { FeeMark, type FeeSign } from "@/components/art/membership/FeeMarks";
import { Disclosure } from "@/components/site/PageParts";
import { Section, SectionHeading } from "@/components/ui";
import { membership, theChoice } from "@/content";
import { formatUsd } from "@/lib/format";
import { LinkRow, titleId } from "./parts";

/* The signs for membership.feeCovers.items, in the same order as on /membership. */
const feeSigns: FeeSign[] = ["standby", "care", "research", "legacy"];

/**
 * The cost, in proportion: what the fee pays for (the four parts, as on
 * /membership, with their signs), the three prices, and how to weigh them.
 * The membership terms sit directly under the prices, the same statement and
 * the same size as on /membership, never folded away: the house rules allow
 * the experimental status beside the prices, and this is where it goes.
 *
 * Each paragraph sits in the column it belongs to: the fair comparison under
 * what the fee pays for, and paying and weighing it under the prices and
 * their terms, so neither column leaves a gap beside the other.
 */
export function CostSection() {
  const { cost } = theChoice;
  const id = titleId(cost.anchor);

  return (
    <Section id={cost.anchor} aria-labelledby={id} rule>
      <SectionHeading id={id} title={cost.title}>
        {cost.lede}
      </SectionHeading>

      <div className="mt-14 grid gap-x-10 gap-y-16 lg:mt-20 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <h3 className="type-h4 text-abyss">{cost.feeHeading}</h3>
          <Reveal as="ul" className="mt-6 grid gap-x-8 sm:grid-cols-2">
            {membership.feeCovers.items.map((item, index) => (
              <li
                key={item.title}
                className="flex items-center gap-4 border-t border-abyss/14 py-5"
              >
                {feeSigns[index] ? (
                  <FeeMark sign={feeSigns[index]} order={index * 2} className="-ml-1 shrink-0" />
                ) : null}
                <span className="type-body text-abyss">{item.title}</span>
              </li>
            ))}
          </Reveal>
          {cost.paragraphs[0] ? (
            <p className="type-body mt-10 max-w-[34rem] text-fathom">{cost.paragraphs[0]}</p>
          ) : null}
        </div>

        <div className="lg:col-span-5 lg:col-start-8">
          <h3 className="type-h4 text-abyss">{cost.pricesHeading}</h3>
          <dl className="mt-6 border-b border-abyss/14">
            {membership.tiers.map((tier) => (
              <div
                key={tier.id}
                className="grid grid-cols-[1fr_auto] items-baseline gap-x-6 gap-y-1 border-t border-abyss/14 py-5"
              >
                <dt className="type-h4 text-abyss">{tier.name}</dt>
                <dd className="flex items-baseline gap-x-2 text-right">
                  {tier.priceIsFrom ? <span className="type-small text-fathom">from</span> : null}
                  <span className="type-figure text-[1.75rem] leading-none text-abyss">
                    {formatUsd(tier.priceUsd)}
                  </span>
                </dd>
                <dd className="type-small col-span-2 text-fathom">{tier.audience}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-7">
            <Disclosure>{membership.disclosure}</Disclosure>
          </div>
          {cost.paragraphs.slice(1).map((paragraph) => (
            <p key={paragraph} className="type-body mt-8 max-w-[34rem] text-fathom">
              {paragraph}
            </p>
          ))}
        </div>
      </div>

      <LinkRow links={[cost.link]} className="mt-12 lg:mt-14" />
    </Section>
  );
}
