import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { formatDay } from "@/lib/format";

/*
 * Portal building blocks with no state, safe to render on the server.
 * Anything interactive lives in controls.tsx.
 */

/** The page title and the one line under it. */
export function PageHeader({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <header className="mb-8 max-w-[46rem] sm:mb-10 lg:mb-12">
      <h1 className="type-h1">{title}</h1>
      {children ? <p className="type-lede mt-4 text-fathom lg:mt-5">{children}</p> : null}
    </header>
  );
}

/** A glass panel. Pass `labelledBy` to make it a named region. */
export function Surface({
  as: Tag = "section",
  quiet = false,
  flush = false,
  labelledBy,
  className,
  children,
}: {
  as?: "section" | "div" | "aside" | "form";
  /** A lighter surface for supporting content. */
  quiet?: boolean;
  /** No padding, for panels whose rows run edge to edge. */
  flush?: boolean;
  labelledBy?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Tag
      aria-labelledby={labelledBy}
      className={cn(
        quiet ? "glass-quiet" : "glass",
        "rounded-[1.25rem]",
        !flush && "p-5 sm:p-8 lg:p-10",
        className,
      )}
    >
      {children}
    </Tag>
  );
}

/*
 * Figures. Large light numerals are the portal’s signature, so their sizes
 * are named once here and reused, instead of being improvised per page.
 */
export const figure = {
  /** The one figure a page is about. */
  hero: "type-figure text-[length:clamp(5.5rem,3rem_+_12vw,11rem)] leading-[0.82]",
  large: "type-figure text-[length:clamp(3.5rem,2.5rem_+_4.4vw,5.75rem)] leading-[0.9]",
  medium: "type-figure text-[2.5rem] leading-none",
  small: "type-figure text-[1.625rem] leading-[1.2]",
  /** Figures set in running rows: table cells, dates in lists. */
  text: "type-figure text-[1.1875rem] leading-[1.4] tracking-normal",
} as const;

/** A unit set small and raised beside a figure: °C, %. */
export function Unit({ children }: { children: ReactNode }) {
  return (
    <span className="relative -top-[0.95em] ml-[0.08em] text-[0.4em] tracking-normal">
      {children}
    </span>
  );
}

/** A stored ISO day, shown in full. */
export function Day({ day, className }: { day: string; className?: string }) {
  return (
    <time dateTime={day} className={className}>
      {formatDay(day)}
    </time>
  );
}

/** A small caption for a figure or a field. Sentence case, never a heading. */
export function Caption({ className, children }: { className?: string; children: ReactNode }) {
  return <span className={cn("type-label block text-fathom", className)}>{children}</span>;
}
