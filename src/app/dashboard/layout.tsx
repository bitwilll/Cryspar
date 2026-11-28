import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/components/Logo";
import { PreviewNotice } from "@/components/portal/PreviewNotice";
import { ResetBoundary } from "@/components/portal/ResetBoundary";
import { SectionNav } from "@/components/portal/SectionNav";
import { member } from "@/lib/portal/sample";

export const metadata: Metadata = {
  // The pages under this layout are named “Vault — Cryspar” and so on.
  title: { default: "Member portal", template: "%s — Cryspar" },
  description: "A preview of the Cryspar member portal, with sample data.",
  robots: { index: false, follow: false },
};

function HomeLink() {
  return (
    <Link
      href="/"
      aria-label="Cryspar home"
      className="-ml-1 inline-flex min-h-11 items-center rounded-md p-1 text-abyss"
    >
      <Logo />
    </Link>
  );
}

export default function PortalLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <a
        href="#content"
        className="sr-only z-[60] rounded-full bg-white px-5 py-3 font-medium text-abyss focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>

      <div className="lg:grid lg:grid-cols-[16rem_minmax(0,1fr)]">
        {/* Large screens: the rail. */}
        <aside
          aria-label="Portal"
          className="sticky top-0 hidden h-dvh flex-col gap-8 overflow-y-auto border-r border-abyss/10 px-5 py-7 lg:flex"
        >
          <HomeLink />
          <div className="px-1">
            <p className="type-h4 text-abyss">{member.name}</p>
            <p className="type-small text-fathom">{member.tier} member</p>
          </div>
          <SectionNav />
          <PreviewNotice className="mt-auto" />
        </aside>

        {/* Small screens: the top bar. */}
        <header className="border-b border-abyss/10 bg-white/55 backdrop-blur-xl lg:hidden">
          <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-8">
            <HomeLink />
            <a
              href="#preview-notice"
              aria-label="Sample data: about this preview"
              className="type-label inline-flex min-h-11 items-center rounded-full px-1 text-fathom"
            >
              <span className="rounded-full bg-abyss/6 px-2.5 py-1">Sample data</span>
            </a>
          </div>
          <SectionNav />
        </header>

        <main
          id="content"
          tabIndex={-1}
          className="mx-auto w-full max-w-[64rem] min-w-0 px-4 pt-10 pb-16 outline-none sm:px-8 sm:pt-14 lg:px-12 lg:pt-16 lg:pb-24"
        >
          <ResetBoundary>{children}</ResetBoundary>
          <PreviewNotice id="preview-notice" className="mt-16 lg:hidden" />
        </main>
      </div>
    </>
  );
}
