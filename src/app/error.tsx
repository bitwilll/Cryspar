"use client";

import Link from "next/link";
import { SeaScene } from "@/components/art/sea/SeaScene";
import { Logo } from "@/components/Logo";
import { Button, Container, TextLink } from "@/components/ui";

/** Any page that could not be made. The same still water as an address with no page (not-found.tsx). */
export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
  return (
    <main className="relative isolate flex min-h-dvh flex-col [--sea-h:38svh] lg:[--birds-x:5.5rem]">
      <SeaScene className="absolute inset-0" sunX={0.7} sunLift={0.42} warmth={0.34} />
      <Container className="relative py-4">
        <Link href="/" aria-label="Cryspar home" className="inline-block rounded-md py-1.5 text-abyss">
          <Logo />
        </Link>
      </Container>
      <Container className="relative flex flex-1 flex-col justify-center pb-[calc(var(--sea-h)+7.5rem)] lg:pb-[calc(var(--sea-h)+1rem)]">
        <div role="alert">
          <h1 className="type-display max-w-[16ch] text-abyss">This page did not open.</h1>
          <p className="type-lede mt-5 max-w-[32rem] text-fathom">
            Something failed on our side. Try again now, or in a few minutes.
          </p>
        </div>
        <div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-3">
          <Button onClick={() => retry()}>Try again</Button>
          <TextLink href="/" className="py-2.5 font-medium text-abyss">
            Go to the home page
          </TextLink>
        </div>
      </Container>
    </main>
  );
}
