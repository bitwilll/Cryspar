import { cn } from "@/lib/cn";

/**
 * The mark is a cleaved crystal of spar. A line seen through clear spar
 * appears twice — so the horizon crosses the crystal and returns doubled.
 */
export function Mark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn("size-7", className)}
    >
      <path d="M10 4.5h17.5L22 27.5H4.5z" strokeWidth="1.5" />
      <path d="M1.5 14.25h29" strokeWidth="1.5" />
      <path d="M7.6 18.75h15.6" strokeWidth="1.25" opacity="0.55" />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <Mark />
      <span className="font-serif text-[1.4375rem] leading-none tracking-[0.01em]">
        Cryspar
      </span>
    </span>
  );
}
