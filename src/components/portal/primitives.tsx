import type { ReactNode, Ref } from "react";
import { cn } from "@/lib/cn";

/*
 * Portal building blocks with no state, safe to render on the server.
 * Anything interactive lives in controls.tsx.
 */

/** Large, and smaller the longer it is: a title can have someone's name in it. */
function titleSize({ length }: string): string {
  if (length > 72) return "type-h3";
  return length > 44 ? "type-h2" : "type-h1";
}

/** The page title and the one line under it. `className` is the room it leaves below. */
export function PageHeader({
  title,
  titleRef,
  children,
  className = "mb-8 sm:mb-10 lg:mb-12",
}: {
  title: string;
  /** For a page that puts the focus on its title when what had it is gone. */
  titleRef?: Ref<HTMLHeadingElement>;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <header className={className}>
      <h1
        ref={titleRef}
        tabIndex={titleRef ? -1 : undefined}
        className={cn(titleSize(title), "max-w-[46rem] wrap-anywhere outline-none")}
      >
        {title}
      </h1>
      {children ? (
        <p className="type-lede mt-4 max-w-[38rem] text-balance wrap-anywhere text-fathom lg:mt-5">{children}</p>
      ) : null}
    </header>
  );
}

/** The heading of a part of a page, and what there is to say about it. */
export function PartHeader({
  id,
  title,
  titleRef,
  children,
  className,
}: {
  id?: string;
  title: string;
  titleRef?: Ref<HTMLHeadingElement>;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <h2
        id={id}
        ref={titleRef}
        tabIndex={titleRef ? -1 : undefined}
        className="type-h2 max-w-[46rem] wrap-anywhere outline-none"
      >
        {title}
      </h2>
      {children ? <p className="type-body mt-3 max-w-[36rem] text-balance text-fathom">{children}</p> : null}
    </div>
  );
}

/** What opens in place to be filled in stands on a clear panel. */
export const panel = "glass rounded-[1.25rem] p-5 sm:p-7";

/** Figures: light numerals, at the size they have in a line of their own. */
export const figure = { small: "type-figure text-[1.5rem] leading-[1.3]" } as const;

/** An email address. Where the line is too short for it, it breaks after the @ first. */
export function EmailAddress({ children }: { children: string }) {
  const at = children.indexOf("@") + 1;
  return (
    <span className="wrap-anywhere">
      {children.slice(0, at)}
      <wbr />
      {children.slice(at)}
    </span>
  );
}
