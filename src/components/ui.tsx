import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

/* ───────────── Layout ───────────── */

export function Container({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cn("mx-auto w-full max-w-[78rem] px-6 sm:px-8 lg:px-12", className)}>
      {children}
    </div>
  );
}

/**
 * A page section. Vertical rhythm lives here and nowhere else, so sections
 * never fight each other over padding.
 */
export function Section({
  id,
  className,
  children,
  rule = false,
  "aria-labelledby": labelledBy,
}: {
  id?: string;
  className?: string;
  children: ReactNode;
  /** Draw a hairline above the section. */
  rule?: boolean;
  "aria-labelledby"?: string;
}) {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      className={cn("py-20 sm:py-24 lg:py-32", className)}
    >
      <Container>
        {rule ? <div className="mb-14 h-px bg-abyss/12 lg:mb-20" aria-hidden="true" /> : null}
        {children}
      </Container>
    </section>
  );
}

/** Heading on the left, supporting text on the right. */
export function SectionHeading({
  id,
  title,
  children,
  className,
}: {
  id?: string;
  title: string;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("grid gap-6 lg:grid-cols-12 lg:gap-10", className)}>
      <h2 id={id} className="type-h2 lg:col-span-6">
        {title}
      </h2>
      {children ? (
        <div className="type-lede max-w-[36rem] text-fathom lg:col-span-5 lg:col-start-8 lg:pt-2">
          {children}
        </div>
      ) : null}
    </div>
  );
}

/* ───────────── Actions ───────────── */

type ButtonVariant = "primary" | "quiet" | "on-deep";
type ButtonSize = "md" | "sm";

export function buttonStyles({
  variant = "primary",
  size = "md",
  className,
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
} = {}): string {
  return cn(
    "inline-flex items-center justify-center gap-2 rounded-full font-medium whitespace-nowrap",
    "transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-55 forced-colors:border",
    size === "md" ? "h-12 px-6 text-[1rem]" : "h-10 px-4.5 text-[0.9375rem]",
    // On the narrowest phones, and in much larger letters, a long label takes a second line.
    "max-[22.49rem]:h-auto max-[22.49rem]:py-2 max-[22.49rem]:text-center max-[22.49rem]:leading-[1.3] max-[22.49rem]:whitespace-normal",
    size === "md" ? "max-[22.49rem]:min-h-12 max-[22.49rem]:px-4" : "max-[22.49rem]:min-h-11",
    variant === "primary" && "bg-tide text-white hover:bg-tide-deep",
    variant === "quiet" &&
      "bg-white/70 text-abyss ring-1 ring-inset ring-abyss/15 hover:bg-white hover:ring-abyss/30",
    variant === "on-deep" && "bg-white text-abyss hover:bg-haze",
    className,
  );
}

export function ButtonLink({
  variant,
  size,
  className,
  ...props
}: ComponentProps<typeof Link> & { variant?: ButtonVariant; size?: ButtonSize }) {
  return <Link className={buttonStyles({ variant, size, className })} {...props} />;
}

export function Button({
  variant,
  size,
  className,
  type = "button",
  ...props
}: ComponentProps<"button"> & { variant?: ButtonVariant; size?: ButtonSize }) {
  return <button type={type} className={buttonStyles({ variant, size, className })} {...props} />;
}

/**
 * An inline text link. Paths go through the router. A place further down the
 * same page ("#…") is left to the browser, which goes there at once.
 */
export function TextLink({
  href,
  children,
  className,
  external = false,
}: {
  href: string;
  children: ReactNode;
  className?: string;
  external?: boolean;
}) {
  if (external) {
    return (
      <a href={href} className={cn("link", className)} target="_blank" rel="noopener noreferrer">
        {children}
      </a>
    );
  }
  const Tag = href.startsWith("#") ? "a" : Link;
  return (
    <Tag href={href} className={cn("link", className)}>
      {children}
    </Tag>
  );
}

/* ───────────── Small pieces ───────────── */

export function Check({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn("size-4 flex-none", className)}
    >
      <path d="M3 8.5l3.2 3.2L13 4.8" />
    </svg>
  );
}
