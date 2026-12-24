import type { Metadata } from "next";
import Link from "next/link";
import { SeaScene } from "@/components/art/sea/SeaScene";
import { Logo } from "@/components/Logo";
import { ButtonLink, Container, TextLink } from "@/components/ui";

export const metadata: Metadata = { title: "Page not found" };

/**
 * Any address with no page, on the site and in the portals. Still water, one
 * line, two ways on. A hand over the water leaves rings.
 */
export default function NotFound() {
  return (
    <main className="relative isolate flex min-h-dvh flex-col [--sea-h:38svh] lg:[--birds-x:5.5rem]">
      <SeaScene className="absolute inset-0" sunX={0.7} sunLift={0.42} warmth={0.34} />
      <Container className="relative py-4">
        <Link href="/" aria-label="Cryspar home" className="inline-block rounded-md py-1.5 text-abyss">
          <Logo />
        </Link>
      </Container>
      {/* The birds stay clear of the words: in the space kept under them, and on wide screens past the sun. */}
      <Container className="relative flex flex-1 flex-col justify-center pb-[calc(var(--sea-h)+7.5rem)] lg:pb-[calc(var(--sea-h)+1rem)]">
        <h1 className="type-display max-w-[22ch] text-abyss">There is no page here, only still water.</h1>
        <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-3">
          <ButtonLink href="/">Go to the home page</ButtonLink>
          <TextLink href="/questions" className="py-2.5 font-medium text-abyss">
            Find an answer
          </TextLink>
        </div>
      </Container>
    </main>
  );
}
