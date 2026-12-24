import type { Metadata } from "next";
import { Suspense } from "react";
import { ConfirmForm } from "@/components/account/ConfirmForm";
import { Onward } from "@/components/account/Entrance";
import { homeOf } from "@/components/account/home";
import { Door, Lede, Title, Way, WayLink, Ways } from "@/components/account/parts";
import { Steady } from "@/components/account/Steady";
import { safeNext } from "@/lib/account/routes";
import { requireMember, TEAM_MINUTES, verifiedWithin } from "@/server/viewer";

export const metadata: Metadata = {
  title: "Confirm it is you",
  robots: { index: false, follow: false },
};

/** The team's portal asks for the passkey again after twelve hours (requireTeam in src/server/viewer.ts). */
async function Confirm({ searchParams }: Pick<PageProps<"/confirm">, "searchParams">) {
  const asked = safeNext((await searchParams).next);
  const { viewer } = await requireMember(asked ?? "/portal");
  const next = asked ?? homeOf(viewer);
  return (
    <>
      {verifiedWithin(viewer, TEAM_MINUTES) ? <Onward to={next} /> : null}
      <Title>Confirm it is you.</Title>
      <Lede>
        The admin portal asks again after twelve hours, because it holds other people’s plans. Your
        passkey takes you back to where you were.
      </Lede>
      <ConfirmForm next={next} />
      <Ways>
        <Way question="Not now?">
          <WayLink href="/portal">Go to your own portal</WayLink>
        </Way>
      </Ways>
    </>
  );
}

export default function ConfirmPage({ searchParams }: PageProps<"/confirm">) {
  return (
    <Door>
      <Suspense fallback={<Steady />}>
        <Confirm searchParams={searchParams} />
      </Suspense>
    </Door>
  );
}
