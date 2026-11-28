import type { Metadata } from "next";
import { PortalMark } from "@/components/art/portal/PortalMarks";
import { TwoOutcomes } from "@/components/art/portal/TwoOutcomes";
import { Reveal } from "@/components/art/Reveal";
import { BitWillCheckIn, BitWillSteps, Heirs, RevivalReserve } from "@/components/portal/legacy";
import { PageHeader, SignedHeading, Surface } from "@/components/portal/primitives";
import { Status } from "@/components/ui";
import { bitwill, directives } from "@/lib/portal/sample";

export const metadata: Metadata = {
  title: "Legacy",
};

export default function LegacyPage() {
  return (
    <>
      <PageHeader title="Plan for both outcomes" art={<TwoOutcomes play />}>
        If revival never comes, the people you love are provided for. If it ever does, the
        revival reserve is the attempt to keep something waiting. This page holds both halves of
        the plan.
      </PageHeader>

      <div className="grid gap-5">
        <RevivalReserve />

        <Heirs />

        <Surface labelledBy="bitwill-heading">
          <SignedHeading
            sign={
              <Reveal as="span" className="block">
                <PortalMark name="bitwill" />
              </Reveal>
            }
          >
            <h2 id="bitwill-heading" className="type-h3">
              BitWill inheritance plan
            </h2>
            <p className="type-body mt-2 max-w-[38rem] text-fathom">
              Your Bitcoin passes to your heirs through a plan designed with BitWill, a
              non-custodial inheritance firm. Check-ins are made with BitWill; this page shows
              their status only.
            </p>
          </SignedHeading>

          <div className="mt-8">
            <h3 className="sr-only">Plan stages</h3>
            <BitWillSteps />
          </div>

          <div className="mt-10 border-t border-abyss/10 pt-8">
            <h3 className="type-h4">Check-ins</h3>
            <p className="type-small mt-1 max-w-[38rem] text-fathom">
              If no check-in is recorded within the dormancy window, the plan begins the steps you
              set out for your heirs.
            </p>
            <div className="mt-6">
              <BitWillCheckIn />
            </div>
          </div>

          <div className="mt-10 rounded-xl bg-haze/70 p-5 sm:p-6">
            <p className="type-body text-abyss">
              Status only. This portal never holds keys, seed phrases or transaction data, and
              BitWill cannot move your Bitcoin.
            </p>
            <a
              href={bitwill.url}
              target="_blank"
              rel="noopener noreferrer"
              className="link type-small mt-2 inline-flex min-h-11 items-center text-abyss"
            >
              Visit bitwill.com
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
        </Surface>

        <Surface labelledBy="directives-heading" quiet>
          <SignedHeading
            sign={
              <Reveal as="span" className="block">
                <PortalMark name="directives" />
              </Reveal>
            }
          >
            <h2 id="directives-heading" className="type-h3">
              Will and directives
            </h2>
            <p className="type-body mt-2 max-w-[38rem] text-fathom">
              What you want done, in writing: for your estate, for your care, and for your
              preservation.
            </p>
          </SignedHeading>
          <ul className="mt-6 divide-y divide-abyss/10 border-y border-abyss/10">
            {directives.map((directive) => (
              <li
                key={directive.id}
                className="flex min-h-14 flex-wrap items-center justify-between gap-x-6 gap-y-2 py-3"
              >
                <span className="type-body text-abyss">{directive.name}</span>
                <Status tone={directive.tone}>{directive.status}</Status>
              </li>
            ))}
          </ul>
        </Surface>
      </div>
    </>
  );
}
