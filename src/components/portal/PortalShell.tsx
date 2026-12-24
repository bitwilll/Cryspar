import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/components/Logo";
import { cn } from "@/lib/cn";
import { ShellParts } from "./SectionNav";
import styles from "./shell.module.css";

function HomeLink({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      aria-label="Cryspar home"
      className={cn("-ml-1 inline-flex min-h-11 items-center rounded-md p-1 text-abyss", className)}
    >
      <Logo />
    </Link>
  );
}

/**
 * The frame around the member portal, the tour and the admin portal.
 *
 * On large screens a clear pane stands at the left, with the sections in it.
 * Its foot is always in sight: in a low window the sections stand closer
 * together, and then scroll by themselves. On small screens the logo opens the
 * page and the sections lie under the thumb, in a bar along the foot of the
 * screen (SectionNav draws both).
 *
 * `nav`, `who` and `foot` read the session, so pass them inside Suspense: the
 * frame itself is the same for everyone and shows at once.
 *
 * A page can open on a picture that runs the full width of the window, behind
 * the pane and the logo: `absolute inset-x-0 top-0 -z-1`, because nothing
 * between here and the page is positioned. One that must be seen whole starts
 * where the pane ends, at `left: var(--pane)`. --gutter is the page's side
 * margin.
 */
export function PortalShell({
  label,
  nav,
  who,
  corner,
  foot,
  strip,
  children,
}: {
  /** What this place is called, for screen readers: "Member portal". */
  label: string;
  nav: ReactNode;
  /** Whose portal it is, under the logo in the pane. */
  who?: ReactNode;
  /** The far corner of the page's first line on small screens. */
  corner?: ReactNode;
  /** The foot of the pane, and of the list of all sections on small screens. */
  foot?: ReactNode;
  /** One line that stays in sight on small screens, over the bar of sections. */
  strip?: ReactNode;
  children: ReactNode;
}) {
  return (
    <ShellParts who={who} foot={foot} strip={strip}>
      <a
        href="#content"
        className="sr-only z-[60] rounded-full bg-white font-medium text-abyss focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:px-5 focus:py-3"
      >
        Skip to content
      </a>

      <div
        className={cn(
          styles.shell,
          "relative [--gutter:1.25rem] [--pane:0rem] sm:[--gutter:2rem]",
          "lg:grid lg:grid-cols-[var(--pane)_minmax(0,1fr)] lg:[--gutter:3rem] lg:[--pane:17rem]",
          // How tall a section's row is, and the space around a group of them.
          "[--air:1.25rem] [--row:2.75rem] lg:[@media(max-height:50rem)]:[--air:0.75rem] lg:[@media(max-height:50rem)]:[--row:2.25rem]",
        )}
      >
        <header className="absolute inset-x-0 top-0 z-10 flex h-16 items-center justify-between gap-4 px-(--gutter) lg:hidden">
          <HomeLink />
          {corner}
        </header>

        <aside
          aria-label={label}
          className={cn(
            "max-lg:contents",
            "lg:sticky lg:top-0 lg:z-20 lg:flex lg:h-dvh lg:flex-col lg:gap-[calc(var(--air)*1.6)]",
            "lg:border-r lg:border-white/70 lg:bg-white/40 lg:px-4 lg:py-6 lg:backdrop-blur-2xl lg:backdrop-saturate-125",
          )}
        >
          <HomeLink className="ml-2 self-start max-lg:hidden" />
          {who ? <div className="px-3 max-lg:hidden">{who}</div> : null}
          {nav}
          {foot ? <div className="mt-auto px-3 max-lg:hidden">{foot}</div> : null}
        </aside>

        <main
          id="content"
          tabIndex={-1}
          className={cn(
            // Names, addresses and file names can be one long word, and none may push the page wide.
            "mx-auto w-full max-w-[68rem] min-w-0 px-(--gutter) pt-24 outline-none wrap-anywhere sm:pt-28 lg:pt-16 lg:pb-24",
            strip ? "pb-44" : "pb-32",
          )}
        >
          {children}
        </main>
      </div>
    </ShellParts>
  );
}
