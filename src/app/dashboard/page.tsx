import Link from "next/link";
import type { ReactNode } from "react";
import { PortalMark, type PortalMarkName } from "@/components/art/portal/PortalMarks";
import { Reveal } from "@/components/art/Reveal";
import { TierMark } from "@/components/art/TierMarks";
import { LegacySummaryFigures, Readiness } from "@/components/portal/overview";
import {
  Caption,
  Day,
  figure,
  PageHeader,
  SignedHeading,
  Unit,
} from "@/components/portal/primitives";
import type { TierId } from "@/content/types";
import { cn } from "@/lib/cn";
import { formatTemperature } from "@/lib/format";
import { documents, member, vault } from "@/lib/portal/sample";

/**
 * A panel that leads to its section. The heading carries the link and its hit
 * area is stretched over the whole panel, so the panel reads as one link
 * without wrapping a heading and figures inside an anchor.
 */
function SectionSummary({
  href,
  title,
  sign,
  quiet = false,
  className,
  children,
}: {
  href: string;
  title: string;
  /** The section's sign, the same one its own page uses. */
  sign: PortalMarkName;
  quiet?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      className={cn(
        "relative rounded-[1.25rem] p-5 transition-colors duration-200 sm:p-7",
        quiet ? "glass-quiet hover:bg-white/70" : "glass hover:bg-white/90",
        "has-focus-visible:outline-2 has-focus-visible:outline-offset-3 has-focus-visible:outline-tide",
        className,
      )}
    >
      <PortalMark name={sign} play className="absolute top-4 right-4 sm:top-5 sm:right-5" />
      <h2 className="type-h4 pr-14">
        <Link
          href={href}
          className="underline decoration-transparent decoration-1 underline-offset-[0.22em] transition-[text-decoration-color] duration-200 outline-none after:absolute after:inset-0 after:rounded-[1.25rem] after:content-[''] hover:decoration-current"
        >
          {title}
        </Link>
      </h2>
      {children}
    </section>
  );
}

/** The member's tier as the site's drawings know it. */
const tierId = member.tier.toLowerCase() as TierId;

export default function OverviewPage() {
  const attention = documents.filter((document) => document.needsAttention);

  return (
    <>
      <PageHeader title={`Welcome back, ${member.firstName}.`}>
        Here is where your arrangements stand today, and what is left to put in place.
      </PageHeader>

      <div className="grid gap-5 xl:grid-cols-12">
        <div className="xl:col-span-7">
          <Readiness />
        </div>

        <div className="grid content-start gap-5 xl:col-span-5">
          <SectionSummary href="/dashboard/vault" title="Vault" sign="vault">
            <p className={cn(figure.large, "mt-5 text-abyss")}>
              {formatTemperature(vault.temperatureC)}
              <Unit>°C</Unit>
            </p>
            <p className="type-body mt-3 text-fathom">Your place is reserved.</p>
          </SectionSummary>

          <SectionSummary href="/dashboard/legacy" title="Legacy" sign="legacy">
            <LegacySummaryFigures />
          </SectionSummary>

          <SectionSummary href="/dashboard/documents" title="Documents" sign="documents" quiet>
            <p className="mt-4 flex items-baseline gap-3">
              <span className={cn(figure.small, "text-abyss")}>{attention.length}</span>
              <span className="type-body text-abyss">
                {attention.length === 1 ? "needs" : "need"} your attention
              </span>
            </p>
            <p className="type-small mt-1 text-fathom">
              {attention.map((document) => document.name).join(" and ")}
            </p>
          </SectionSummary>
        </div>
      </div>

      <section
        aria-labelledby="membership-heading"
        className="glass-quiet mt-5 grid gap-8 rounded-[1.25rem] p-5 sm:p-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:p-10"
      >
        <div>
          <SignedHeading
            sign={
              <Reveal as="span" className="block">
                <TierMark tier={tierId} />
              </Reveal>
            }
          >
            <h2 id="membership-heading" className="type-h4">
              Your membership
            </h2>
            <Caption className="mt-5">Next annual review</Caption>
          </SignedHeading>
          <p className={cn(figure.medium, "mt-2 text-abyss")}>
            <Day day={member.nextAnnualReview} />
          </p>
          <dl className="type-small mt-6 grid grid-cols-[auto_1fr] gap-x-5 gap-y-1.5">
            <dt className="text-fathom">Member since</dt>
            <dd className="text-abyss">
              <Day day={member.memberSince} />
            </dd>
            <dt className="text-fathom">Tier</dt>
            <dd className="text-abyss">{member.tier}</dd>
            <dt className="text-fathom">Home region</dt>
            <dd className="text-abyss">{member.homeRegion}</dd>
            <dt className="text-fathom">Member reference</dt>
            <dd className="tabular text-abyss">{member.reference}</dd>
          </dl>
        </div>
        <div className="md:border-l md:border-abyss/10 md:pl-8">
          <h3 className="type-h4">Care director</h3>
          <p className="type-body mt-3 max-w-[30rem] text-abyss">
            Your care director is reachable on the member line printed on your medical alert
            card.
          </p>
          <p className="type-small mt-3 max-w-[30rem] text-fathom">
            They coordinate standby and transport, and they are the first call for your family.
          </p>
        </div>
      </section>
    </>
  );
}
