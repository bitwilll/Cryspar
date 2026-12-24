import Link from "next/link";
import type { ReactNode } from "react";
import { Button } from "@/components/ui";
import { cn } from "@/lib/cn";

/** What every page at the door is made of. */

/**
 * The column of words. It belongs to the page and begins at the top of the
 * window, scene and all, because that is where the router then takes someone
 * who comes from further down another page. On wide screens the first line
 * stands at the same height on every page, whatever appears below it.
 */
export function Door({ children }: { children: ReactNode }) {
  return (
    <main className="mx-auto w-full max-w-[34rem] flex-1 px-6 pt-[calc(max(36svh,15rem)-3rem)] pb-14 sm:px-8 sm:pt-[calc(max(36svh,9rem)-3rem)] lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mx-0 lg:pt-[clamp(5rem,14svh,14rem)] lg:pr-12 lg:pb-10 lg:pl-0">
      {children}
    </main>
  );
}

export function Title({ children }: { children: ReactNode }) {
  return <h1 className="type-h1 text-abyss">{children}</h1>;
}

export function Lede({ className, children }: { className?: string; children: ReactNode }) {
  return <p className={cn("type-lede mt-5 text-abyss/85 wrap-anywhere", className)}>{children}</p>;
}

/** The size of the one thing there is to press on a page at the door. */
export const mainStyles = "h-14 w-full px-8 text-[1.0625rem] sm:w-auto";

/**
 * The one button of a page at the door. While it is working it says so, aloud
 * as well, and it keeps the focus, which a disabled button would lose.
 */
export function MainButton({
  type,
  working,
  className,
  onClick,
  children,
}: {
  type?: "submit";
  /** What it says for as long as it takes, e.g. "Waiting for your device". */
  working?: string | false | null;
  className?: string;
  onClick?: () => void;
  children: ReactNode;
}) {
  return (
    <>
      <Button
        type={type}
        aria-disabled={Boolean(working)}
        className={cn(mainStyles, "aria-disabled:cursor-progress aria-disabled:bg-tide-deep", className)}
        onClick={working ? undefined : onClick}
      >
        {working || children}
      </Button>
      <span role="status" className="sr-only">
        {working}
      </span>
    </>
  );
}

/** The quiet ways on, under a hairline: each a short question and a link that answers it. */
export function Ways({ children }: { children: ReactNode }) {
  return <ul className="type-body mt-10 border-t border-abyss/12 pt-5">{children}</ul>;
}

export function Way({ question, children }: { question: string; children: ReactNode }) {
  return (
    <li className="flex min-h-11 flex-wrap items-center gap-x-2 text-fathom wrap-anywhere">
      {question} {children}
    </li>
  );
}

export function WayLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="link inline-flex min-h-11 items-center text-abyss">
      {children}
    </Link>
  );
}

/** Where a form says what went wrong. Always in the page, so screen readers hear it arrive. */
export function FormProblem({ children }: { children?: ReactNode }) {
  return (
    <p role="alert" className="type-small text-rose-ink not-empty:mt-4">
      {children}
    </p>
  );
}
