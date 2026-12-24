import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { OwnPage } from "@/components/account/OwnPage";
import { Opening } from "@/components/account/welcome/Opening";
import { screenOf, startAt, STEPS } from "@/components/account/welcome/screens";
import { Welcome } from "@/components/account/welcome/Welcome";
import { membership } from "@/content/membership";
import { readBeginning, readLetter } from "@/server/core/member";
import { requireMember } from "@/server/viewer";

export const metadata: Metadata = {
  title: "Begin your plan",
  robots: { index: false, follow: false },
};

async function Onboarding({ searchParams }: Pick<PageProps<"/welcome">, "searchParams">) {
  const { db, viewer } = await requireMember("/welcome");
  const asked = screenOf((await searchParams).at);
  // Someone whose plan has begun changes it in the portal, unless they are still on their way through here.
  if (viewer.onboarded && !asked) redirect("/portal");

  const { answers, person, letter: open, codeKept } = await readBeginning(db, viewer.id);
  const letter = open ? await readLetter(db, viewer.id, open.id) : null;

  return (
    <Welcome
      fullName={viewer.name}
      joinedAt={viewer.joinedAt}
      answers={answers}
      person={person}
      letter={letter}
      codeKept={codeKept}
      behind={viewer.onboarded ? STEPS : viewer.onboardingStep}
      start={startAt(asked, viewer, letter !== null)}
      tiers={membership.tiers.map(({ id, name, priceUsd, priceIsFrom, apart }) => ({
        id,
        name,
        priceUsd,
        priceIsFrom,
        apart,
      }))}
      terms={membership.disclosure}
    />
  );
}

export default function WelcomePage({ searchParams }: PageProps<"/welcome">) {
  return (
    <>
      <OwnPage />
      <Suspense fallback={<Opening />}>
        <Onboarding searchParams={searchParams} />
      </Suspense>
    </>
  );
}
