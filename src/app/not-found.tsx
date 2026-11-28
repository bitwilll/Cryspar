import { EmptyHorizon } from "@/components/art/pages/EmptyHorizon";
import { Logo } from "@/components/Logo";
import { ButtonLink, Container } from "@/components/ui";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col">
      <Container className="py-6">
        <Link href="/" aria-label="Cryspar home" className="inline-block rounded-md text-abyss">
          <Logo />
        </Link>
      </Container>
      <Container className="flex flex-1 flex-col justify-center pb-24 lg:pb-32">
        <div className="grid items-center gap-x-10 gap-y-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h1 className="type-h1 text-abyss">This page is not here.</h1>
            <p className="type-lede mt-6 max-w-[32rem] text-fathom">
              The address may have changed, or it may never have existed. The home page is a good
              place to begin again.
            </p>
            <div className="mt-9">
              <ButtonLink href="/">Go to the home page</ButtonLink>
            </div>
          </div>
          <div className="max-w-[20rem] sm:max-w-[24rem] lg:col-span-5 lg:max-w-none">
            <EmptyHorizon play />
          </div>
        </div>
      </Container>
    </main>
  );
}
