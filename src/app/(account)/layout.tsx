import Link from "next/link";
import type { ReactNode } from "react";
import { Entrance } from "@/components/account/Entrance";
import { Logo } from "@/components/Logo";
import { MotionSwitch } from "@/components/site/MotionToggle";
import { site } from "@/content/site";

/**
 * The frame for everything that happens at the door: signing in and up,
 * recovering, confirming and accepting an invitation. One scene, one column
 * of words on calm sky, no site header and no footer. Each page brings its own
 * column (Door in parts.tsx).
 */
export default function AccountLayout({ children }: { children: ReactNode }) {
  return (
    <Entrance>
      <div className="relative flex min-h-svh flex-col lg:grid lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:grid-rows-[auto_1fr_auto]">
        <header className="px-6 pt-5 sm:px-8 lg:px-12 lg:pt-6">
          <Link href="/" aria-label="Cryspar home" className="inline-flex min-h-11 items-center rounded-md">
            <Logo />
          </Link>
        </header>
        {children}
        <footer className="mx-auto w-full max-w-[34rem] px-6 pb-7 sm:px-8 lg:col-start-2 lg:mx-0 lg:pr-12 lg:pl-0">
          <ul className="type-small flex flex-wrap items-center gap-x-6 text-fathom">
            {[site.disclosureLink, { href: "/questions", label: "Questions" }].map(({ href, label }) => (
              <li key={href}>
                <Link
                  href={href}
                  className="inline-flex min-h-11 items-center decoration-tide/50 underline-offset-4 hover:text-abyss hover:underline"
                >
                  {label}
                </Link>
              </li>
            ))}
            <li className="flex [&>button]:min-h-11">
              <MotionSwitch />
            </li>
          </ul>
        </footer>
      </div>
    </Entrance>
  );
}
