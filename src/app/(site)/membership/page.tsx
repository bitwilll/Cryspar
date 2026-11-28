import { Faq } from "@/components/site/Faq";
import { ClosingCall, Disclosure, PageIntro } from "@/components/site/PageParts";
import { TierLedger } from "@/components/site/TierLedger";
import { Check, Section, SectionHeading } from "@/components/ui";
import { membership } from "@/content";
import { pageMetadata } from "@/lib/site";
import type { FaqTopic } from "@/content/types";

export const metadata = pageMetadata({
  title: "Membership",
  description:
    "Three memberships from $1,000,000, payable in US dollars or Bitcoin. Membership pays for preservation and long-term care, not for a promise of revival.",
  path: "/membership",
});

const topics: Array<{ id: FaqTopic; title: string }> = [
  { id: "science", title: "The science" },
  { id: "membership", title: "Membership" },
  { id: "money", title: "Money" },
  { id: "family", title: "Family" },
];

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

export default function MembershipPage() {
  return (
    <>
      <PageIntro title={membership.intro.title} lede={membership.intro.lede} />

      <Section className="pt-14 sm:pt-16 lg:pt-20" aria-labelledby="tiers-title">
        <h2 id="tiers-title" className="sr-only">
          The three memberships
        </h2>
        <TierLedger tiers={membership.tiers} />
      </Section>

      <Section id="compare" aria-labelledby="compare-title" rule>
        <h2 id="compare-title" className="type-h2">
          Side by side
        </h2>
        {/* relative: keeps the visually hidden labels inside the scroll area */}
        <p className="type-small mt-4 text-fathom md:hidden">Scroll sideways to see all three.</p>
        <div
          className="relative mt-6 overflow-x-auto md:mt-12 lg:mt-16"
          role="region"
          aria-labelledby="compare-title"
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

      <Section id="payment" aria-labelledby="payment-title" rule>
        <div className="grid gap-x-10 gap-y-10 lg:grid-cols-12">
          <h2 id="payment-title" className="type-h2 lg:col-span-5">
            {membership.payment.title}
          </h2>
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

      <Section id="fee" aria-labelledby="fee-title" rule>
        <SectionHeading id="fee-title" title={membership.feeCovers.title}>
          {membership.feeCovers.lede}
        </SectionHeading>
        <ul className="mt-14 grid gap-x-10 border-b border-abyss/14 md:grid-cols-2 lg:mt-20">
          {membership.feeCovers.items.map((item) => (
            <li key={item.title} className="border-t border-abyss/14 py-8 lg:py-10">
              <h3 className="type-h3">{item.title}</h3>
              <p className="type-body mt-3 max-w-[34rem] text-fathom">{item.body}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="joining" aria-labelledby="joining-title" rule>
        <SectionHeading id="joining-title" title="How joining works">
          Five steps, taken at your pace. You can stop at any of them.
        </SectionHeading>
        <ol className="mt-14 border-b border-abyss/14 lg:mt-20">
          {membership.journey.map((step, index) => (
            <li
              key={step.title}
              className="grid gap-x-10 gap-y-3 border-t border-abyss/14 py-8 lg:grid-cols-12 lg:py-10"
            >
              <div className="flex items-baseline gap-5 lg:col-span-5">
                <span className="type-figure w-9 flex-none text-[2.25rem] leading-none text-tide">
                  {index + 1}
                </span>
                <div>
                  <h3 className="type-h3">{step.title}</h3>
                  <p className="type-label mt-1.5 text-fathom">{step.window}</p>
                </div>
              </div>
              <p className="type-body max-w-[38rem] text-abyss/90 lg:col-span-6 lg:col-start-7">
                {step.body}
              </p>
            </li>
          ))}
        </ol>
      </Section>

      <Section id="questions" aria-labelledby="questions-title" rule>
        <h2 id="questions-title" className="type-h2">
          Questions, answered plainly
        </h2>
        <div className="mt-12 space-y-14 lg:mt-16">
          {topics.map((topic) => {
            const items = membership.faq.filter((item) => item.topic === topic.id);
            if (items.length === 0) return null;
            return (
              <div key={topic.id} className="grid gap-x-10 gap-y-5 lg:grid-cols-12">
                <h3 className="type-h3 text-fathom lg:col-span-4">{topic.title}</h3>
                <div className="lg:col-span-7 lg:col-start-6">
                  <Faq items={items} />
                </div>
              </div>
            );
          })}
        </div>
        <div className="mt-16">
          <Disclosure>{membership.disclosure}</Disclosure>
        </div>
      </Section>

      <ClosingCall />
    </>
  );
}
